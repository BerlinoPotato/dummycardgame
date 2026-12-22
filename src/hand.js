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
   const b=button('↔',()=>{fans=[];refresh()},bar)
   b.id='splitAll';b.setAttribute('aria-label',t('Split all','แยกกลุ่มทั้งหมด'))
  }
  return
 }
 const hand=state.hands[0],cards=hand.filter(c=>selected.includes(c)&&!aside.includes(c))
 if(cards.length!==selected.length)return
 const group=fanOf(cards[0]),split=group&&(cards.length===1||same(cards,group))
 if(!split&&cards.length<2)return
 button(split?t('Split','แยก'):t('Group','จัดกลุ่ม'),()=>{
  if(split)fans=fans.filter(g=>g!==group)
  else{
   fans=fans.map(g=>g.filter(c=>!cards.includes(c)))
   const i=hand.indexOf(cards[0]),rest=hand.filter(c=>!cards.includes(c))
   rest.splice(i,0,...cards);state.hands[0]=rest
   fans.push(cards)
  }
  refresh()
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
function layoutFans(h){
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
