// Phone-only controls share the table state and action handlers.
const phone=matchMedia('(orientation:portrait) and (max-width:600px)')
const shapes={
audio:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0 M2 12h20 M12 2q-9 10 0 20 9-10 0-20',
menu:'M4 6h16M4 12h16M4 18h16',
cards:'M6 17l-3-1 3-13 10 2 M10 7h10v14H10z M15 11l2 3-2 3-2-3z',
eye:'M2 12Q12-4 22 12 12 28 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
zoom:'M16 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0 M14 15l7 7 M6 10h6 M9 7v6',
score:'M3 6a7 3 0 1 0 14 0 7 3 0 1 0-14 0 M3 6v10q0 4 8 3 M3 11q1 3 7 3 M17 6v2 M21.5 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
idea:'M9 17C9 13 5 13 5 9a7 7 0 1 1 14 0c0 4-4 4-4 8z M10 21h4',
undo:'M4 10h10a6 6 0 0 1 0 12h-4M9 5l-5 5 5 5',
clear:'M5 5l14 14M19 5 5 19',more:'M5 12h.1M12 12h.1M19 12h.1',
round:'M4 7v5h5M4 12a8 8 0 1 1 3 6'}
function icon(k){return '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='more'?3:1.65)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+shapes[k]+'"/></svg>'}

function compactButton(id,symbol,count='',label){
 const node=el(id)
 node.setAttribute('aria-label',label||node.textContent)
 node.innerHTML=icon(symbol)+count
}
function publicOwner(g){
 return g.opener??g.owners.find(i=>g.owners.filter(j=>j===i).length>=3)??g.owners[0]
}
function tableSheet(title){
 clearTimeout(timer)
 const d=el('zoom')
 d.className='tableSheet'
 d.innerHTML='<div class="sheetHead"><h2></h2></div>'
 d.querySelector('h2').textContent=title
 button(t('Close','ปิด'),()=>d.close(),d.firstChild,'closeSets')
 d.onclose=()=>{d.className='';schedule()}
 if(!d.open)d.showModal()
 d.scrollTop=0
 return d
}
function browseSets(owner){
 const title=owner===undefined?t('Public sets','ชุดที่เกิดแล้ว'):name(owner)+' · '+state.hands[owner].length+t(' in hand',' ใบในมือ')
 const d=tableSheet(title)
 if(owner!==undefined)button(t('All sets','ทุกชุด'),()=>browseSets(),d)
 state.groups.forEach((g,i)=>{
  if(owner!==undefined&&!g.owners.includes(owner))return
  const entry=document.createElement('section')
  entry.className='fullSet'
  const totals=R.played({...state,groups:[g]})
  entry.innerHTML='<h3>'+name(publicOwner(g))+'</h3><div class="largeCards">'+g.cards.map((c,j)=>'<div>'+face(c,false)+'<small>'+name(g.owners[j])+'</small></div>').join('')+'</div><p>'+totals.map((n,j)=>n?name(j)+' +'+n:'').filter(Boolean).join(' · ')+'</p>'
  d.append(entry)
  for(const a of human()?moves():[])if(a.type==='add'&&a.index===i){
   button(t('Link ','ฝาก ')+a.card,()=>{d.close();perform(a)},entry,'primary')
  }
 })
 if(!d.querySelector('.fullSet'))d.insertAdjacentHTML('beforeend','<p>'+t('No groups','ยังไม่มีชุด')+'</p>')
}
function expandPile(){
 const d=tableSheet(t('Discards · oldest first','ไพ่ทิ้ง · เก่าก่อน'))
 const canTake=human()&&state.phase==='pick'
 const grid=document.createElement('div')
 grid.className='largeCards'
 const msg=document.createElement('p')
 msg.setAttribute('role','status')
 d.append(msg,grid)
 grid.innerHTML=state.discard.map(c=>face(c,canTake)).join('')
 grid.querySelectorAll('button').forEach((b,index)=>b.onclick=()=>{
  if(!moves().some(a=>a.type==='take'&&a.index===index)){
   msg.className='invalidPick'
   msg.textContent=b.dataset.card+t(' · No group with your cards',' · จัดชุดกับไพ่ในมือไม่ได้')
   d.scrollTop=0
   return
  }
  d.close();claim(b.dataset.card)
 })
}
function phonePile(){
 const pile=el('cards'),stock=pile.querySelector('.back')
 if(stock)main.querySelector('.felt').append(stock)
 const count=pile.children.length
 pile.classList.toggle('fullPile',count>21)
 const scale=Math.min(1,innerWidth/390,innerHeight/770)
 const step=(pile.clientWidth-96*scale)/6
 const offset=Math.max(0,7-count)/2
 Array.from(pile.children).forEach((card,i)=>{
  const d=i%7+offset-3
  card.style.rotate=d*5+'deg'
  card.style.translate=(offset*step-d*10.5*scale)+'px '+d*d*1.75*scale+'px'
 })
}
function moreSets(rack){
 const b=button('',()=>{rack.scrollTop+=rack.clientHeight;refresh()},rack.parentElement,'moreSets')
 b.innerHTML=icon('cards')+'<span></span>'
 const refresh=()=>{
  const bottom=rack.getBoundingClientRect().bottom
  const count=[...rack.children].filter(c=>c.getBoundingClientRect().bottom>bottom+1).length
  b.hidden=!count||rack.scrollTop+rack.clientHeight>=rack.scrollHeight-1
  b.lastChild.textContent='+'+count
  b.setAttribute('aria-label',t('More sets ','ดูชุดเพิ่มเติม ')+count)
 }
 rack.onscroll=refresh
 refresh()
}
const phonePips={}
function indexMark(c){
 const suit=c.at(-1),rank=c.slice(0,-1),ten=rank==='10',w=ten?39:34
 phonePips[suit]??=decodeURIComponent(printCard('5'+suit)).match(/<symbol id="S[^>]*><path d="([^"]+)"/)[1]
 return '<svg class="indexMark'+(c===state.head?' headCard':'')+'" aria-hidden="true" viewBox="0 0 '+w+' 32" width="'+w+'" height="32" fill="currentColor" style="color:'+('♥♦'.includes(suit)?'#bf0c1a':'black')+'"><text x="'+(ten?11:9)+'" y="24.3" text-anchor="middle" font-family="Times New Roman,serif" font-weight="bold" font-size="23" textLength="'+(ten?19.55:14.57)+'" lengthAdjust="spacingAndGlyphs">'+rank+'</text><path transform="translate('+(w-9)+' 11) scale(.016)" d="'+phonePips[suit]+'"/></svg>'
}
function phoneMenu(panel){
 const bar=document.createElement('div')
 bar.className='buttons'
 panel.querySelector('h2').after(bar)
 button(el('sound').textContent,()=>el('sound').click(),bar).id='phoneSound'
 button(el('lang').textContent,()=>{el('lang').click();el('menu').click()},bar)
}
function showHandCount(i,n){
 const seat=el('seat'+(i-1))
 const pill=seat.querySelector('b')
 if(!pill.firstElementChild){
  const label=document.createElement('span')
  label.className='playerName'
  label.textContent=pill.textContent
  pill.replaceChildren(label)
 }
 pill.dataset.left=n
 seat.setAttribute('aria-label',name(i)+' · '+n+t(n===1?' card':' cards',' ใบ'))
}
function pileControl(){
 const pile=el('cards'),control=el('expandPile')
 const head=pile.querySelector('.headCard')
 // Only the left corner and crown remain exposed in an overlapping row.
 const card=head?.getBoundingClientRect(),box=pile.getBoundingClientRect()
 const buried=card&&(!card.width||card.left+card.width*.33<=box.left||card.left>=box.right)
 const parent=phone.matches&&!Room.active?pile.parentElement:document.querySelector('header nav')
 if(control.parentNode!==parent)parent.prepend(control)
 control.hidden=!phone.matches&&!Room.active&&!buried
 const note=buried?'<span class="headReminder">'+state.head+'</span>':''
 const label=t('Discards ','ไพ่ทิ้ง ')+state.discard.length+(buried?' · '+headLabel(state.head):'')
 if(control.getAttribute('aria-label')!==label)compactButton('expandPile','zoom',state.discard.length+note,label)
 el('expandPile').onclick=expandPile
}
function phoneControls(){
 const compact=phone.matches
 for(const id of ['score','openTitle','privateTitle']){
  const b=el(id)
  if(!compact){b.removeAttribute('tabindex');b.removeAttribute('role');b.removeAttribute('aria-label');b.onclick=b.onkeydown=null}
 }
 if(!compact){
  el('status').classList.remove('quiet')
  for(const id of ['menu','who','action','hint','sideButton','organize'])el(id).removeAttribute('aria-label')
  return
 }
 function enable(b,fn){
  b.tabIndex=0;b.setAttribute('role','button');b.onclick=fn
  b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}}
 }
 compactButton('menu','menu')
 el('status').classList.toggle('quiet',!notice&&!choice)
 compactButton('who','cards',state.hands[0].length)
 compactButton('openTitle','eye',state.groups.length,t('Public sets ','ชุดที่เกิดแล้ว ')+state.groups.length)
 enable(el('openTitle'),()=>browseSets())
 compactButton('privateTitle','lock',aside.length)
 for(let i=1;i<state.hands.length;i++){
  const seat=el('seat'+(i-1))
  enable(seat,()=>browseSets(i))
  showHandCount(i,state.hands[i].length)
 }
 compactButton('hint',selected.length||pick>=0||choice?'clear':'idea')
 if(!el('sideButton').hidden)compactButton('sideButton','lock')
 if(!el('organize').hidden)compactButton('organize','cards')
 for(const rack of document.querySelectorAll('.side .rack'))moreSets(rack)
}
phone.addEventListener('change',()=>{if(!main.inert&&main.style.visibility!=='hidden')render()})
