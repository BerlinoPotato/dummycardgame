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
function normalizeFans(){
 fans=Array.isArray(fans)?fans.filter(Array.isArray):[]
 fans=handBlocks().filter(g=>g.length>1)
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
function placeHand(cards,at,target){
 if(cards.includes(target))return
 const row=handBlocks(),flat=row.flat()
 if(!cards.length||cards.some(c=>!flat.includes(c)))return
 let pos=flat.slice(0,at).filter(c=>!cards.includes(c)).length
 const rest=row.map(g=>g.filter(c=>!cards.includes(c))).filter(g=>g.length)
 if(target){
  const group=rest.find(g=>g.includes(target))
  group.splice(group.indexOf(target)+Number(pos>rest.flat().indexOf(target)),0,...cards)
 }else{
  let i=0
  while(i<rest.length&&pos>=rest[i].length)pos-=rest[i++].length
  if(pos)rest.splice(i,1,rest[i].slice(0,pos),cards,rest[i].slice(pos))
  else rest.splice(i,0,cards)
 }
 storeBlocks(rest)
 cue(target?'insert':cards.length>1?'group':'split')
 clear();persist();render()
 const b=el('hand').querySelector('[data-card="'+cards[0]+'"]')
 b?.focus({preventScroll:true});b?.scrollIntoView({block:'nearest',inline:'nearest'})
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
  const row=handBlocks().flat()
  placeHand(cards,row.findIndex(c=>cards.includes(c)))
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
 if(!a.hand||a.side||x<r.left||x>r.right||y<r.top||y>r.bottom)return
 const nodes=[...h.children],left=x-r.left+h.scrollLeft
 // A raised card can be visible above the next card's horizontal slot.
 const target=document.elementFromPoint(x,y)?.closest('#hand button')
 const i=target?nodes.indexOf(target):nodes.findLastIndex(b=>b.offsetLeft<=left)
 if(i<0)return {at:0}
 const b=nodes[i],next=nodes[i+1]
 const span=next?Math.min(b.offsetWidth,next.offsetLeft-b.offsetLeft):b.offsetWidth
 return {at:i+Number(left-b.offsetLeft>span/2),target}
}
function markHandDrop(a,x,y){
 cancelAnimationFrame(a.scroll)
 const slot=handDrop(a,x,y)
 if(!slot)return false
 const hand=el('hand'),r=hand.getBoundingClientRect()
 if(slot.target)slot.target.classList.add('target')
 else hand.children[slot.at]?.classList.add('shift')
 const step=x<r.left+26?-9:x>r.right-26?9:0
 if(step)a.scroll=requestAnimationFrame(()=>{
  if(drag!==a||!a.b.isConnected)return
  const prev=hand.scrollLeft
  hand.scrollLeft+=step
  if(prev!==hand.scrollLeft){unmark();markHandDrop(a,x,y)}
 })
 return true
}
document.addEventListener('keydown',e=>{
 const b=e.target.closest('#hand button')
 if(!b||!e.altKey||!['ArrowLeft','ArrowRight','s','S'].includes(e.key))return
 e.preventDefault()
 const c=b.dataset.card,hand=handBlocks().flat(),i=hand.indexOf(c)
 if((e.key==='ArrowLeft'&&i===0)||(e.key==='ArrowRight'&&i===hand.length-1))return
 placeHand([c],i+(e.key==='ArrowRight'?2:e.key==='ArrowLeft'?-1:0))
})
function layoutFans(h){
 const active=state.phase!=='end'&&!!h.querySelector('button')
 h.classList.toggle('grouped',active)
 if(!active)return false
 h.style.gridTemplateColumns=''
 const size=phone.matches?Math.min(96,innerHeight*96/770):Math.min(110,innerHeight*.167)
 h.style.setProperty('--face',Math.max(60,size)+'px')
 for(const b of h.children){
  const group=fanOf(b.dataset.card)
  b.classList.toggle('joined',!!group&&group[0]!==b.dataset.card)
  b.setAttribute('aria-keyshortcuts','Alt+ArrowLeft Alt+ArrowRight Alt+S')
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
