// Private hand arrangement. Only confirmed moves leave this client.
function fanOf(c){return fans.find(group=>group.includes(c))}
function fanMove(cards){return moves().find(m=>m.type==='meld'&&same(m.cards,cards))}
// The hand is the canonical order. Only adjacent cards in the same private
// group overlap. A loose card is a one-card block and needs no extra metadata.
function handBlocks(){
 const blocks=[]
 let last
 for(const c of state.hands[0]){
  if(aside.includes(c))continue
  const group=fanOf(c)
  if(group&&group===last)blocks.at(-1).push(c)
  else blocks.push([c])
  last=group
 }
 return blocks
}
// Positions are local to a hand, keyed by card so removal of a fan leader
// does not move the remaining cards. X is a fraction of the visible width.
let positions={},placed=[],metrics={}
function handRows(){
 const blocks=handBlocks(),total=blocks.reduce((n,cards)=>n+cards.length,0)
 const distribute=total>15&&blocks.every(cards=>!positions[cards[0]])
 const perRow=Math.ceil(total/3)
 let count=0
 const groups=blocks.map(cards=>{
  const defaultRow=distribute?Math.min(2,Math.floor(count/perRow)):0
  count+=cards.length
  const pos=positions[cards[0]]
  return {cards,row:[1,2].includes(pos?.row)?pos.row:defaultRow,x:Number.isFinite(pos?.x)&&pos.x>=0&&pos.x<=1?pos.x:undefined}
 })
 return groups.sort((a,b)=>a.row-b.row)
}
function rememberPositions(groups){
 positions=Object.fromEntries(groups.flatMap(({cards,row,x})=>cards.map(c=>[c,{row,x}])))
}
function normalizeFans(){
 fans=Array.isArray(fans)?fans.filter(Array.isArray):[]
 fans=handBlocks().filter(g=>g.length>1)
 rememberPositions(handRows())
}
function storeBlocks(blocks){
 fans=blocks.filter(g=>g.length>1)
 const ordered=blocks.flat()
 let i=0
 state.hands[0]=state.hands[0].map(c=>aside.includes(c)?c:ordered[i++])
}
// Read old column anchors once, left to right. Wide fans reserved a row.
// Ignore stale anchors and retain every unplaced card in hand order.
function restoreFans(local){
 positions=local?.positions||{}
 fans=local?.fans
 normalizeFans()
 const cols=local?.docks
 if(!Array.isArray(cols)||!cols.length||!cols.every(Array.isArray))return
 const pending=new Set(handBlocks()),rows=[],wide=[]
 cols.forEach(col=>{
  let row=0
  for(const id of col){
   const full=Number.isInteger(id?.row)&&id.row>=0
   const block=[...pending].find(g=>g.length>1&&g.includes(full?id.card:id))
   if(!block)continue
   pending.delete(block)
   if(full)wide.push({row:id.row,block})
   else (rows[row++]??=[]).push(block)
  }
 })
 for(const {row,block} of wide.sort((a,b)=>a.row-b.row))rows.splice(row,0,[block])
 storeBlocks([...rows.flat(),...pending])
}
function placeHand(cards,{target,after,row,x,at,pointer=x}){
 if(!cards.length||cards.includes(target)||new Set(cards).size!==cards.length)return
 const groups=handRows(),all=groups.flatMap(g=>g.cards)
 if(cards.some(c=>!all.includes(c)))return
 for(const g of groups)g.cards=g.cards.filter(c=>!cards.includes(c))
 if(target){
  const g=groups.find(g=>g.cards.includes(target))
  if(!g)return
  g.cards.splice(g.cards.indexOf(target)+Number(after),0,...cards)
 }else{
  const stays=c=>!cards.includes(c)
  const next=placed.find(p=>p.row===row&&(p.left+p.right)/2>pointer&&p.cards.some(stays))?.cards.find(stays)
  const i=groups.findIndex(g=>g.cards.includes(next))
  groups.splice(at??(i<0?groups.length:i),0,{cards,row,x:x/metrics.w})
 }
 const remaining=groups.filter(g=>g.cards.length).sort((a,b)=>a.row-b.row)
 rememberPositions(remaining)
 storeBlocks(remaining.map(g=>g.cards))
 cue(target?'insert':cards.length>1?'group':'split')
 clear();persist();render()
 el('hand').querySelector('[data-card="'+cards[0]+'"]')?.focus({preventScroll:true})
}
function separateCards(cards){
 const p=placed.find(p=>p.cards.includes(cards[0]))
 if(p){
  const split=cards.length===1
  placeHand(cards,{row:p.row,x:split?p.right+1:p.left,at:placed.indexOf(p)+Number(split)})
 }
}
function handControls(){
 if(state.phase==='end'||pick>=0||choice)return
 const bar=document.querySelector('.moves')
 function refresh(){clear();persist();render()}
 if(!selected.length){
  if(fans.length){
   const b=button('↔',()=>{fans=[];cue('split');refresh()},bar)
   b.id='splitAll';b.setAttribute('aria-label',t('Split all','แยกกลุ่มทั้งหมด'))
  }
  return
 }
 const hand=state.hands[0],cards=selected.filter(c=>hand.includes(c)&&!aside.includes(c))
 if(cards.length!==selected.length)return
 const group=fanOf(cards[0]),split=group&&cards.length===1
 if(!split&&cards.length<2)return
 button(split?t('Split','แยก'):t('Group','จัดกลุ่ม'),()=>{
  separateCards(cards)
 },bar).id='groupHand'
 const move=split&&human()&&fanMove(group)
 if(move){
  const b=el('action')
  b.hidden=b.disabled=false;b.textContent=t('Meld','เกิด');b.removeAttribute('aria-label')
  b.onclick=()=>perform(move)
 }
}
function fanGhost(a){
 const box=document.createElement('div')
 box.className='fanGhost'
 for(const b of el('hand').children){
  if(!a.group.includes(b.dataset.card))continue
  const c=b.cloneNode(true),r=b.getBoundingClientRect()
  c.style.cssText='position:absolute;width:'+b.offsetWidth+'px;left:'+(r.left-a.rect.left)+'px;top:'+(r.top-a.rect.top)+'px;rotate:'+(b.style.rotate||'0deg')
  box.append(c)
 }
 return box
}
function handDrop(a,x,y){
 const h=el('hand'),r=h.getBoundingClientRect()
 if(!a.hand||a.side||x<r.left||x>r.right||y<r.top||y>r.bottom+metrics.lift)return
 const xx=x-r.left,yy=y-r.top
 const horizontal=Math.abs(x-a.x)>3*Math.abs(y-a.y)
 // Measure travel from the grab point so horizontal drags stay on their row.
 let row=Math.max(0,Math.min(2,Number(a.b.dataset.row)+(horizontal?0:Math.round((y-a.y)/metrics.step))))
 let target=document.elementFromPoint(x,y)?.closest('#hand button')
 // The face below an exposed rank leaves room to place a card in a lower row.
 if(target&&((a.group||[a.c]).includes(target.dataset.card)||
    (row>Number(target.dataset.row)&&yy-target.offsetTop>metrics.height*.38)))target=null
 if(target)row=Number(target.dataset.row)

 // Compare against the exposed index, not the lower tip of a rotated card.
 const next=target?.nextElementSibling
 const start=b=>parseFloat(b.style.left)+Math.sin(parseFloat(b.style.rotate)*Math.PI/180)*metrics.height*.79
 const span=target&&next?.dataset.row===target.dataset.row?start(next)-start(target):metrics.size
 const after=target&&xx>start(target)+Math.min(metrics.size,Math.max(24,metrics.size*.36,span))*.5
 // Start from the unrotated layout anchor. Rendering adds the tilt offset.
 const held=placed.find(p=>p.cards.includes(a.c))
 const center=a.group?(held.left+held.right)/2:start(a.b)+metrics.size/2
 return {row,x:Math.max(0,Math.min(metrics.w,center+x-a.x)),pointer:xx,target:target?.dataset.card,after}
}

function markHandDrop(a,x,y){
 const slot=handDrop(a,x,y)
 if(!slot)return false
 const h=el('hand')
 if(!slot.target){
  h.style.setProperty('--drop-y',(12+slot.row*metrics.step)+'px')
  h.classList.add('newRow')
 }
 if(slot.target)h.querySelector('[data-card="'+slot.target+'"]').classList.add('target')
 return true
}
document.addEventListener('keydown',e=>{
 const b=e.target.closest('#hand button')
 if(!b||!e.altKey||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','s','S'].includes(e.key))return
 e.preventDefault()
 const c=b.dataset.card,p=placed.find(g=>g.cards.includes(c))
 if(!p)return
 const cards=selected.includes(c)&&selected.length>1?selected:[c]
 if(e.key.toLowerCase()==='s')return separateCards(cards)
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){
  const row=Math.max(0,Math.min(2,p.row+(e.key==='ArrowDown'?1:-1)))
  if(row!==p.row)placeHand(cards,{row,x:(p.left+p.right)/2})
  return
 }
 const list=placed.filter(g=>g.row===p.row).flatMap(g=>g.cards)
 const after=e.key==='ArrowRight',dir=after?1:-1
 let i=list.indexOf(c)
 while(cards.includes(list[i]))i+=dir
 if(list[i])placeHand(cards,{target:list[i],after})
})
function layoutFans(h){
 const active=state.phase!=='end'&&!!h.querySelector('button')
 h.classList.toggle('grouped',active)
 if(!active){h.style.height='';return false}
 h.style.gridTemplateColumns=''
 const groupsView=handRows()
 const w=h.clientWidth,rows=3
 // Preserve the old footer footprint so the pile never reflows.
 const tablet=phone.matches&&innerWidth>600
 const available=tableHeight()
 const size=tablet?pileWidth():Math.floor(Math.min(110,available*(available<700 ? .119 : .126),Math.min(w,innerWidth-10)*.27))
 const height=Math.ceil(size*1.40)
 // Leave room above the toolbar for the fourth discard row and the turn cue.
 const tabletRows=innerWidth<innerHeight ? .48 : innerHeight<720 ? .30 : .38
 const baseHeight=tablet?height:Math.ceil(Math.floor(Math.min(101,innerHeight*.119,w*.255))*1.4)
 const reserve=phone.matches&&innerWidth<=600&&innerWidth<innerHeight
  ?height+26+Math.ceil(height*.46)
  :Math.ceil(baseHeight+36+baseHeight*(tablet ? tabletRows : .58))
 const lift=0
 main.style.setProperty('--hand-lift',lift+'px')
 const step=(reserve+lift-height-26)/2
 h.style.setProperty('--face',size+'px')
 h.style.height=reserve+'px'
 metrics={rows,height,step,w,size,lift}
 placed=[]
 for(let row=0;row<rows;row++){
  const list=groupsView.filter(g=>g.row===row)
  if(!list.length)continue
  const units=list.reduce((n,g)=>n+g.cards.length-1,0)
  const margin=10,count=list.length-1
  const room=w-2*margin-size
  // Spend less width on separators and tilt when only the printed indices fit.
  const intervals=Math.max(1,units+count),spacing=room/intervals
  const spread=Math.min(1,Math.max(0,(spacing/size-.2)*18))
  const extra=Math.min(size*.135,spacing*.19*spread)
  const tilt=Math.max(.22,spread)
  const pitch=Math.min(size*.42,(room-count*extra)/intervals)
  const between=count?Math.min(size+14,(room-pitch*units)/count):size
  const gap=(list.some(g=>g.x!=null)?Math.min(between,size*.43):between)-size
  const width=g=>size+pitch*(g.cards.length-1)
  const total=list.reduce((n,g)=>n+width(g),0)+gap*(list.length-1)
  let cursor=margin,origin=Math.max(margin,(w-total)/2)
  const items=list.map(g=>{
   const length=width(g)
   const x=Math.max(cursor,g.x==null?origin:g.x*w-length/2)
   cursor=x+length+gap;origin+=length+gap
   return {g,x,length}
  })
  let bound=Math.max(w-margin,total+margin)
  for(const p of items.slice().reverse()){p.x=Math.min(p.x,bound-p.length);bound=p.x-gap}
  for(const {g,x,length} of items){
   const n=g.cards.length,arc=Math.min(10,32/Math.max(1,n-1))
   placed.push({row,left:x,right:x+length,cards:g.cards})
   g.cards.forEach((c,i)=>{
    const b=h.querySelector('[data-card="'+c+'"]');if(!b)return
    const loose=units===0&&list.length>1
    const k=i-(n-1)/2,a=tilt*(loose?(list.indexOf(g)/(list.length-1)-.5)*28:k*arc),rad=a*Math.PI/180
    const left=x+i*pitch-Math.sin(rad)*height*.79
    const top=12+row*step+(loose?a*a*.055:Math.abs(a)*.28+(gap<0&&list.indexOf(g)%2?7:0))
    b.dataset.row=row
    Object.assign(b.style,{width:size+'px',left:left+'px',top:top+'px',rotate:a+'deg',zIndex:1+row*100+state.hands[0].indexOf(c)})
    b.setAttribute('aria-keyshortcuts','Alt+ArrowLeft Alt+ArrowRight Alt+ArrowDown Alt+ArrowUp Alt+S')
   })
  }
 }
 return true
}
function fanTable(){
 const rows=new Map()
 if(!phone.matches)for(const c of el('cards').querySelectorAll('.card')){
  if(!c.offsetWidth)continue
  const y=c.offsetTop
  if(!rows.has(y))rows.set(y,[])
  rows.get(y).push(c)
 }
 for(const row of rows.values())row.forEach((c,i)=>{
  const angle=(i-(row.length-1)/2)*Math.min(2.5,10/row.length)
  c.style.rotate=angle+'deg'
  c.style.translate=phone.matches?(-angle*2.35)+'% 0':''
 })
 // On larger screens the north pack contains a strip and a caption.
 // Only fan individual card faces or the compact phone indices.
 for(const pack of document.querySelectorAll('.north .pack:has(>.indexMark),#mine .pack .strip')){
  const list=[...pack.children]
  const step=Math.min(3.85,11/list.length)
  list.forEach((c,j)=>{c.style.rotate=(j-(list.length-1)/2)*step+'deg'})
 }
}
