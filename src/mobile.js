// Phone-only controls share the table state and action handlers.
const phone=matchMedia('(((orientation:portrait) and (max-width:600px)) or ((orientation:portrait) and (max-width:780px) and (pointer:coarse)) or ((orientation:landscape) and (min-width:960px) and (max-width:1133px) and (min-height:640px) and (max-height:780px) and (pointer:coarse)))')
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
function tableSheet(title,pause=true){
 if(pause)clearTimeout(timer)
 const d=el('zoom')
 d.className='tableSheet'
 d.innerHTML='<div class="sheetHead"><h2></h2></div>'
 const heading=d.querySelector('h2')
 heading.id='tableSheetTitle'
 heading.textContent=title
 d.setAttribute('aria-labelledby',heading.id)
 button(t('Close','ปิด'),()=>d.close(),d.firstChild,'closeSets')
 d.onclose=()=>{if(d.open)return;d.className='';d.removeAttribute('aria-labelledby');schedule()}
 if(!d.open)d.showModal()
 d.scrollTop=0
 return d
}
function tableProfile(seat){
 if(Room.active){
  const index=(Room.current.me+seat)%Room.current.seats.length
  return Room.current.seats[index]?.profile||{}
 }
 return {pastelColor:clubSeatColor(seat),status:seat?'':clubStatus()}
}
function setPresence(badge,presence){
 badge.className='tablePresence '+(presence||'open')
 badge.setAttribute('role','img')
 badge.setAttribute('aria-label',presence==='bot'?t('Robot','บอต'):presence==='onScreen'?t('On screen','อยู่ในเกม'):presence==='offScreen'?t('Away','ไม่อยู่'):t('Unknown','ไม่มีข้อมูล'))
}
function refreshTablePresence(){
 if(!Room.active)return
 for(let seat=0;seat<Room.current.seats.length;seat++){
  const target=seat?el('seat'+(seat-1)):el('who'),badge=target?.querySelector('.tablePresence')
  if(badge)setPresence(badge,Room.current.presence?.[(Room.current.me+seat)%Room.current.seats.length])
 }
}
function tableAvatar(seat,historical=false){
 const wrap=document.createElement('span'),image=new Image(),badge=document.createElement('i')
 wrap.className='tableAvatar'
 const appearance=typeof clubAppearance==='function'?clubAppearance():{}
 const absolute=Room.active?(Room.current.me+seat)%Room.current.seats.length:seat
 const id=Room.current?.seats?.[absolute]?.profile?.avatarId||['bee','pim','nok','bank'][absolute]||'bee'
 image.src=clubAsset('char-'+(!seat&&appearance.avatarId?appearance.avatarId:id))
 image.alt=''
 const presence=Room.active?Room.current.presence?.[absolute]:seat?'bot':'onScreen'
 setPresence(badge,presence)
 wrap.append(image)
 if(!historical)wrap.append(badge)
 return wrap
}
function inspectSeat(seat,frame){
 const groups=frame?.groups||state.groups,count=frame?.counts[seat]??state.hands[seat].length
 const label=frame?frame.names[seat]:name(seat)
 const d=tableSheet(label,!frame)
 d.classList.add('inspectPlayerSheet')
 const header=d.querySelector('h2'),close=d.querySelector('.closeSets')
 header.className='inspectPlayer'
 header.prepend(tableAvatar(frame?(seat-frame.me+frame.names.length)%frame.names.length:seat,!!frame))
 header.append(document.createTextNode(' · '+count+t(count===1?' card':' cards',' ใบ')))
 if(!frame){
  const profile=tableProfile(seat)
  header.style.backgroundColor=profile.pastelColor||clubSeatColor(seat)
  if(profile.status){
   const status=document.createElement('p')
   status.className='inspectStatus';status.textContent=profile.status
   header.closest('.sheetHead').before(status)
  }
 }
 const sets=document.createElement('div')
 sets.className='inspectGroups'
 for(const group of groups){
  const cards=group.cards.filter((_,i)=>group.owners[i]===seat)
  if(!cards.length)continue
  const row=document.createElement('div')
  row.className='inspectSet'
  row.innerHTML=cards.map(c=>frame?'<span class="card'+(c===frame.head?' headCard':'')+'" aria-label="'+c+'">'+printCard(c)+'</span>':face(c,false)).join('')
  Array.from(row.children).forEach((card,i)=>card.dataset.card=cards[i])
  const value=document.createElement('b')
  value.className='inspectValue';value.textContent='+'+(R.sum(cards)+(!frame&&state.prices&&state.houseRules&&cards.includes(state.head)?R.scoring.bonus(state,seat):0));row.append(value)
  sets.append(row)
 }
 if(!sets.childElementCount)sets.textContent=t('No public cards','ยังไม่มีไพ่ที่เปิด')
 d.append(sets,close)
 if(frame)d.onclose=()=>{d.className='';d.removeAttribute('aria-labelledby')}
}
function browseSets(owner){
 const title=owner===undefined?t('Public sets','ชุดที่เกิดแล้ว'):owner===0?t('Your public sets','ชุดที่เกิดแล้วของคุณ'):t(name(owner)+'’s public sets','ชุดที่เกิดแล้วของ'+name(owner))
 const d=tableSheet(title)
 if(owner!==undefined)button(t('All sets','ทุกชุด'),()=>browseSets(),d)
 state.groups.forEach((g,i)=>{
  if(owner!==undefined&&publicOwner(g)!==owner)return
  const entry=document.createElement('section')
  entry.className='fullSet'
  const totals=R.played({...state,groups:[g]})
  const oneOwner=new Set(g.owners).size===1
  entry.innerHTML='<h3>'+name(publicOwner(g))+'</h3><div class="largeCards">'+g.cards.map((c,j)=>'<div>'+face(c,false)+(oneOwner?'':'<small>'+name(g.owners[j])+'</small>')+'</div>').join('')+'</div><p>'+totals.map((n,j)=>n?(oneOwner?'':name(j)+' ')+'+'+n:'').filter(Boolean).join(' · ')+'</p>'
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
// Size by viewport only, including when a pickup empties the discard pile.
function tableHeight(){
 if(!phone.matches||innerWidth>600||innerWidth>innerHeight)return innerHeight
 const style=getComputedStyle(main)
 const top=Math.max(0,parseFloat(style.paddingTop)-4)
 const bottom=Math.max(0,parseFloat(style.paddingBottom)-6)
 return innerHeight-top-bottom
}
function pileWidth(){
 if(innerWidth>600){
  // On shorter tablets both the pile and the hand share the available height.
  const portrait=Math.min(innerHeight*.145,innerHeight*.20-55)
  return Math.round(Math.min(164,innerWidth>innerHeight ? innerHeight*.156 : portrait))
 }
 const height=tableHeight()
 return Math.round(Math.min(height>=750?104:Infinity,innerWidth*.27,height*(height<=700 ? .088 : .125)))
}
function phonePile(){
 const singleRow=innerWidth<=600&&innerHeight>=750&&innerWidth<innerHeight&&!main.classList.contains('compactDock')&&el('cards').querySelectorAll('.card').length<=7
 const face=singleRow?Math.min(104,pileWidth()):pileWidth()
 el('cards').style.setProperty('--pile-size',face+'px')
 const pile=el('cards'),stock=pile.querySelector('.back')
 if(stock)main.querySelector('.felt').append(stock)
 const count=pile.children.length
 pile.classList.toggle('clubPileFan',singleRow)
 if(singleRow){
  const pitch=Math.min(34,(pile.clientWidth-face-40)/Math.max(1,count-1))
  pile.style.setProperty('--fan-pitch',pitch+'px')
  Array.from(pile.children).forEach((card,i)=>{
   const distance=i-(count-1)/2
   card.style.rotate=distance*2.8+'deg'
   card.style.translate='0 '+(distance*distance*.9)+'px'
  })
  pile.classList.remove('fullPile')
  return
 }
 pile.classList.toggle('fullPile',count>21)
 const scale=Math.min(innerWidth>600?1.5:1,innerWidth/390,innerHeight/770)
 const wide=innerWidth>innerHeight
 // Inset the rotated outer corners as the card face grows.
 const inset=Math.max(10.5*scale,face*.118)
 const step=(pile.clientWidth-face)/6
 const offset=Math.max(0,7-count)/2
 Array.from(pile.children).forEach((card,i)=>{
  const d=i%7+offset-3
  const stacked=count>7
  card.style.rotate=d*(wide||stacked?2:5)+'deg'
  // Leave the left seat beside the top row of a four-row pile.
  const seatInset=count>21&&i<3?(3-i)*8*scale:0
  card.style.translate=(offset*step-d*inset+seatInset)+'px '+d*d*(stacked ? .15 : wide ? .4 : 1.75)*scale+'px'
 })
}
// Store the position as fractions so a rotation keeps the stock within the table.
let stockPosition,restoreStockPosition,stockButton
function enableStockPosition(button){
 if(!button)return
 if(stockButton===button){restoreStockPosition();return}
 stockButton=button
 let held,dragged=false
 function place(x,y,relative=false){
  const box=main.getBoundingClientRect()
  const maxX=Math.max(0,Math.min(innerWidth,box.right)-Math.max(0,box.left)-button.offsetWidth-2)
  const maxY=Math.max(0,Math.min(innerHeight,box.bottom)-Math.max(0,box.top)-button.offsetHeight-5)
  x=Math.max(0,Math.min(relative?x*maxX:x,maxX))
  y=Math.max(0,Math.min(relative?y*maxY:y,maxY))
  stockPosition=[maxX?x/maxX:0,maxY?y/maxY:0]
  button.style.setProperty('--float-x',Math.max(0,box.left)+x+'px')
  button.style.setProperty('--float-y',Math.max(0,box.top)+y+'px')
  if(!button.showPopover||(el('endReview')&&!button.matches(':popover-open'))){
   button.classList.add('floatingStock')
  }else if(!button.matches(':popover-open')){
   button.setAttribute('popover','manual')
   button.showPopover()
  }
 }
 function positionFromPointer(e){
  const r=main.getBoundingClientRect()
  place(e.clientX-Math.max(0,r.left)-held.dx,e.clientY-Math.max(0,r.top)-held.dy)
 }
 restoreStockPosition=()=>{if(stockPosition&&button.isConnected)place(...stockPosition,true)}
 restoreStockPosition()
 button.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  dragged=false
  const r=button.getBoundingClientRect()
  held={id:e.pointerId,x:e.clientX,y:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top}
  button.setPointerCapture(e.pointerId)
 }
 button.onpointermove=e=>{
  if(!held||e.pointerId!==held.id)return
  if(!dragged&&Math.hypot(e.clientX-held.x,e.clientY-held.y)<6)return
  dragged=true
  positionFromPointer(e)
 }
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=e=>{
  if(held?.id===e.pointerId)held=null
 }
 button.addEventListener('click',e=>{
  if(dragged&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
  dragged=false
 },true)
 button.onkeydown=e=>{
  const step={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key]
  if(!step)return
  e.preventDefault()
  const r=button.getBoundingClientRect(),f=main.getBoundingClientRect()
  place(r.left-Math.max(0,f.left)+step[0],r.top-Math.max(0,f.top)+step[1])
 }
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
function indexMark(c){
 const suit=c.at(-1),rank=c.slice(0,-1)
 return '<span aria-hidden="true" class="indexMark'+(c===state.head?' headCard':'')+'" style="color:'+('♥♦'.includes(suit)?'#bf0c1a':'black')+'"><span>'+rank+'</span><span>'+suit+'</span></span>'
}
function phoneMenu(panel){
 const bar=document.createElement('div')
 bar.className='buttons'
 panel.querySelector('h2').after(bar)
 speaker(bar,'phoneSound')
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
 const parent=main.querySelector('header nav')
 if(control.parentNode!==parent)parent.prepend(control)
 control.hidden=!phone.matches&&!Room.active&&!buried
 const note=buried?'<span class="headReminder">'+state.head+'</span>':''
 const label=t('Discards ','ไพ่ทิ้ง ')+state.discard.length+(buried?' · '+headLabel(state.head):'')
 if(control.getAttribute('aria-label')!==label)compactButton('expandPile','zoom','<span class="pileBadge">'+state.discard.length+'</span>'+note,label)
 el('expandPile').onclick=expandPile
}
function phoneControls(){
 main.querySelector('.myName')?.remove()
 const ownGroups=state.groups.filter(g=>publicOwner(g)===0).length
 compactButton('openTitle','eye',ownGroups,t('Your public sets ','ชุดที่เกิดแล้วของคุณ ')+ownGroups)
 compactButton('privateTitle','lock',aside.length,t('Private ','ส่วนตัว ')+aside.length)
 el('openTitle').onclick=()=>browseSets(0)
 el('privateTitle').onclick=()=>{
  const d=tableSheet(t('Private cards','ไพ่ส่วนตัว'))
  if(!aside.length)d.insertAdjacentHTML('beforeend','<p>'+t('No cards set aside','ยังไม่ได้แยกไพ่')+'</p>')
  for(const c of aside)button(c,()=>{d.close();sideMenu(c)},d)
 }
 const compact=phone.matches
 for(const id of ['score']){
  const b=el(id)
  if(!compact){b.removeAttribute('tabindex');b.removeAttribute('role');b.removeAttribute('aria-label');b.onclick=b.onkeydown=null}
 }
 if(!compact){
  for(let i=1;i<state.hands.length;i++){
   const seat=el('seat'+(i-1))
   enable(seat,()=>inspectSeat(i))
   seat.querySelector('img').src=tableAvatar(i).firstChild.src
   seat.style.backgroundColor=tableProfile(i).pastelColor||clubSeatColor(i)
  }
  enable(el('who'),()=>inspectSeat(0))
  el('status').classList.remove('quiet')
  for(const id of ['menu','who','action','hint','sideButton'])el(id).removeAttribute('aria-label')
  return
 }
 function enable(b,fn){
  b.tabIndex=0;b.setAttribute('role','button');b.onclick=fn
  b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}}
 }
 compactButton('menu','menu')
 const available=tableHeight()
 main.classList.toggle('compactDock',available<=620||innerHeight-available>20)
 el('status').classList.remove('quiet')
 let hud=el('handHud')
 if(!hud){
  hud=document.createElement('div')
  hud.id='handHud'
  main.querySelector('header').prepend(hud)
 }
 hud.textContent='#'+state.round
 hud.setAttribute('aria-label',t('Hand ','ตาที่ ')+state.round)
 const mine=el('who')
 mine.replaceChildren(tableAvatar(0),document.createTextNode(name(0)))
 const count=document.createElement('small')
 count.textContent=state.hands[0].length
 mine.append(count)
 mine.style.backgroundColor=tableProfile(0).pastelColor||clubSeatColor(0)
 enable(mine,()=>inspectSeat(0))
 for(let i=1;i<state.hands.length;i++){
  const seat=el('seat'+(i-1))
  seat.querySelector('img').replaceWith(tableAvatar(i))
  seat.parentElement.style.backgroundColor=tableProfile(i).pastelColor||clubSeatColor(i)
  enable(seat,()=>inspectSeat(i))
  showHandCount(i,state.hands[i].length)
 }
 el('openTitle').onclick=()=>inspectSeat(0)
 el('publicArea').onclick=e=>{if(!e.target.closest('button'))inspectSeat(0)}
 el('openEmpty').textContent=t('Public sets','ชุดเปิด')
 el('empty').textContent=t('Waiting room','ห้องรอ')
 if(!selected.length&&pick<0&&!choice)el('hint').hidden=true
 else compactButton('hint','clear')
 if(!el('sideButton').hidden)compactButton('sideButton','lock')
 if(innerWidth<=600&&innerWidth<=innerHeight){
  for(const id of ['hint','sideButton']){
   const control=el(id)
   if(!control.hidden){
    const caption=document.createElement('span')
    caption.textContent=control.getAttribute('aria-label')
    control.append(caption)
   }
  }
  if(el('action').disabled&&human()&&!beforeHead()&&!selected.length&&pick<0&&moves().some(move=>move.type==='draw')){
   const action=el('action')
   action.disabled=false
   action.textContent=t('Draw','จั่ว')
   action.onclick=()=>perform({type:'draw'})
  }
 }
 if(innerWidth>600||innerWidth>innerHeight)for(const rack of document.querySelectorAll('.side .rack'))moreSets(rack)
}
phone.addEventListener('change',()=>{if(!main.inert&&main.style.visibility!=='hidden')render()})

// Keep a preferred split across rotations, even if a narrow panel must clamp it.
const zones=document.getElementById('zones'),cut=document.getElementById('cut')
let splitKey,preferredShare,resizeSets
function fitSetPanels(){
 el('mine').setAttribute('aria-label',t('Public sets','ชุดไพ่ที่เปิด'))
 const key=Room.active?'dummy.v2.together.setShare':'dummy.v2.setShare'
 if(key!==splitKey){
  splitKey=key
  preferredShare=65
  try{
   const value=localStorage.getItem(key)
   if(value!==null&&/^([0-9]{1,2}|100)$/.test(value))preferredShare=Number(value)
  }catch{}
 }
 cut.setAttribute('aria-label',t('Public and private sets','แบ่งพื้นที่ชุดไพ่'))
 divideSets(resizeSets?.value??preferredShare)
}
function divideSets(p){
 const w=zones.clientWidth
 if(!w)return
 const low=Math.min(50,Math.ceil(12500/w)),high=Math.max(50,100-Math.ceil(7000/w))
 const share=p<=0?0:p>=100?100:Math.max(low,Math.min(high,Math.round(p)))
 zones.style.setProperty('--share',share+'%')
 el('publicArea').hidden=!share||(!phone.matches&&Room.active&&!el('mine').childElementCount)
 el('private').hidden=share===100||(!phone.matches&&Room.active&&!aside.length)
 cut.style.setProperty('--mark',share===100?'calc(100% - 1px)':share===0?'0px':'50%')
 cut.setAttribute('aria-valuenow',share)
 cut.setAttribute('aria-valuetext',t('Public ','ชุดเปิด ')+share+'% '+t('Private ','ชุดลับ ')+(100-share)+'%')
 cut.firstChild.textContent=share+' / '+(100-share)
 cut.firstChild.style.left=share<15?'35px':share>85?'-10px':'50%'
 const size=Math.floor(Math.max(1,Math.min(36,innerWidth*.12,innerHeight*.06)))
 for(const id of ['mine','shelf']){
  const rail=el(id)
  rail.style.setProperty('--zone',size+'px')
  rail.style.setProperty('--overlap',(-size*.44)+'px')
 }
 refreshArrows()
 return share
}
function saveSplit(value){
 preferredShare=value
 try{localStorage.setItem(splitKey,String(value))}catch{}
}
cut.onpointerdown=e=>{
 if(!e.isPrimary||e.button||resizeSets)return
 e.preventDefault()
 cut.setPointerCapture(e.pointerId)
 resizeSets={id:e.pointerId,value:preferredShare}
 cut.firstChild.hidden=false
}
cut.onpointermove=e=>{
 if(e.pointerId!==resizeSets?.id)return
 const r=zones.getBoundingClientRect(),x=e.clientX-r.left
 resizeSets.value=divideSets(x<23?0:x>r.width-23?100:x/r.width*100)
}
cut.onpointerup=cut.onlostpointercapture=cut.onpointercancel=e=>{
 if(e.pointerId!==resizeSets?.id)return
 if(e.type==='pointerup')saveSplit(resizeSets.value)
 else divideSets(preferredShare)
 resizeSets=null
 cut.firstChild.hidden=true
}
cut.onkeydown=e=>{
 const prior=Number(cut.getAttribute('aria-valuenow'))
 const p={ArrowLeft:prior-5,ArrowRight:prior+5,End:100,Home:0}[e.key]
 if(p===undefined||resizeSets)return
 e.preventDefault()
 const value=divideSets(p)
 saveSplit(value===prior&&p>0&&p<100?divideSets(p>prior?100:0):value)
}

{
 const rail=document.getElementById('mine')
 let mouse,pan=false
 rail.addEventListener('pointerdown',e=>{pan=false;if(e.pointerType==='mouse')mouse=[e.clientX,rail.scrollLeft]})
 rail.addEventListener('pointermove',e=>{
  if(mouse&&rail.scrollWidth>rail.clientWidth&&e.buttons&&Math.abs(e.clientX-mouse[0])>4){pan=true;rail.setPointerCapture(e.pointerId);rail.scrollLeft=mouse[1]+mouse[0]-e.clientX}
 })
 rail.onpointerup=rail.onpointercancel=()=>mouse=null
 rail.addEventListener('click',e=>{if(pan&&e.detail){e.stopImmediatePropagation();pan=false}},true)
 for(const rail of [document.getElementById('mine'),document.getElementById('shelf')]){
 rail.tabIndex=0
 rail.onwheel=e=>{if(rail.scrollWidth>rail.clientWidth&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();rail.scrollLeft+=e.deltaY}}
 rail.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();rail.scrollLeft+=e.key==='ArrowRight'?110:-110}}
 }
}
