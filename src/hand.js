// Private hand arrangement. Only confirmed moves leave this client.
function fanOf(c){return fans.find(group=>group.includes(c))}
function fanMove(cards){return moves().find(m=>m.type==='meld'&&same(m.cards,cards))}
function normalizeFans(){
 const hand=state.hands[0].filter(c=>!aside.includes(c)),used=new Set()
 fans=(Array.isArray(fans)?fans:[]).filter(Array.isArray).map(group=>{
  const cards=hand.filter(c=>group.includes(c)&&!used.has(c))
  if(cards.length<2||hand.indexOf(cards.at(-1))-hand.indexOf(cards[0])!==cards.length-1)return []
  cards.forEach(c=>used.add(c))
  return cards
 }).filter(g=>g.length)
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
  if(split)fans=fans.filter(g=>g!==group)
  else{
   fans=fans.map(g=>g.filter(c=>!cards.includes(c)))
   const i=hand.findIndex(c=>cards.includes(c)),rest=hand.filter(c=>!cards.includes(c))
   rest.splice(i,0,...cards);state.hands[0]=rest
   fans.push(cards)
  }
  cue(split?'split':'group');refresh()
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
  c.style.cssText='position:absolute;width:'+b.offsetWidth+'px;left:'+(r.left-a.rect.left)+'px;top:'+(r.top-a.rect.top)+'px;rotate:'+b.style.rotate
  box.append(c)
 }
 return box
}
// Columns hold card identities, never public meld indices. Loose cards fill unused slots.
let dockView=[]
const handColumns=value=>preference('handColumns',value,3,4,3)
function privateColumns(h){
 const count=handColumns(),cols=Array.from({length:count},()=>[])
 const blocks=[]
 for(const b of h.children){
  const g=fanOf(b.dataset.card)
  let block=blocks.at(-1)
  if(!block||block.group!==g||(!g&&block.nodes.length===3)){
   block={group:g,nodes:[]};blocks.push(block)
  }
  block.nodes.push(b)
 }
 // Reserve a whole row for each long fan. Ignore old anchors for its fragments.
 const wide=blocks.filter(b=>b.nodes.length>3)
 const pending=new Set(blocks.filter(b=>b.nodes.length<=3))
 if(Array.isArray(docks)&&docks.length===count)cols.forEach((col,i)=>{
  if(!Array.isArray(docks[i]))return
  for(const id of docks[i]){
   if(Number.isInteger(id?.row)&&id.row>=0){
    const block=wide.find(b=>b.group.includes(id.card))
    if(block){block.row=id.row;block.col=i}
   }else{
    const block=blocks.find(b=>b.group?.includes(id))
    if(pending.delete(block))col.push(block)
   }
  }
 })
 for(const b of pending)cols.reduce((a,b)=>a.length<=b.length?a:b).push(b)
 wide.forEach((b,i)=>{b.row??=i;b.col??=0})
 const height=Math.max(...cols.map(c=>c.length))
 for(const col of cols)while(col.length<height)col.push(null)
 wide.sort((a,b)=>a.row-b.row).forEach(b=>{
  cols.forEach((col,x)=>col.splice(b.row,0,x===b.col?b:null))
 })
 return cols
}
function dockHand(h){
 const cols=privateColumns(h),count=cols.length
 dockView=cols
 const rows=Math.max(1,...cols.map(c=>c.length))
 const size=Math.min(96,innerWidth*96/390,innerHeight*96/770)
 const scale=size/96,step=Math.min(81*scale,Math.max(47*scale,(innerHeight*.38-size*1.7)/Math.max(1,rows-1)))
 const inset=(count===3?35:26)*scale,stride=(h.clientWidth-size-inset*2)/(count-1)
 h.style.height=Math.ceil(size*1.71+(rows-1)*step)+'px'
 cols.forEach((col,x)=>col.forEach((block,y)=>{
  if(!block)return
  const {nodes}=block,n=nodes.length,wide=n>3
  const pitch=Math.min(40*scale,(h.clientWidth-size-18)/(n-1||1))
  const arc=wide?Math.min(6,26/(n-1),pitch/4):count===3?10:8
  const gap=wide?pitch-2*scale*arc:scale*(count===3?10:5)
  const center=wide?(h.clientWidth-size)/2:inset+x*stride
  nodes.forEach((b,i)=>{
   const d=i-(n-1)/2
   b.dataset.row=y;b.dataset.col=x
   const top=(wide?14:12+(count===4&&x%2?8:0))+(wide?3:5)*Math.abs(d)-(selected.includes(b.dataset.card)?9:0)
   Object.assign(b.style,{width:size+'px',left:center+d*gap+'px',
    top:top*scale+y*step+'px',rotate:d*arc+'deg',zIndex:1+y*52+x*4+i})
  })
 }))
}
function dockTarget(a,e){
 if(!phone.matches||!a.hand||!a.group||!fanOf(a.c))return
 const r=el('hand').getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return
 const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('#hand [data-col]')
 if(b)return [+b.dataset.col,+b.dataset.row]
 const col=Math.min(dockView.length-1,Math.floor((e.clientX-r.left)*dockView.length/r.width))
 return [col,dockView[col].length]
}
function dockGroup(b,x,y){
 const col=+b.dataset.col,row=+b.dataset.row
 if(!dockView[x]||!dockView[col]?.[row]?.group)return
 const moving=dockView[col][row],columns=dockView.map(c=>c.slice())
 const targetWide=dockView.some(c=>c[y]?.nodes.length>3)
 if(moving.nodes.length>3){
  columns.forEach((c,i)=>{
   c.splice(row,1)
   c.splice(Math.max(0,y),0,i===x?moving:null)
  })
 }else if(targetWide){
  // A full-width fan occupies the same row in every column.
  for(const c of columns){
   const [level]=c.splice(row,1)
   c.splice(y,0,level)
  }
 }else{
  columns[col].splice(row,1)
  columns[x].splice(Math.max(0,y),0,moving)
 }
 docks=columns.map(c=>c.flatMap((a,i)=>{
  if(!a?.group)return []
  const card=a.nodes[0].dataset.card
  if(a.nodes.length<=3)return [card]
  const level=targetWide||moving.nodes.length>3?i:Number(a.nodes[0].dataset.row)
  return [{card,row:level}]
 }))
 cue('insert');clear();persist();render()
 el('hand').querySelector('[data-card="'+b.dataset.card+'"]')?.focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{
 const b=e.target.closest('#hand [data-col]')
 if(!b||!phone.matches||!e.altKey||!e.key.startsWith('Arrow')||!fanOf(b.dataset.card))return
 e.preventDefault()
 const x=+b.dataset.col,y=+b.dataset.row
 dockGroup(b,x+Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'),y+Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp'))
})
function layoutFans(h){
 if(phone.matches&&state.phase!=='end'&&h.children.length){
  h.classList.add('grouped');dockHand(h);return true
 }
 for(const b of h.children)delete b.dataset.col
 h.classList.toggle('grouped',!!fans.length&&state.phase!=='end')
 if(!h.classList.contains('grouped')){h.style.height='';return false}
 const blocks=[]
 let loose
 for(const b of h.children){
  const group=fanOf(b.dataset.card)
  if(group){
   loose=null
   if(group[0]===b.dataset.card)blocks.push(group)
  }else{
   if(!loose||loose.length===4){loose=[];blocks.push(loose)}
   loose.push(b.dataset.card)
  }
 }
 if(!blocks.length)return false
 const count=innerWidth>innerHeight?1:blocks.length>5?3:blocks.length>3||h.children.length>9?2:1
 const rows=[]
 while(blocks.length)rows.push(blocks.splice(0,Math.ceil(blocks.length/(count-rows.length))))
 const units=row=>row.reduce((sum,g)=>sum+1+.48*(g.length-1),0)+.38*(row.length-1)
 const w=h.clientWidth,size=Math.min(110,(w-26)/Math.max(...rows.map(units)),innerHeight*[0,.15,.106,.084][count])
 const step=size*(count===3?.98:1.24)
 h.style.height=Math.ceil(size*1.5+29+step*(rows.length-1))+'px'
 let i=0
 for(const [k,row] of rows.entries()){
  let x=(w-units(row)*size)/2
  for(const group of row){
   for(const [j,c] of group.entries()){
    const b=h.children[i++],offset=j-(group.length-1)/2
    b.dataset.row=k
    const angle=offset*Math.min(9,19/group.length,370/(size*Math.max(1,(group.length-1)/2)))
    Object.assign(b.style,{width:size+'px',left:x+'px',top:(16+step*k+Math.min(6,offset*offset*3)-(selected.includes(c)?12:0))+'px',rotate:angle+'deg',zIndex:i})
    x+=size*.48
   }
   x+=size*.90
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
