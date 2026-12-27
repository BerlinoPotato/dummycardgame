const el=id=>document.getElementById(id),main=document.querySelector('main')
const R=Rules
let store,invalid=false
try{
 store=localStorage
 // Leave unreadable records intact and resume from the next usable slot.
 for(let n=1;store.getItem(Session.key)!==null&&!Session.restore(store);n++){
  invalid=true
  const slot=Session.key+'.recovery.'+n
  store={getItem:()=>localStorage.getItem(slot),setItem:(_,v)=>localStorage.setItem(slot,v)}
 }
}catch{store=null}
const restored=Session.restore(store)
let data=restored||{state:R.deal(Session.shuffle()),locale:'en',version:1}
let state=data.state,selected=[],pick=-1,choice=null,notice='',timer,ready=location.protocol==='file:',saved=false
const t=(en,th)=>data.locale==='th'?th:en
const defaultName=i=>[t('You','คุณ'),'Pim','Nok','Bank'][i]
let aliases=[0,1,2,3].map(i=>{
 const n=data.aliases?.[i]
 return typeof n==='string'&&n.length<=16&&!/[<>&"']/u.test(n)?n.trim():''
})
const name=i=>aliases[i]||defaultName(i)
let openingReveal=data.state?.awaitPair?state:null
const beforeHead=()=>state.phase==='pair'||state.phase==='show'||openingReveal===state
const human=()=>Room.canPlay()&&state.seat===0&&!botLine&&state.phase!=='end'&&
 (!beforeHead()||state.phase==='pair'&&R.view(state,0).canReveal)
const moves=()=>R.legal(R.view(state,0))
const same=(x,y)=>x.length===y.length&&x.every(c=>y.includes(c))
function persist(){
 if(!el('clubHome').hidden&&!restored&&data.version!==2){saveClubPreferences();return}
 normalizeFans()
 link=R.privateLinks(state,aside,link).link
 bundles=bundles.filter(group=>group.every(c=>link[c]===undefined))
 if(Room.active)return Room.save()
 if(aliases.some(Boolean)||data.aliases)data.aliases=aliases
 data.state=state;data.side={aside,bundles,link,pairPassed,fans,positions};data.sound=sound;data.voices=voices
 saved=Session.save(store,data)
}
function clear(){
 selected=[];pick=-1;choice=null;notice=''
}
const headLabel=c=>c===state.head?c+t(' · Head',' · หัว'):c
function face(c,live){
 const tag=live?'button':'span'
 return '<'+tag+' class="card'+(c===state.head?' headCard':'')+'" aria-label="'+headLabel(c)+'" '+(live?'data-card="'+c+'" aria-pressed="'+(selected.includes(c)||state.discard[pick]===c)+'"':'')+'>'+printCard(c)+'</'+tag+'>'
}
function status(){
 if(Room.active)return Room.status()
 el('offline').textContent=ready?t('Offline ready','พร้อมเล่นออฟไลน์'):t('Offline copy unavailable','ยังเล่นออฟไลน์ไม่ได้')
 el('offline').dataset.offline=ready?'ready':'unavailable'
 el('storage').textContent=saved?(invalid?t('Unreadable save preserved separately','เก็บข้อมูลเดิมที่อ่านไม่ได้ไว้แล้ว'):''):t('Progress cannot be saved','บันทึกเกมไม่ได้')
}
function fit(){
 for(const id of ['hand','cards']){
  const box=el(id),kids=[...box.children];if(id==='hand'){box.classList.remove('long');kids.forEach(b=>b.style.marginLeft='');continue}
  box.classList.remove('long')
  for(const b of kids)b.style.marginLeft=''
  if(phone.matches){phonePile();continue}
  if(!kids.length)continue
  const space=box.clientWidth-10, gap=parseFloat(getComputedStyle(box).columnGap)
  const width=kids.at(-1).offsetWidth
  const fixed=id==='cards'?kids[0].offsetWidth+gap+14:0
  const count=kids.length-(id==='cards'?1:0)
  if(count<=1)continue
  const step=Math.max(23,Math.min(width+gap,(space-width-fixed)/(count-1)))
  kids.slice(id==='cards'?2:1).forEach(b=>b.style.marginLeft=(step-width-gap)+'px')
  if(box.scrollWidth>box.clientWidth)box.classList.add('long')
 }
 enableStockPosition(main.querySelector('.back'))
 if(state)fitSetPanels()
 fanTable()
 if(phone.matches)for(const rack of document.querySelectorAll('.side .rack'))rack.onscroll?.()
 if(state)pileControl()
}
el('cards').addEventListener('scroll',pileControl)
window.addEventListener('resize',fit)
function selectedMove(){
 if(!human())return
 if(choice)return choice
 return moves().find(a=>a.type==='knock'||a.type==='meld'&&same(a.cards,selected))
}
// Reviewing a hand is local to this seat. Never persist it as a game action.
let finalView=null
function leaveFinalView(){
 finalView=null
 el('seeResult')?.remove()
}
function addTableButton(d,header){
 const open=button(t('Table','ดูโต๊ะ'),()=>{
  if(state.phase!=='end')return
  const receipt=d.querySelector('#receipt')
  finalView={state,locale:data.locale,names:tableSeats.map(name),scroll:d.scrollTop,body:receipt?.scrollTop}
  d.close()
  const back=button(t('Summary','สรุปผล'),returnToSummary,el('meta').parentElement)
  back.id='seeResult'
  back.focus({preventScroll:true})
 },header)
 open.id='seeTable'
}
function returnToSummary(){
 const previous=finalView
 if(!previous||previous.state!==state)return
 leaveFinalView()
 const d=el(Room.active?'room':'results')
 if(Room.active)Lobby.home()
 else{
  const relabel=previous.locale!==data.locale||previous.names.some((n,i)=>n!==name(i))
  if(relabel&&state.prices){
   const i=[...d.querySelectorAll('.netCol')].findIndex(b=>b.getAttribute('aria-pressed')==='true')
   const expanded=[...d.querySelectorAll('#receipt details')].map(row=>row.open)
   receipt(d,data.history[state.round-1]||R.scoring.receipt(state),tableSeats.map(name),null,i<0?null:i)
   d.querySelectorAll('#receipt details').forEach((row,j)=>row.open=expanded[j])
  }
  if(relabel&&!state.prices)results({scorecard:!d.querySelector('table').hidden})
  else d.showModal()
 }
 d.querySelector('#seeTable')?.focus({preventScroll:true})
 d.scrollTop=previous.scroll
 if(previous.body!==undefined)d.querySelector('#receipt').scrollTop=previous.body
}
function render(){
 if(!el('clubHome').hidden){renderClub();return}
 if(state.phase==='end'){dismissRecovery();clearBills()}

 cancelDrag()
 normalizeFans()
 el('groupHand')?.remove();el('splitAll')?.remove()
 main.classList.toggle('beforeHead',beforeHead())
 const s=state,live=human()&&!beforeHead(),draw=s.phase==='pick',end=s.phase==='end',a=selectedMove()
 if(finalView&&(!end||finalView.state!==s))leaveFinalView()
 if(finalView)el('seeResult').textContent=t('Summary','สรุปผล')
 document.documentElement.lang=data.locale
 el('meta').textContent=t('Hand ','ตาที่ ')+s.round+(s.prices?' · ':' / 4 · ')+t('Solo','เล่นคนเดียว')
 el('lang').textContent=t('ไทย','EN');el('menu').textContent=t('Game','เกม')
 main.classList.toggle('melds',s.groups.length>0)
 el('seats').innerHTML=s.hands.slice(1).map((_,j)=>j+1).map(i=>'<div id="seat'+(i-1)+'" class="seat '+(!end&&!beforeHead()&&s.seat===i?'active':'')+'"><img alt="" src="'+portrait(i-1)+'"><div><b>'+name(i)+'</b><small>'+(!end&&!beforeHead()&&s.seat===i?t('Playing · ','กำลังเล่น · '):'')+s.hands[i].length+t(' cards',' ใบ')+'</small></div></div>').join('')
 el('pile').textContent=t('Stock · Discards from oldest to newest','กองจั่ว · ไพ่ทิ้งจากเก่าไปใหม่')
 main.querySelector('.felt>.back')?.remove()
 el('cards').innerHTML='<button class="back" aria-label="'+t('Draw from stock','จั่วไพ่ จากสำรับ')+'" '+(live&&draw&&s.stock.length?'':'disabled')+'>'+printCard('back')+'<strong>'+s.stock.length+'</strong></button>'+(beforeHead()?[]:s.discard).map(c=>face(c,live&&draw)).join('')
 el('hand').innerHTML=s.hands[0].map(c=>face(c,!end)).join('')||(s.down?'<div class="card">'+printCard('back')+'</div>':'')
 el('who').classList.toggle('active',live);el('who').textContent=name(0)+' · '+s.hands[0].length
 el('score').textContent=''
 const options=moves().filter(x=>draw?x.type==='take'&&x.index===pick:x.type==='add'&&selected.length===1&&selected.includes(x.card))
 el('choices').replaceChildren()
 if(options.length>1)options.forEach(x=>{
  const b=document.createElement('button')
  b.textContent=draw?x.cards.join(' '):s.groups[x.index].cards.join(' ')
  b.setAttribute('aria-pressed',JSON.stringify(x)===JSON.stringify(choice))
  b.onclick=()=>{choice=x;render()};el('choices').append(b)
 })
 const labels={draw:t('Draw','จั่ว'),take:t('Take','เก็บ'),discard:t('Discard','ทิ้ง'),add:t('Lay off','ฝาก'),meld:t('Meld','เกิด'),knock:'WIN'}
 let line=notice||(!live?name(s.seat)+t(' is playing',' กำลังเล่น'):draw?t('Draw or choose a discard.','จั่วหรือเก็บไพ่'):t('Play a group or discard one card.','เกิดหรือทิ้งไพ่หนึ่งใบ'))
 if(live&&s.lastChance)line=t('Last chance to knock','เก็บเพื่อน็อคเท่านั้น')
 else if(live&&pick>=0)line=(choice?t('Take ','เก็บ '):t('Choose a group · ','เลือกชุด · '))+s.discard.slice(pick).join(' ')
 else if(live&&a?.type==='knock')line=t('Discard face down to WIN.','คว่ำไพ่ใบสุดท้ายเพื่อ WIN')
 else if(live&&!draw&&!R.opened(R.view(s,0)))line=t('Keep sets private until you take a discard or win.','เก็บชุดไว้จนกว่าจะเก็บไพ่จากกองทิ้งหรือน็อค')
 else if(live&&selected.length>1&&!a)line=t('Select equal ranks or a suited run. Keep a discard.','เลือกตองหรือเรียงดอกเดียวกัน และเหลือไพ่ทิ้ง')
 else if(live&&options.length&&selected.length&&!choice)line=t('Tap a group to add, or discard.','แตะชุดเพื่อฝาก หรือทิ้งไพ่')
 if(beforeHead())line=t('Dealing','แจกไพ่')
 el('status').textContent=end?t('Hand complete','จบตา'):line
 const single=!draw&&selected.length===1
 el('hint').hidden=el('action').hidden=!live
 el('hint').textContent=selected.length||pick>=0||choice?t('Clear','ยกเลิก'):t('Suggest','แนะนำ')
 el('action').textContent=a?labels[a.type]:single?labels.discard:draw?labels.take:labels.meld
 // On desktop the Review button is also the entry point for planning optional plays.
 const planTurn=live&&!phone.matches&&single&&!a&&moves().some(m=>
  m.type==='meld'&&!m.cards.includes(selected[0])||m.type==='add'&&m.card!==selected[0])
 if(planTurn||a?.type==='knock')el('action').textContent=t('Review','ตรวจสอบ')
 el('action').disabled=!a&&!single
 const reveal=el('reveal')
 reveal.hidden=!live||!R.view(s,0).canReveal
 reveal.textContent=t('Show','โชว์')+' 2♣ Q♠'
 reveal.onclick=()=>perform({type:'reveal'})
 el('hint').onclick=()=>{
  el('announce').hidden=true
  if(selected.length||pick>=0||choice)clear()
  else{
   const view=R.view(s,0)
   if(view.phase==='play'&&!R.opened(view)){
    const paths=choose.rankedFinishes(view)
    if(paths.length)return reviewFinish(paths,paths[0])
   }
   const suggestion=choose(view)
   if(suggestion.type==='reveal')return perform(suggestion)
   choice=suggestion
   selected=choice.cards?.filter(c=>s.hands[0].includes(c))||[choice.card].filter(Boolean)
   if(choice.type==='take')pick=choice.index
  }
  render()
 }
 el('action').onclick=()=>{
  const move=a||{type:'discard',card:selected[0]}
  if(planTurn)return reviewTurn(move)
  perform(move)
 }
 document.querySelector('.back').onclick=()=>perform({type:'draw'})
 main.querySelectorAll('#cards [data-card],#hand [data-card]').forEach(b=>b.onclick=()=>{
  const c=b.dataset.card;cue('select')
  if(b.parentNode.id==='cards')claim(c)
  else{
   choice=null;notice='';selected=selected.includes(c)?selected.filter(x=>x!==c):[...selected,c];render()
  }
  document.querySelector('[data-card="'+c+'"]')?.focus({preventScroll:true})
 })
 showPair()
 decorate();privateUI();layoutTable();enhance();phoneControls();fit();resizeBar();status()
 offerFinish()
 if(phone.matches)sizeHand()
 if(Room.active)Room.controls()
 else if(end&&!finalView&&!el('results').open)results()
 handControls()
 el('action').classList.toggle('throw',live&&!el('action').disabled&&el('action').textContent===labels.discard)
 if(phone.matches){
  const actionIcon=el('action').classList.contains('throw')?'discard':a?.type==='knock'?'trophy':draw?'cards':'meld'
  const icons={action:actionIcon,sideButton:'lock',groupHand:'group',splitAll:'split',directLink:'link',reveal:'eye',win16:'trophy',hint:'close'}
  for(const [id,glyph] of Object.entries(icons)){
   const control=el(id)
   if(!control)continue
   control.classList.add('clubDockAction')
   control.style.setProperty('--glyph','url('+clubAsset(glyph)+')')
  }
 }
 const portraitBoard=innerWidth<=600&&innerWidth<innerHeight
 const strip=main.querySelector('footer .line'),dock=main.querySelector('.moves')
 for(const control of [el('splitAll'),el('hint')]){
  if(!control)continue
  const host=portraitBoard?strip:dock
  if(control.parentNode!==host)host.append(control)
 }
 // Update sibling button widths even on WebKit when the group control is added.
 document.querySelector('.moves').classList.toggle('grouping',!!el('groupHand'))
 if(s.phase==='pair'||!reveal.hidden)queueMicrotask(offerPair)
 else if(!R.view(s,0).canReveal)pairPassed=false
}
function offerPair(){
 if(pairPassed&&state.phase!=='pair'||!human()||main.inert||!R.view(state,0).canReveal||document.querySelector('dialog[open]'))return
 ask({type:'reveal'})
}
document.addEventListener('close',()=>{
 showPair()
},true)
el('room').addEventListener('close',offerPair)
function showPair(){
 const prior=el('confirm')
 if(!prior.open&&prior.classList.contains('ackPair')){
  prior.classList.remove('ackPair','askPair')
  prior.replaceChildren()
 }
 if(!state.pendingAck&&openingReveal!==state&&state.phase!=='show')return
 if(main.inert||document.querySelector('dialog[open]'))return
 const shown=R.view(state,0).revealed
 if(!shown)return
 const {d,controls}=dialog(name(shown.seat)+t(' showed both Spetos',' โชว์สเปโตคู่'),
  mini(['Q♠','2♣'],'single')+'<p></p>')
 d.classList.add('askPair','ackPair')
 el('cancel').remove()
 d.oncancel=e=>e.preventDefault()
 if(Room.active&&!state.pendingAck){
  d.querySelector('p').textContent=t('Waiting for ','รอผู้เล่น ')+state.waitingCount
  return
 }
 const ok=button(t('Got it','รับทราบ'),()=>{
  if(Room.active)return Room.game({type:'ack'})
  d.close()
  delete state.awaitPair
  openingReveal=null
  persist();render();schedule()
 },controls,'primary')
 ok.id='ackPair'
 ok.focus()
}
function claim(c){
 const index=state.discard.indexOf(c)
 if(moves().some(x=>x.type==='take'&&x.index===index)){ask({type:'take',index});return}
 clear();notice=t('Use the chosen card and at least one held card to complete a group.','ใช้ไพ่ที่เลือกและไพ่ในมืออย่างน้อยหนึ่งใบให้ครบชุด');render()
}
function addCard(card,index){
 const a=moves().find(x=>x.type==='add'&&x.index===index&&x.card===card)
 if(a)perform(a)
 else {clear();notice=t('Open first and match the group.','ต้องเกิดก่อน และฝากไพ่ให้เข้าชุด');render()}
}

function autoMove(){return choose(R.view(state,state.seat))}
function describe(i,a){
 const g=state.groups[a.index],person=name(i)
 const verb={
 reveal:t('shows 2♣ Q♠','โชว์ 2♣ Q♠'),
 draw:t('draws from stock','จั่วจากกอง'),
 take:t('takes '+state.discard[a.index],'เก็บ '+state.discard[a.index]),
 meld:a.cards&&R.rank(a.cards[0])===R.rank(a.cards[1])?t('plays '+(a.cards.length===3?'three ':'four ')+(({K:'king',Q:'queen',A:'ace',J:'jack'})[a.cards[0].slice(0,-1)]||a.cards[0].slice(0,-1))+'s','เกิด '+a.cards[0].slice(0,-1)):t('plays a run','เกิดเรียง'),
 add:t('adds to '+name(g?.opener),'ฝากกับ '+name(g?.opener)),
 discard:t('discards','ทิ้งไพ่'),
 knock:'WIN'}
 return {i,msg:person+' '+verb[a.type],cards:a.cards||[a.card].filter(Boolean)}
}
function showTurn(){
 const big=el('turn')
 big.hidden=!botLine
 if(big.hidden)return
 const i=botLine.i
 big.innerHTML='<b>'+botLine.msg+'</b>'+(botLine.cards?.length?'<div>'+botLine.cards.join('　')+'</div>':'')
 for(let j=1;j<=3;j++)el('seat'+(j-1)).classList.toggle('active',j===i)
 el('who').classList.remove('active')
 el('status').textContent=''
}
function schedule(){
 if(Room.active||openingReveal===state)return
 clearTimeout(timer)
 if(main.inert||el('rename').open||el('opening').open||el('panel').open||el('zoom').open||state.phase==='end')return
 // Finish showing the last discard before announcing the next player.
 if(botLine&&botLine.i!==state.seat){
  timer=setTimeout(function handoff(){
   if(drag||el('confirm').open){timer=setTimeout(handoff,180);return}
   botLine=null
   notice=state.seat===0?t('Your turn · Draw or take','ตาคุณ · จั่วหรือเก็บ'):''
   render();schedule()
  },2800)
  return
 }
 if(state.seat===0)return
 timer=setTimeout(function advance(){
  if(drag||el('confirm').open){timer=setTimeout(advance,180);return}
  commitMove(autoMove())
 },state.phase==='pair'?350:2800)
}


function clearDrawGlow(card){
 if(!card?.classList.contains('fresh'))return
 card.classList.remove('fresh')
 card.setAttribute('aria-label',card.dataset.originalLabel)
 delete card.dataset.originalLabel
}

function commitMove(action){
 if(Room.active)return Room.game(action)
 const base=state,a=action.type==='turn'?action.moves.at(-1):action
 const i=state.seat
 const previews=new Map([...el('cards').querySelectorAll('[data-card]')].map(b=>[b.dataset.card,b.getBoundingClientRect()]))
 const moving=a.type==='draw'?state.stock.at(-1):a.type==='take'?state.discard[a.index]:a.card||a.cards?.[0]||state.hands[i][0]
 const start=(a.type==='draw'?document.querySelector('.back'):document.querySelector('[data-card="'+moving+'"]'))?.getBoundingClientRect()
 const verb={reveal:t(' shows 2♣ Q♠',' โชว์ 2♣ Q♠'),draw:t(' draws',' จั่วไพ่'),take:t(' takes ',' เก็บ '),discard:t(' discards ',' ทิ้ง '),meld:t(' plays ',' เกิด '),add:t(' adds ',' ฝาก '),knock:t(' · WIN',' WIN')}
 const card=a.type==='take'?state.discard[a.index]:a.card||a.cards?.join(' ')||''
 const held=selected
 if(i&&base.phase!=='pair')botLine=describe(i,a)
 state=R.apply(base,action);clear()
 for(const [type,n] of Replay.record(data,base,action,state))cue(type,n)
 if(i&&state.phase!=='end')selected=held
 for(const c of [...aside])if(!state.hands[0].includes(c))forget(c)
 if(base.phase==='pair'){
  lastSeat=-1
  if(a.type==='reveal'){
   state.awaitPair=true
   openingReveal=state
  }
 }else if(i)notice=name(i)+verb[a.type]+card
 persist();render()
 announceBills(R.scoring.bills(base),R.scoring.bills(state),name)
 if(base.phase==='pair'||a.type==='reveal'){schedule();return}
 if(!i){
  const newGroup=document.querySelector('[data-seat="0"][data-group="'+(a.type==='add'||a.type==='extend'?a.index:state.groups.length-1)+'"]')
  const target=a.type==='draw'?el('hand').lastElementChild:a.type==='discard'?el('cards').lastElementChild:newGroup?.querySelector('.card[aria-label="'+moving+'"]')
  if(a.type==='draw'){
   target.classList.add('fresh')
   target.dataset.originalLabel=target.getAttribute('aria-label')
   target.setAttribute('aria-label',t('New ','ใหม่ ')+target.dataset.originalLabel)
   setTimeout(()=>clearDrawGlow(target),3000)
  }
  if(a.type==='discard')el('cards').scrollLeft=el('cards').scrollWidth
  const flightMs=['draw','take'].includes(a.type)?motionTime('pickup'):400
  flyCard(moving,start,target,flightMs)
  if(a.type==='take')for(const c of state.hands[0])if(!a.cards.includes(c)&&previews.has(c))flyCard(c,previews.get(c),el('hand').querySelector('[data-card="'+c+'"]'),flightMs)
 }
 if(i&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const seat=el('seat'+(i-1)).getBoundingClientRect()
  const target=['add','take','meld'].includes(a.type)?document.querySelector('[data-seat="'+i+'"][data-group="'+(a.type==='add'||a.type==='extend'?a.index:state.groups.length-1)+'"]'):document.querySelector(a.type==='discard'?'#cards .card:last-child':a.type==='draw'?'.back':'#groups')||el('cards')
  const pos=target.getBoundingClientRect(),fly=document.createElement('div')
  fly.className='card ghost';fly.innerHTML=printCard(a.cards?.[0]||a.card||'back')
  const from={left:seat.x+seat.width/2-22+'px',top:seat.y+seat.height/2-31+'px'}
  const to={left:pos.x+pos.width/2-22+'px',top:pos.y+pos.height/2-31+'px'}
  fly.style.width='44px';fly.style.zIndex=2;document.querySelector('.felt').append(fly)
  fly.animate(a.type==='draw'?[to,from]:[from,to],{duration:370,easing:'ease-out'}).onfinish=()=>fly.remove()
 }
 schedule()
}
function standings(){
 if(state.phase!=='end'||(state.prices&&state.winner!==null))return ''
 const scores=R.score(state)
 return '<table><tr><th>'+t('Player','ผู้เล่น')+'</th><th>'+t('Hand','ตานี้')+'</th><th>'+t('Total','รวม')+'</th></tr>'+
 state.hands.map((_,i)=>'<tr><td>'+name(i)+'</td><td>'+(i&&state.phase!=='end'?'—':scores[i])+'</td><td>'+state.totals[i]+'</td></tr>').join('')+'</table>'
}
function begin(previous){
 if(!previous)return setupTable()
 data.state=previous
 state=Session.next(data,Session.shuffle(),tableSeats.map(name))
 beginDeal()
}
function results(review){
 botLine=null;el('turn').hidden=true
 if(state.prices)return tableResults()
 const d=el('results'),final=state.round===4
 d.innerHTML='<h2></h2>'+standings()+
 '<div class="buttons"><button id="next" class="primary">'+(final?t('New match','เกมใหม่'):t('Next hand','ตาถัดไป'))+'</button></div>'
 showResults(d,final,review)
 addTableButton(d,d.querySelector('h2'))
 d.oncancel=e=>e.preventDefault()
 el('next').onclick=()=>{
  d.close();begin(final?null:state)
 }
 d.showModal()
}
el('lang').onclick=()=>{data.locale=t('th','en');notice='';persist();render()}
el('panel').onclose=schedule
el('menu').onclick=()=>{
 if(finalView&&Room.active)return returnToSummary()
 if(Room.active)return Lobby.home()
 clearTimeout(timer)
 const d=el('panel')
 d.classList.remove('sheet')
 d.innerHTML='<h2>Dummy 2 · VERSION_HERE</h2>'+standings()+'<p>'+el('offline').textContent+'</p>'+'<p>'+t('Open with a discard and at least one card from your hand. Take all newer discards too. If you draw before opening, keep your groups private unless you can finish this turn with WIN.','เกิดชุดแรกด้วยไพ่ที่เก็บจากกองกลางและไพ่ในมือเดิมอย่างน้อยหนึ่งใบ เก็บไพ่ที่ทิ้งตามมาทั้งหมดด้วย ถ้ายังไม่เกิดแล้วจั่ว ให้เก็บชุดไว้ในมือ เว้นแต่น็อคมืดได้ในตานี้ด้วย WIN')+'</p><p>'+
 t('Play three or four equal ranks or a run of 3+ in one suit (ace high). After opening, add to any group. Keep one card to discard.','เกิดด้วยไพ่แต้มเดียวกันสามหรือสี่ใบ หรือเรียงดอกเดียวกันอย่างน้อยสามใบ A สูงสุด เมื่อเกิดแล้วฝากได้ทุกชุด เหลือไพ่ทิ้งหนึ่งใบ')+'</p><p>'+
 (state.prices?t('After the last draw and discard, only the next player can take to knock. Otherwise highest card score wins.','เมื่อจั่วหมดกองและทิ้งแล้ว คนถัดไปเก็บเพื่อน็อคได้เท่านั้น ถ้าน็อคไม่ได้ให้วัดแต้ม'):t('Played cards count for you, held cards against you. WIN +50. Highest total after four hands wins.','ลงไพ่ได้แต้ม ไพ่ในมือหักแต้ม WIN +50 แต้ม รวมสี่ตาใครแต้มสูงสุดชนะ'))+'</p><p>'+
 ['2♣','Q♠'].map(c=>spetoName(c)+c).join(' ')+' = 50 · A = 15 · 10–K = 10 · 2–9 = 5</p>'+
 (location.protocol==='file:'?'':'<a href="./index.html" download="Dummy.html">'+t('Download offline game','ดาวน์โหลดเกมออฟไลน์')+'</a>')+
 '<div class="buttons"><button id="restart">'+t('New match','เกมใหม่')+'</button><button id="close" class="primary">'+t('Resume','เล่นต่อ')+'</button></div>'
 if(state.prices){
  const back=()=>el('menu').click()
  button(t('History','ประวัติ'),()=>tableHistory(d,back),d.querySelector('.buttons')).id='history'
  button(t('Table rules','กติกาโต๊ะ'),()=>showRates(d,state.prices,back),d.querySelector('.buttons')).id='lockedRules'
  el('restart').textContent=t('New session','เริ่มชุดใหม่')
 }
 el('close').onclick=()=>d.close()
 d.querySelector('.buttons').insertAdjacentHTML('beforebegin',displaySettings()+motionSettings())
 if(phone.matches)phoneMenu(d)
 d.onclose=()=>{if(!d.open){d.replaceChildren();schedule()}}
 Room.entry(d.querySelector('.buttons'))
 button(t('Names','ชื่อผู้เล่น'),()=>{d.close();editNames()},d.querySelector('.buttons')).id='editNames'
 soundButton(d.querySelector('.buttons'))
 replayButton(d.querySelector('.buttons'))
 el('restart').onclick=()=>{
  el('restart').textContent=state.prices?t('Archive and restart?','เก็บประวัติแล้วเริ่มใหม่?'):t('Replace saved match?','แทนที่เกมที่บันทึกไว้?')
  el('restart').onclick=()=>{d.close();begin(null)}
 }
 d.showModal();cue('open')
}

let drag,suppress=false
main.addEventListener('click',e=>{if(suppress&&e.detail){e.stopImmediatePropagation();e.preventDefault()}},true)
main.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0)return
 suppress=false
 if(e.target.closest('.back'))return
 // Touch adjustment may snap a narrow exposed corner to the adjacent card.
 const hit=e.pointerType==='touch'&&document.elementFromPoint(e.clientX,e.clientY)?.closest('#hand button')
 const b=hit||e.target.closest('#hand button,#cards button,#shelf button')
 if(!b||b.disabled||(!human()&&!b.closest('#hand,#shelf')))return
 b.setPointerCapture(e.pointerId)
 const rect=b.getBoundingClientRect()
 drag={id:e.pointerId,b,c:b.dataset.card,side:b.parentNode.id==='shelf',hand:['hand','shelf'].includes(b.parentNode.id),x:e.clientX,y:e.clientY,rect}
 if(b.parentNode.id==='hand'){
  drag.group=selected.length>1&&selected.includes(drag.c)?selected:undefined
  drag.meld=drag.group||fanOf(drag.c)
  const a=drag
  if(a.meld&&!a.group)a.hold=setTimeout(()=>{
   if(drag!==a||a.ghost||!b.isConnected)return
   a.group=a.meld.slice()
   for(const node of el('hand').children)if(a.group.includes(node.dataset.card))node.classList.add('heldFan')
  },340)
 }
})
function unmark(){el('hand').classList.remove('newRow');document.querySelectorAll('.push,.shift').forEach(b=>b.classList.remove('push','shift'));main.querySelectorAll('.over,.target').forEach(b=>b.classList.remove('over','target'))}
main.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const a=drag
 if(!a.ghost){
  if(Math.hypot(e.clientX-a.x,e.clientY-a.y)<6)return
  if(a.side&&(a.pan||Math.abs(e.clientX-a.x)>Math.abs(e.clientY-a.y))){
   a.pan??={left:el('shelf').scrollLeft}
   el('shelf').scrollLeft=a.pan.left+a.x-e.clientX
   suppress=true
   return
  }
  clearTimeout(a.hold)
  suppress=true;a.ghost=a.group?fanGhost(a):a.b.cloneNode(true);cue('lift');a.ghost.classList.add('ghost')
  Object.assign(a.ghost.style,{width:a.rect.width+'px',margin:'0'})
  document.body.append(a.ghost);a.b.classList.add('source')
 }
 Object.assign(a.ghost.style,{left:a.rect.left+e.clientX-a.x+'px',top:a.rect.top+e.clientY-a.y+'px'})
 unmark();main.classList.remove('pushing')
 if(markHandDrop(a,e.clientX,e.clientY))return
 const dst=document.elementFromPoint(e.clientX,e.clientY)?.closest('#hand .card,#hand,.pack,#groups,#cards,#private')
 if(a.meld&&a.y-e.clientY>42&&!dst?.closest('#private,.pack,#cards')){
  if(e.clientY<el('hand').getBoundingClientRect().top)main.classList.add('pushing')
  return
 }
 if(dst&&dst!==a.b)dst.classList.add(dst.matches('.card')?'target':'over')
})
function cancelDrag(){
 if(drag)drop({pointerId:drag.id,type:'pointercancel'})
}
window.addEventListener('blur',cancelDrag)
window.addEventListener('resize',cancelDrag)
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelDrag()})
function drop(e){
 if(!drag||drag.id!==e.pointerId)return
 const a=drag;drag=null
 clearTimeout(a.hold)
 if(e.type!=='pointerup'||a.hold&&a.group)suppress=true
 for(const b of el('hand').children)b.classList.remove('heldFan')
 if(!a.ghost){
  if(!suppress&&e.pointerType==='touch'&&a.b.parentNode?.id==='hand'){
   suppress=true
   a.b.click()
  }
  return
 }
 a.ghost.remove();a.b.classList.remove('source');unmark();main.classList.remove('pushing')
 if(e.type!=='pointerup'||!a.b.isConnected)return
 // Touch drags may start vertically before becoming a horizontal swipe.
 if(a.side&&Math.abs(a.x-e.clientX)>Math.abs(a.y-e.clientY)){
  el('shelf').scrollLeft+=a.x-e.clientX
  return
 }
 if(a.hand&&a.y-e.clientY>32&&human()&&state.phase==='play'){
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('#mine,#publicArea,.pack,#groups')
  if(target){
   const group=target.closest('.pack')?.dataset.group
   const held=selected.includes(a.c)&&selected.length>1?selected:a.meld
   const cards=a.group||(group===undefined&&held)||[a.c]
   const options=a.side?waitingPlays(a.c):moves().filter(m=>
    m.type==='meld'&&same(m.cards,cards)||m.type==='add'&&cards.length===1&&m.card===a.c)
   const valid=options.filter(m=>group===undefined||m.type==='meld'||m.index===+group)
   if(valid.length===1)return perform(valid[0])
   if(a.group&&group!==undefined){
    const extend={type:'extend',index:+group,cards}
    try{R.apply(state,extend);return perform(extend)}catch(e){if(e.message!=='Illegal move')throw e}
   }
   if(a.side)return sideMenu(a.c)
   if(!valid.length){notice=t('Select a matching group.','เลือกไพ่ให้เข้าชุด');render();return}
   const {list}=dialog(t('Choose a group','เลือกชุดไพ่'),mini(cards))
   for(const move of valid)button(name(state.groups[move.index].opener)+' · '+state.groups[move.index].cards.join(' '),()=>perform(move),list)
   return
  }
 }
 if(a.side&&a.y-e.clientY>32&&human()&&state.phase==='play'){
  const choices=waitingPlays(a.c)
  if(choices.length===1)return perform(choices[0])
  return sideMenu(a.c)
 }
 const slot=handDrop(a,e.clientX,e.clientY)
 if(slot)return placeHand(a.group||[a.c],slot)
 const dst=document.elementFromPoint(e.clientX,e.clientY)
 if(!dst)return
 const hand=dst.closest('#hand'),pack=dst.closest('.pack')
 if(a.hand&&dst.closest('#private,#privateTitle')){
  if(!a.side)setAside(a.group||(selected.includes(a.c)?selected:[a.c]))
 }else if(a.side&&hand){pull(a.c)}
 else if(a.meld&&!pack&&!dst.closest('#cards')&&a.y-e.clientY>42&&e.clientY<el('hand').getBoundingClientRect().top){
  const meld=human()&&fanMove(a.meld)
  if(meld)perform(meld)
  else {notice=t('Select a legal set after drawing. Keep a discard.','หลังจั่ว เลือกชุดที่เกิดได้และเหลือไพ่ทิ้ง');render()}
 }else if(!a.hand&&hand){
  claim(a.c)
 }else if(a.hand&&!a.group&&human()&&state.phase==='play'){
  if(dst.closest('#cards'))perform(state.hands[0].length===1?{type:'knock'}:{type:'discard',card:a.c})
  else if(pack)addCard(a.c,+pack.dataset.group)
  else if(dst.closest('#groups')){
   const list=moves().filter(x=>x.type==='meld'&&x.cards.includes(a.c))
   const meld=list.find(x=>same(x.cards,selected))
   if(meld)perform(meld)
   else if(pack)addCard(a.c,+pack.dataset.group)
   else if(list.length===1)perform(list[0])
   else {clear();notice=t('Select a complete group first.','เลือกไพ่ให้ครบชุดก่อน');render()}
  }
 }
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])main.addEventListener(ev,drop)
let sound=data.sound!==false,ctx,voices=soundChoices(data.voices)
function unlock(){
 if(!sound)return
 try{
  if(ctx?.state==='closed')ctx=null
  ctx??=new (window.AudioContext||window.webkitAudioContext)()
  if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
 }catch{}
}
// Returning from the background may need a fresh gesture before audio can run.
function speakerIcon(b,off=!sound){
 if(!b)return
 b.classList.add('spk')
 const label=off?t('Enable sound','เปิดเสียง'):t('Mute all','ปิดเสียงทั้งหมด')
 b.setAttribute('aria-label',b.id==='phoneSound'||b.id==='sound'?
  (off?t('Muted','ปิดเสียง'):t('Sound on','เปิดเสียง')):label)
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3z '+(off?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8 M19 5q7 7 0 14')+'"/></svg>'
}
function speaker(host,id){
 const b=button('',()=>el('sound').click(),host)
 b.id=id
 speakerIcon(b)
}
let recoveryTimer
function dismissRecovery(){
 clearTimeout(recoveryTimer)
 el('returnSound')?.remove()
}
function resumeSound(){
 dismissRecovery()
 if(document.hidden||!sound)return
 if(ctx&&ctx.state!=='closed')unlock()
 if(!el('clubHome').hidden)return
 if(ctx?.state==='running'||el('opening').open||state.phase==='end')return
 const host=document.querySelector('dialog[open]')||document.body
 if(host!==document.body&&host.querySelector('.spk'))return
 const b=button('',()=>{
  unlock()
  const check=()=>{
   if(!b.isConnected||ctx?.state!=='running')return
   cue('open')
   dismissRecovery()
  }
  if(ctx?.state==='running')check()
  else ctx?.addEventListener('statechange',check,{once:true})
 },host)
 b.id='returnSound'
 speakerIcon(b,true)
 recoveryTimer=setTimeout(dismissRecovery,4000)
}
document.addEventListener('visibilitychange',resumeSound)
window.addEventListener('pageshow',resumeSound)
document.addEventListener('pointerup',unlock,{capture:true})
document.addEventListener('pointerdown',unlock,{capture:true})
document.addEventListener('keydown',unlock,{capture:true})
function cue(type,count){
 if(!sound||ctx?.state!=='running')return
 try{playSound(type,count)}catch{} // Audio support is optional.
}
function flyCard(c,from,to,flightMs){
 if(!from||!to||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const end=to.getBoundingClientRect()
 const fly=document.createElement('div')
 fly.className='card travel';fly.innerHTML=printCard(c)
 Object.assign(fly.style,{position:'fixed',zIndex:12,pointerEvents:'none',left:'0',top:'0',width:end.width+'px',transformOrigin:'top left'})
 document.body.append(fly)
 const pos=(x,y,k,r)=>'translate('+x+'px,'+y+'px) rotate('+r+'deg) scale('+k+')'
 const k=from.width/end.width
 const anim=fly.animate([{transform:pos(from.left,from.top,k,-3)},{transform:pos((from.left+end.left)/2,(from.top+end.top)/2-32,(1+k)*.56,4)},{transform:pos(end.left,end.top,1,0)}],{duration:flightMs,easing:'cubic-bezier(.22,.65,.3,1)'})
 anim.onfinish=()=>fly.remove()
}
function zoom(i){
 const g=state.groups[i],d=el('zoom'),totals=R.played({...state,groups:[g]})
 clearTimeout(timer);cue('zoom')
 d.innerHTML='<h2>'+name(g.opener)+' · '+(R.rank(g.cards[0])===R.rank(g.cards[1])?t('Set','ชุด'):t('Run','เรียง'))+'</h2><div class="row">'+g.cards.map(c=>face(c,false)).join('')+'</div><p>'+totals.map((x,j)=>x?name(j)+' +'+x:'').filter(Boolean).join(' · ')+'</p><div class="buttons"></div>'
 const actions=moves().filter(x=>x.type==='add'&&x.index===i)
 for(const a of actions){
  const b=document.createElement('button');b.textContent=t('Add ','ฝาก ')+a.card;b.className='primary'
  b.onclick=()=>{d.close();perform(a)}
  d.querySelector('.buttons').append(b)
 }
 const close=document.createElement('button');close.textContent=t('Close','ปิด');close.onclick=()=>d.close();d.querySelector('.buttons').append(close)
 d.onclose=schedule;d.showModal()
}
function linkMoves(){
 return R.privateLinks(state,aside,link).choices
}
function resizeBar(){
 const shelf=el('shelf')
 shelf.classList.toggle('overflowing',shelf.scrollWidth>shelf.clientWidth)
 const hand=el('hand'),bar=el('scroll')
 bar.max=Math.max(0,hand.scrollWidth-hand.clientWidth);bar.hidden=Number(bar.max)<1
 bar.value=hand.scrollLeft
}
function seatGroups(){
 const links=moves().filter(a=>a.type==='add'&&selected.length===1&&selected[0]===a.card)
 state.groups.forEach((g,index)=>{
  const owner=publicOwner(g)
  const run=R.rank(g.cards[0])!==R.rank(g.cards[1])
  const kind=run?t('Run','เรียง'):g.cards.length===3?t('Triple','ตอง'):t('Four of a kind','สี่ใบ')
  const totals=new Set([owner,...g.owners])
  for(const seat of totals){
   const cards=g.cards.filter((_,i)=>g.owners[i]===seat)
   const rack=el(seat?'rack'+seat:'mine')
   const b=document.createElement('button')
   const valid=links.some(a=>a.index===index)
   b.className='pack'+(valid?' ready':'')+(seat!==owner?' linked':'')
   b.dataset.group=index
   b.dataset.seat=seat
   const label=seat===owner?'+'+R.sum(cards):'↗ '+name(owner)+' · +'+R.sum(cards)
   b.setAttribute('aria-label',name(seat)+' '+cards.map(headLabel).join(' ')+' '+label+' · '+kind+' '+g.cards.join(' '))
   b.innerHTML='<span class="strip">'+cards.map(c=>face(c,false)).join('')+'</span><small>'+label+'</small>'
   b.onclick=()=>valid?addCard(selected[0],index):zoom(index)
   if(phone.matches&&seat){
    b.innerHTML=cards.map(indexMark).join('')
    if(!valid)b.onclick=()=>inspectSeat(seat)
   }
   if(phone.matches&&!seat&&!valid)b.onclick=()=>inspectSeat(0)
   rack.append(b)
  }
 })
}
function decorate(){
 for(const id of ['sound','phoneSound','summarySound','master'])speakerIcon(el(id))
 el('mine').replaceChildren()
 const places=state.hands.length===3?['side east','side west']:['side east','north','side west']
 for(const [j,place] of places.entries()){
  const i=R.offset(state,0,j+1)-1
  const seat=el('seat'+i)
  if(!seat)continue
  const station=document.createElement('div'),rack=document.createElement('div')
  station.className='station '+place;rack.className='rack';rack.id='rack'+(i+1)
  seat.querySelector('small').textContent=seat.querySelector('small').textContent.replace(/^1 cards$/,'1 card')
  station.append(seat,rack);el('seats').append(station)
 }
 seatGroups()
 const links=linkMoves()
 for(const b of el('hand').querySelectorAll('[data-card]')){
  if(!links.some(x=>x.card===b.dataset.card))continue
  b.setAttribute('aria-label',headLabel(b.dataset.card)+t(' fits a group',' ฝากได้'))
  b.insertAdjacentHTML('beforeend','<span class="tag">↗</span>')
 }
 if(human()&&!state.lastChance&&selected.length===1&&state.phase==='pick')el('status').textContent=t('Draw or take before adding a card.','จั่วหรือเก็บก่อนฝาก')
 if(choice?.type==='take'){
  const keep=state.discard.slice(pick+1).filter(c=>!choice.cards.includes(c))
  el('status').textContent=t('Expose ','เกิด ')+choice.cards.join(' ')+(keep.length?t(' · Keep ',' · เก็บ ')+keep.join(' '):'')
 }
 resizeBar()
}
el('scroll').oninput=e=>el('hand').scrollLeft=+e.target.value
el('hand').onscroll=()=>el('scroll').value=el('hand').scrollLeft
el('sound').onclick=()=>{
 dismissRecovery()
 sound=!sound
 if(!sound&&ctx){try{ctx.close().catch(()=>{})}catch{}ctx=null}
 persist();unlock();cue('open');render()
}
window.addEventListener('resize',resizeBar)

let aside=data.side?.aside||[],bundles=data.side?.bundles||[],link=data.side?.link||{},botLine=null
let pairPassed=data.side?.pairPassed===true
let fans=[]
function forget(c){
 aside=aside.filter(x=>x!==c);delete link[c]
 for(const bundle of bundles.filter(b=>b.includes(c))){
  const rest=bundle.filter(x=>x!==c&&aside.includes(x))
  bundles=bundles.filter(b=>b!==bundle)
  if(R.groups(rest).some(g=>same(g,rest)))bundles.push(rest)
  else for(const x of rest){aside=aside.filter(y=>y!==x);delete link[x]}
 }
}
function setAside(...groups){
 for(const cards of groups){
  const group=R.groups(cards).find(g=>same(g,cards))
  for(const c of cards){
   if(!aside.includes(c))aside.push(c)
  }
  if(group)bundles.push(group)
 }
 cue('keep');clear();persist();render()
}
function pull(c){
 forget(c);cue('insert');clear();persist();render()
}
function mini(cs,cls='mini'){return '<div class="strip '+cls+'">'+cs.map(c=>face(c,false)).join('')+'</div>'}
function button(text,fn,scope,cls=''){
 const b=document.createElement('button');b.textContent=text;b.className=cls;b.onclick=fn;scope.append(b);return b
}
function positionDiscard(){
 const d=el('confirm')
 if(!d.open||!d.classList.contains('discardOnly'))return
 const bottom=el('cards').getBoundingClientRect().bottom
 d.style.setProperty('--pile-bottom',Math.ceil(bottom)+'px')
}
window.addEventListener('resize',positionDiscard)
new ResizeObserver(positionDiscard).observe(el('cards'))
function blockDiscardInputs(blocked){
 for(const node of main.querySelectorAll('footer,header button:not(#expandPile),#seats,#choices,#groups'))node.inert=blocked
}
function closeDiscard(){
 const d=el('confirm')
 if(!d.classList.contains('discardOnly'))return
 // Restore input before the browser returns focus. The close event arrives a frame later.
 blockDiscardInputs(false)
 d.classList.remove('discardOnly')
 d.close()
}
function confirmDiscard(action){
 const d=el('confirm'),base=state
 if(d.open)d.close()
 d.oncancel=null
 d.className='discardOnly'
 d.innerHTML='<span hidden id="prompt">'+t('Discard ','ทิ้ง ')+action.card+'?</span>'
 const cancel=button(t('Keep','ไม่ทิ้ง'),closeDiscard,d)
 cancel.id='cancel'
 cancel.insertAdjacentHTML('afterend',face(action.card,false))
 const ok=button(t('Discard','ทิ้งไพ่'),()=>{
  if(!d.open||!ok.isConnected||ok.disabled)return
  ok.disabled=true
  closeDiscard()
  if(state===base&&human()&&moves().some(m=>m.type==='discard'&&m.card===action.card))commitMove(action)
 },d,'primary')
 ok.id='ok'
 if(phone.matches){
  const inspect=button('',expandPile,d)
  inspect.id='discardReviewPile';inspect.setAttribute('aria-label',t('Inspect discards','ดูไพ่ทิ้ง'))
  inspect.innerHTML=icon('zoom')
 }
 // Preserve pile inspection while the pending discard is open.
 if(phone.matches)d.showModal();else d.show()
 cancel.focus({preventScroll:true})
 blockDiscardInputs(true)
 positionDiscard()
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&el('confirm').matches('.discardOnly[open]')&&!el('zoom').open){
  e.preventDefault()
  closeDiscard()
 }
})
function dialog(title,body){
 const d=el('confirm')
 d.classList.remove('winSmoke','handLinkTargets','review','askPair','ackPair','pickupReview','publish')
 d.oncancel=null
 d.innerHTML='<h2 id="prompt">'+title+'</h2>'+body+'<div class="targetList"></div><div class="buttons"></div>'
 const controls=d.querySelector('.buttons'),list=d.querySelector('.targetList')
 const cancel=button(t('Cancel','ยกเลิก'),()=>d.close(),controls)
 cancel.id='cancel'
 if(!d.open)d.showModal()
 cancel.focus({preventScroll:true})
 return {d,list,controls}
}
function waitingPlays(c,includeSingle=false){
 if(!human()||state.phase!=='play')return []
 const legal=moves(),bundle=bundles.find(g=>g.includes(c))
 const choices=legal.filter(m=>m.type==='meld'&&m.cards.includes(c)&&
  (bundle?same(bundle,m.cards):m.cards.every(x=>aside.includes(x))))
 const links=R.privateLinks(state,aside,link).link
 const cards=Object.keys(links).filter(x=>links[x]===links[c])
 if(cards.length>1&&cards.length<state.hands[0].length){
  const chain={type:'extend',index:links[c],cards}
  try{R.apply(state,chain);choices.push(chain)}catch(e){if(e.message!=='Illegal move')throw e}
 }
 for(const m of legal)if(m.type==='add'&&m.card===c&&
  (includeSingle||!choices.some(x=>x.type==='extend'&&x.index===m.index)))choices.push(m)
 return choices
}
function sideMenu(c){
 if(state.phase==='end')return
 const links=linkMoves().filter(x=>x.card===c)
 const {d,list,controls}=dialog(t('Private card','ไพ่ส่วนตัว'),mini([c],'single')+'<p>'+t('Still in your hand · −','ยังอยู่ในมือ · −')+R.points(c)+'</p>')
 const legal=human()?moves():[]
 for(const x of links){
  const g=state.groups[x.index],active=link[c]===x.index
  const b=button((active?t('Linked · ','เชื่อม · '):t('Relink · ','เปลี่ยนชุด · '))+name(g.opener)+' '+g.cards.join(' '),()=>{
   link[c]=x.index;cue('keep');persist();render();sideMenu(c)
  },list)
  b.dataset.link=x.index;b.setAttribute('aria-pressed',active)
 }
 if(link[c]!==undefined){
  const g=state.groups[link[c]],chain=aside.filter(v=>link[v]===link[c])
  list.insertAdjacentHTML('beforebegin',chainView(g,chain))
  if(phone.matches)button(t('Unlink & return','ยกเลิกฝากและคืนไพ่'),()=>{d.close();pull(c)},list).id='unlink16'
 }
 for(const move of waitingPlays(c,true)){
  const meld=move.type==='meld'
  const label=meld?t('Meld','เกิด'):t('Add ','ฝาก ')+(move.cards||[move.card]).join(' ')
  const target=meld?move.cards:state.groups[move.index].cards
  const b=button(label+' · '+target.join(' '),()=>perform(move),list,'primary')
  if(move.type==='add'&&!el('place'))b.id='place'
 }
 if(!el('unlink16'))button(t('Return','กลับเข้ามือ'),()=>{d.close();pull(c)},controls).id='pull'
 const away=legal.find(a=>a.type==='discard'&&a.card===c||a.type==='knock')
 if(away)button(away.type==='knock'?'WIN':t('Discard','ทิ้ง'),()=>perform(away),controls).id='away'
}
function chips(cards,hidden=[],live=[]){
 return '<div class="chainCards">'+cards.map(c=>'<span class="'+(hidden.includes(c)?'hiddenCard ':live.includes(c)?'live ':'')+('♥♦'.includes(c.at(-1))?'red':'')+'">'+c+'</span>').join('')+'</div>'
}
function chainView(g,privateCards){
 return chips([...g.cards,...privateCards].sort((a,b)=>R.rank(a)-R.rank(b)),privateCards)
}
function offerFinish(){
 el('win16')?.remove()
 if(!human()||state.phase!=='play')return
 const paths=finishPlans(R.view(state,0))
 if(!paths.length)return
 if(state.hands[0].length===1){
  el('action').textContent='WIN'
  el('action').onclick=()=>reviewFinish(paths,paths[0])
  return
 }
 const win=button('WIN',()=>reviewFinish(paths,paths[0]),document.querySelector('.moves'),'primary')
 win.id='win16'
}
function reviewFinish(paths,path,pickup){
 if(pickup||!R.opened(R.view(state,0))){
  const steps=pickup?[pickup,...path.steps]:path.steps
  return reviewTurn({type:'knock',card:path.card},steps,paths,true)
 }
 const plan=path.steps.map(a=>a.type==='add'?{...a,target:a.index}:a)
 reviewTurn({type:'discard',card:path.card},plan,paths)
}
function reviewTurn(action,plan=[],paths=null,complete=false){
 const base=state
 const discard=action.card||state.hands[0][0]
 let projected=state
 // Indexes shift when a proposed group is hidden. Identify it by its original meld.
 const targets=state.groups.map((_,i)=>i),accepted=[]
 if(complete)accepted.push(...plan)
 else for(const move of plan){
  const legal=R.legal(R.view(projected,0)).find(m=>move.type==='add'
   ? m.type==='add'&&m.card===move.card&&targets[m.index]===move.target
   : m.type==='meld'&&same(m.cards,move.cards))
  if(!legal)continue
  projected=R.apply(projected,legal)
  if(legal.type==='meld')targets.push(legal.cards.join(' '))
  accepted.push(legal.type==='add'?{...legal,target:move.target}:legal)
 }
 const legal=complete?[]:R.legal(R.view(projected,0))
 const final=complete?{type:'knock'}:legal.find(m=>m.type==='knock'||m.type==='discard'&&m.card===discard)
 const batch={type:'turn',moves:[...accepted.map(({target,...move})=>move),final]}
 const after=R.applyTurn(base,batch.moves),knock=final.type==='knock'
 if(complete)projected=after
 const scroll=el('confirm').querySelector('.reviewList')?.scrollTop||0
 const {d,list,controls}=dialog(t('Review turn','ตรวจสอบก่อนจบตา'),'<div class="summary">'+face(discard,false)+'<div><b>'+(knock?t('WIN · face down','WIN · คว่ำไพ่'):t('Discard ','ทิ้ง ')+discard)+'</b><small>'+t('Still hidden · ','ไพ่ที่ยังซ่อน · ')+after.hands[0].length+'</small>'+chips(after.hands[0],after.hands[0])+'</div></div>')
 d.classList.add('review')
 if(knock&&phone.matches){
  d.classList.add('winSmoke')
  el('prompt').textContent=after.wasDark?t('Dark WIN','น็อคมืด WIN'):'WIN'
  const summary=d.querySelector('.summary>div')
  summary.innerHTML='<b>'+t('Closing ','ไพ่คว่ำ ')+receiptCard(discard)+'</b>'
  const source=after.winningPickup
  if(source?.card)summary.insertAdjacentHTML('beforeend','<small>'+name(source.i)+t(' · Fool ',' · ทิ้งโง่ ')+receiptCard(source.card)+'</small>')
 }

 list.className='reviewList'
 el('cancel').textContent=t('Back','กลับ')
 if(paths&&paths.length>1){
  const options=document.createElement('div')
  options.className='finishChoices'
  options.textContent=t('Face down','ไพ่คว่ำ')
  for(const path of paths){
   const b=button(path.card,()=>reviewFinish(paths,path,accepted.find(m=>m.type==='take')),options,'finishChoice')
   b.setAttribute('aria-pressed',path.card===discard)
  }
  list.append(options)
 }
 function row(title,cards,on,fn,marked=cards){
  const wrap=document.createElement('div')
  wrap.className='option'+(on?' on':'')
  const label=document.createElement('b'),strip=document.createElement('div')
  label.textContent=title
  strip.className='rowCards'
  strip.innerHTML=knock&&phone.matches?cards.map(c=>face(c,false)).join(''):receiptCards(cards)
  Array.from(strip.children).forEach((tile,i)=>tile.classList.toggle('supportCard',!marked.includes(cards[i])))
  wrap.append(label,strip)
  if(fn){
   const toggle=button(on?t('Hide','ซ่อน'):t('Show','เปิด'),fn,wrap,on?'':'primary')
   toggle.setAttribute('aria-label',[toggle.textContent,title,...marked].join(' '))
  }
  list.append(wrap)
 }
 const heading=m=>m.type==='take'?t('Take','เก็บ'):m.type==='add'?t('Link to ','ฝาก ')+name(publicOwner(projected.groups[m.index])):R.rank(m.cards[0])===R.rank(m.cards[1])?t('Set','ชุด'):t('Run','เรียง')
 for(const [i,m] of accepted.entries()){
  row(heading(m),m.cards||[m.card],true,complete?null:()=>reviewTurn(action,accepted.filter((_,j)=>j!==i)))
 }
 for(const m of legal){
  if(!['add','meld'].includes(m.type)||(m.cards||[m.card]).includes(discard))continue
  const g=projected.groups[m.index]
  const cards=m.cards||[...g.cards,m.card].sort((a,b)=>R.rank(a)-R.rank(b))
  const planned=m.type==='add'?{...m,target:targets[m.index]}:m
  row(heading(m),cards,false,()=>reviewTurn(action,[...accepted,planned]),m.cards||[m.card])
 }
 if(!list.children.length)list.textContent=t('No optional plays','ไม่มีชุดให้เลือกเพิ่ม')
 list.scrollTop=scroll
 const ok=button(knock?t('Confirm WIN','ยืนยัน WIN'):t('End turn','จบตา'),()=>{
  if(!d.open||!ok.isConnected||state!==base||!human())return
  ok.disabled=true
  d.close()
  // Replay against the unchanged turn, then publish once.
  commitMove(batch)
 },controls,'primary')
 ok.id='ok'
}
// Limit the stack to the visible suit indices. Keep the entire play in the accessible name.
function cardStack(cards,focus,role=''){
 const overlap=cards.length>4?' long':''
 return '<div class="stackPreview '+role+overlap+'">'+cards.map(c=>
  '<span class="'+(c===focus?'keyFace':'supportFace')+'">'+face(c,false)+'</span>').join('')+'</div>'
}
{
 const timers=new WeakMap()
 const scrollArea='.targetList,.pickup,.outcome .stackPreview'
 function hint(area){
  if(!area || (area.scrollWidth<=area.clientWidth && area.scrollHeight<=area.clientHeight))return
  clearTimeout(timers.get(area))
  area.classList.add('scrollHint')
  timers.set(area,setTimeout(()=>area.classList.remove('scrollHint'),650))
 }
 const dlg=el('confirm')
 let drag=null,blockClick=false
 dlg.addEventListener('pointerdown',e=>{
  blockClick=false
  if(e.pointerType!=='mouse'||e.button!==0)return
  const area=e.target.closest(scrollArea)
  if(!dlg.classList.contains('pickupReview'))return
  if(area)drag={area,id:e.pointerId,x:e.clientX,y:e.clientY,left:area.scrollLeft,top:area.scrollTop,moved:false}
 })
 dlg.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return
  if(!e.buttons){drag=null;return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  const vertical=drag.area.matches('.targetList')
  if(!drag.moved && Math.abs(vertical?dy:dx)<5)return
  if(!drag.moved)drag.area.setPointerCapture(e.pointerId)
  drag.moved=true
  if(vertical)drag.area.scrollTop=drag.top-dy
  else drag.area.scrollLeft=drag.left-dx
 })
 for(const end of ['pointerup','pointercancel'])dlg.addEventListener(end,e=>{
  if(drag&&e.pointerId===drag.id){blockClick=drag.moved;drag=null}
 })
 dlg.addEventListener('click',e=>{
  if(blockClick&&e.detail){blockClick=false;e.preventDefault();e.stopImmediatePropagation()}
 },true)
 for(const type of ['wheel','touchmove','scroll','keydown']){
  dlg.addEventListener(type,e=>{
   if(type==='keydown' && !['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','PageDown','PageUp','End','Home',' '].includes(e.key))return
   if(dlg.classList.contains('pickupReview'))hint(e.target.closest(scrollArea))
  },{capture:true,passive:true})
 }
}
function ask(a){
 let title='',body='',label='',options=null
 if(a.type==='reveal'){
  const base=state,v=R.view(state,0)
  if(!human()||!v.canReveal)return
  const rate=v.prices.reveal
  const {d,controls}=dialog(t('Show both Spetos?','โชว์สเปโตคู่ไหม?'),mini(['Q♠','2♣'],'single')+
   '')
  d.classList.add('askPair')
  function decide(show){
   if(!d.open||!yes.isConnected||state!==base||!human()||!R.view(state,0).canReveal)return
   d.close()
   if(show)commitMove(a)
   else if(state.phase==='pair')commitMove({type:'pass'})
   else{pairPassed=true;persist()}
  }
  el('cancel').textContent=t('Keep private','ไม่โชว์')
  el('cancel').onclick=()=>decide(false)
  d.oncancel=e=>{e.preventDefault();decide(false)}
  const yes=button(t('Show +','โชว์ +')+rate*(state.hands.length-1),()=>decide(true),controls,'primary')
  yes.id='ok'
  return
 }else if(a.type==='take'){
  title=state.lastChance?t('Last chance to knock','เก็บเพื่อน็อคเท่านั้น'):t('Take these cards?','เก็บไพ่ จากกองกลาง?')
  body=cardStack(state.discard.slice(a.index),state.discard[a.index],'pickup')+'<p>'+t('Group to expose','ชุดที่จะเกิด')+'</p>'
  options=moves().filter(x=>x.type==='take'&&x.index===a.index)
  label=t('Take','เก็บ')
 }else if(a.type==='discard'){
  return confirmDiscard(a)
 }else if(a.type==='knock'){
  return reviewTurn(a)
 }else{
  const add=a.type==='add'||a.type==='extend',g=state.groups[a.index]
  title=add?t('Add to '+name(g.opener)+'’s group?','ฝากกับ '+name(g.opener)+'?'):t('Expose this group?','เกิดชุดนี้ไหม?')
  if(add&&g.opener===0)title=t('Add to your group?','ฝากกับชุดของคุณ?')
  const play=a.cards||[a.card]
  const result=add?R.apply(state,a).groups[a.index].cards:play
  body=mini(play,'single')+(add?'<div class="outcome">'+mini(result)+'</div>':'')+'<p>'+t('Exposed cards cannot return to your hand.','ไพ่ที่เกิดหรือฝากแล้วนำกลับเข้ามือไม่ได้')+'</p>'
  label=add?t('Add','ฝาก'):t('Meld','เกิด')
 }
 const {d,list,controls}=dialog(title,body)
 if(options)d.classList.add('pickupReview')
 if(['add','extend','meld'].includes(a.type))d.classList.add('publish')
 const original=state
 let pending=a
 const ok=button(label,()=>{
  if(!pending||!d.open||!ok.isConnected||state!==original||!human())return
  const action=pending;pending=null;d.close()
  if(action.type==='extend'){
   try{R.apply(state,action)}catch(e){if(e.message==='Illegal move')return;throw e}
   commitMove(action)
  }else if(moves().some(x=>JSON.stringify(x)===JSON.stringify(action)))commitMove(action)
 },controls,'primary')
 ok.id='ok'
 if(phone.matches&&['meld','add'].includes(a.type)){
  button(t('Review turn','ตรวจสอบก่อนจบตา'),()=>{
   const projected=R.apply(state,a)
   const {list:choices}=dialog(t('Choose a discard','เลือกไพ่ทิ้ง'),'')
   const move=a.type==='add'?{...a,target:a.index}:a
   for(const card of projected.hands[0]){
    button(card,()=>reviewTurn({type:'discard',card},[move]),choices)
   }
  },list).id='stage16'
 }
 if(options){
  if(state.lastChance)ok.hidden=true
  if(options.length>1&&!a.cards)pending=null
  else pending=options.find(x=>a.cards&&same(a.cards,x.cards))||options[0]
  ok.disabled=!pending
  const preview=document.createElement('div')
  const showGroup=cards=>{
   el('pickupWin')?.remove()
   const pickup=options.find(m=>same(m.cards,cards))
   const paths=finishPlans(R.view(R.apply(state,pickup),0))
   if(paths.length)button('WIN',()=>reviewFinish(paths,paths[0],pickup),controls).id='pickupWin'
   const left=state.discard.slice(a.index+1).filter(c=>!cards.includes(c))
   return cardStack(cards,state.discard[a.index])+(left.length?'<p>'+t('Into your hand · ','เก็บเข้ามือ · ')+receiptCards(left)+'</p>':'')
  }
  if(options.length>1)for(const x of options){
   const b=button('',()=>{
    pending=x;ok.disabled=false
    for(const btn of list.querySelectorAll('button'))btn.setAttribute('aria-pressed',btn===b)
    preview.innerHTML=showGroup(x.cards)
   },list)
   b.setAttribute('aria-label',x.cards.join(' '))
   b.textContent=t('Set ','ชุด ')+(options.indexOf(x)+1)
   b.style.setProperty('--count',x.cards.length)
   b.setAttribute('aria-pressed',pending===x)
  }
  preview.className='outcome'
  preview.setAttribute('aria-live','polite')
  list.after(preview)
  if(pending)preview.innerHTML=showGroup(pending.cards)
 }
}
function perform(a){
 if(!human())return
 if(a.type==='draw'){
  if(moves().some(x=>x.type==='draw'))commitMove(a)
  return
 }
 cue('open');ask(a)
}
function handLinkButton(cards){
 const legal=moves().filter(move=>move.type==='add'&&cards.includes(move.card))
 const choices=cards.length===1?legal:[]
 if(cards.length>1){
  for(const index of new Set(legal.map(move=>move.index))){
   const group=state.groups[index]
   const ordered=Object.keys(R.privateLinks({hands:[cards],groups:[group]},cards).link)
   if(ordered.length!==cards.length)continue
   const move={type:'extend',index,cards:ordered}
   try{R.apply(state,move);choices.push(move)}catch(e){if(e.message!=='Illegal move')throw e}
  }
 }
 if(!choices.length)return
 const base=state
 const b=button(t('Link','ฝาก'),()=>{
  if(state!==base||!human())return
  if(choices.length===1)return perform(choices[0])
  const {d,list}=dialog(t('Link to which set?','ฝากกับชุดไหน?'),cardStack(cards,cards[0],'pickup'))
  d.classList.add('pickupReview','handLinkTargets')
  for(const move of choices){
   const group=state.groups[move.index],result=R.apply(state,move).groups[move.index].cards
   const target=button('',()=>{if(state===base)perform(move)},list)
   const owner=document.createElement('small')
   owner.textContent=name(group.opener);target.append(owner)
   target.insertAdjacentHTML('beforeend',cardStack(result,cards[0]))
   target.setAttribute('aria-label',name(group.opener)+' '+result.join(' '))
   target.style.setProperty('--count',result.length)
   Array.from(target.lastChild.children).forEach((card,i)=>{
    const offset=2*i/(result.length-1)-1
    card.style.setProperty('--angle',offset*13+'deg');card.style.setProperty('--rise',offset*offset*5+'px')
   })
  }
 },el('sideButton').parentNode)
 b.id='directLink'
}
function privateUI(){
 el('directLink')?.remove()
 el('openEmpty').textContent=t('No groups','ยังไม่มีชุด')
 el('openEmpty').hidden=!!el('mine').children.length
 el('sideButton').hidden=true;el('shelf').replaceChildren()

 for(const c of [...aside])if(!state.hands[0].includes(c))forget(c)
 let lastGroup
 for(const c of aside){
  const b=el('hand').querySelector('[aria-label="'+c+'"], [data-card="'+c+'"]')
  if(!b)continue
  b.querySelector('.tag')?.remove()
  const g=link[c]===undefined?null:state.groups[link[c]]
  const bundle=bundles.find(x=>x.includes(c))
  const group=g||bundle
  b.classList.toggle('waitingStart',group!==lastGroup)
  lastGroup=group
  const label=g?name(g.opener):bundle?t('Group','ชุด'):t('Held','เก็บ')
  b.insertAdjacentHTML('beforeend','<span>'+label+'</span>')
  b.onclick=()=>sideMenu(c);el('shelf').append(b)
 }
 el('empty').textContent=aside.length?'':t('Drop cards here','วางไพ่ที่นี่')
 el('empty').hidden=!!aside.length||state.phase==='end'
 const items=selected.filter(c=>state.hands[0].includes(c)&&!aside.includes(c))
 if(state.phase!=='end'&&items.length&&pick===-1&&items.length===selected.length){
  el('sideButton').hidden=false
  el('sideButton').textContent=t('Set aside','แยกไพ่')
  el('sideButton').onclick=()=>setAside(items)
  if(human()&&state.phase==='play')handLinkButton(items)
 }
 if(state.phase!=='end'&&el('hand').childElementCount===0&&aside.length)el('hand').innerHTML='<small>'+t('Drag here to return cards','ลากมาที่นี่เพื่อคืนไพ่')+'</small>'

 if(human()&&state.phase==='pick'&&selected.length&&!choice){el('action').disabled=true}
 showTurn()
}


function layoutTable(){

 for(let i=1;i<state.hands.length;i++){
 const seat=el('seat'+(i-1))
 seat.querySelector('.fan')?.remove()
 seat.insertAdjacentHTML('beforeend','<span class="fan" aria-hidden="true">'+printCard('back').repeat(state.hands[i].length)+'</span>')
 }
 sizeHand()
}
function sizeHand(){
 if(layoutFans(el('hand')))return
 const h=el('hand'),n=h.children.length||1,port=matchMedia('(orientation:portrait)').matches,rows=port&&n>4?2:1,
 cols=Math.ceil(n/rows),w=h.clientWidth,ht=main.clientHeight,
 width=Math.floor(Math.min((w-4*(Math.min(cols,port?4:7)-1))/Math.min(cols,port?4:7),ht*(port?(rows===2 ? .126 : .2):(ht<520 ? .213 : .236)),w*.4))
 h.style.setProperty('--face',width+'px')
 const room=phone.matches?Math.floor((ht-h.offsetTop-15)/(1.4*rows)):width
 const fitWidth=Math.min(width,Math.max(44,room))
 h.style.setProperty('--face',fitWidth+'px')
 h.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))'
 const step=Math.min(fitWidth*1.85,(w-fitWidth*1.12)/Math.max(1,cols-1))
 Array.from(h.children).forEach((b,i)=>{
 const j=i%cols,m=Math.min(cols,n-i+j)
 b.style.rotate=((j-(m-1)/2)*Math.min(2,5/m))+'deg'
 b.style.left=((j-(m-1)/2)*step+w/2-(j+.5)*w/cols)+'px'
 })
}

window.addEventListener('resize',sizeHand)
// A suspended tab can miss the resize that restores the full viewport.
function resumeCardLayout(){
 if(document.hidden||!phone.matches)return
 requestAnimationFrame(()=>{
  if(document.hidden||!phone.matches||!el('hand').classList.contains('grouped')||!el('hand').clientWidth)return
  sizeHand();fit();resizeBar()
 })
}
window.addEventListener('pageshow',resumeCardLayout)
document.addEventListener('visibilitychange',resumeCardLayout)
let dealRun=0
const dealSources=new Set()
function trackDealSound(source){
 dealSources.add(source)
 source.addEventListener('ended',()=>dealSources.delete(source),{once:true})
}
function stopDealSounds(){
 for(const source of dealSources)source.stop()
 dealSources.clear()
}
function finishDeal(){
 dealRun++
 document.querySelector('.air')?.remove()
 main.inert=false
 el('skipDeal').hidden=true
 el('score').style.visibility=''
 lastSeat=-1;render();schedule()
}
el('skipDeal').onclick=()=>{stopDealSounds();finishDeal()}
async function beginDeal(startNotice=''){
 stopDealSounds()
 clearBills()
 clearTimeout(timer);clear()
 aside=[];bundles=[];link={};botLine=null
 openingReveal=null;notice=startNotice
 fans=[];positions={}
 pairPassed=false
 const instant=!Element.prototype.animate||matchMedia('(prefers-reduced-motion: reduce)').matches
 lastSeat=instant?-1:state.seat
 persist();render()
 if(instant){cue('deal');schedule();return}
 const dealFlightMs=motionTime('deal')
 const id=++dealRun,targets=[...document.querySelectorAll('#hand .card')]
 const racks=[targets,...[0,1,2].map(i=>[...el('seat'+i).querySelectorAll('.fan img')])]
 main.inert=true;el('skipDeal').hidden=false;el('skipDeal').textContent=t('Skip','ข้าม')
 const stock=document.querySelector('.back'),num=stock.querySelector('strong')
 num.textContent=52;el('score').style.visibility='hidden'
 const head=document.querySelector('#cards .card')
 if(head)head.style.visibility='hidden'
 racks.flat().forEach(x=>x.style.visibility='hidden')
 const count=(i,n)=>{
  if(!i){
   el('who').textContent=name(0)+' · '+n
   if(phone.matches)compactButton('who','cards',n)
  }else{
   el('seat'+(i-1)).querySelector('small').textContent=n+t(n===1?' card':' cards',' ใบ')
   if(phone.matches)showHandCount(i,n)
  }
 }
 racks.forEach((_,i)=>count(i,0))
 el('status').textContent=t('Dealing first to '+name(state.dealer),'แจกไพ่ให้ '+name(state.dealer)+' ก่อน')
 for(let k=0;k<28;k++){
 const i=R.offset(state,state.dealer,k),r=Math.floor(k/4),target=racks[i][r],a=stock.getBoundingClientRect(),z=target.getBoundingClientRect(),f=stock.querySelector('img').cloneNode()
 f.className='air';f.dataset.seat=i
 Object.assign(f.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',transformOrigin:'top left'})
 document.body.append(f)
 cue('deal')
 const anim=f.animate([{transform:'translate(0,0)'},{transform:'translate('+(z.left-a.left)+'px,'+(z.top-a.top)+'px) scale('+z.width/a.width+')'}],{duration:dealFlightMs,easing:'ease-out'})
 await anim.finished;f.remove()
 if(id!==dealRun)return
 target.style.visibility='visible';count(i,r+1);num.textContent=51-k
 }
 finishDeal()
}
function paper(type,count=3){
 const t0=ctx.currentTime
 function brush(at,duration,start,end,volume){
 const buf=ctx.createBuffer(1,Math.ceil(duration*ctx.sampleRate),ctx.sampleRate)
 const samples=buf.getChannelData(0)
 for(let k=0;k<samples.length;k++)samples[k]=Math.random()*2-1
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),env=ctx.createGain()
 src.buffer=buf;filter.type='bandpass';filter.Q.value=.8
 filter.frequency.setValueAtTime(start,at);filter.frequency.exponentialRampToValueAtTime(end,at+duration)
 env.gain.setValueAtTime(0,at);env.gain.linearRampToValueAtTime(volume,at+duration*.16);env.gain.exponentialRampToValueAtTime(.0001,at+duration)
 src.connect(filter).connect(env).connect(ctx.destination);src.start(at)
 if(type==='deal')trackDealSound(src)
 }
 function land(at,level){
 brush(at,.064,1650,470,level)
 brush(at,.09,360,125,level*1.45)
 }
 if(type==='deal'){
 const variation=.91+Math.random()*.18
 brush(t0,.053,5400*variation,2400,.061)
 brush(t0+.017,.134,1550*variation,3600,.119)
 brush(t0+.052,.103,900,1800,.069)
 const landing=t0+motionTime('deal')/1000
 brush(landing-.046,.056,2750*variation,830,.115)
 brush(landing-.041,.075,490*variation,170,.23)
 }else if(type==='draw'||type==='take'){
 brush(t0,.21,720,5400,.26)
 brush(t0+.075,.11,2200,6600,.13)
 if(type==='take')stack(t0+.28)
 }else stack(t0)
 function stack(at){
 const n=Math.min(5,count)
 for(let k=0;k<n;k++)brush(at+.043*k,.08,3200-k*330,700,.21)
 land(at+.043*(n-1),.42)
 }
}

function openingDraw(prices,randomSeats){
 clearTimeout(timer)
 const box=el('opening'),fromHome=!el('clubHome').hidden
 let cards=[],first=null
 function back(){
  box.close();box.className='';box.innerHTML=openingMarkup
  if(fromHome)closeClubSetup()
  else{main.style.visibility='';render();schedule()}
 }
 function draw(){
  cards=Session.shuffle().slice(0,4);first=R.leaders(tableSeats,cards)[0]
  cue('draw');paint();el('drawNow').focus()
 }
 function deal(){
  if(first===null)return draw()
  if(fromHome)leaveClub()
  box.close();box.className='';box.innerHTML=openingMarkup;main.style.visibility=''
  Session.start(data,Session.shuffle(),first,prices,tableSeats.map(name),randomSeats)
  state=data.state;beginDeal(t(name(first)+' starts',name(first)+' เริ่มก่อน'))
 }
 function badge(i){
  const dot=i?clubIcon('ai'):'●'
  return '<b class="drawBadge" style="background:'+clubSeatColor(i)+'">'+resultAvatar(i)+'<small class="'+(i?'bot':'here')+'" aria-label="'+(i?t('Bot','บอท'):t('On screen','อยู่หน้าจอ'))+'">'+dot+'</small><span>'+name(i)+'</span></b>'
 }
 function face(i){
  if(cards[i])return '<span class="drawFace" aria-label="'+cards[i]+'">'+printCard(cards[i])+(i===first?drawCrown():'')+'</span>'
  return i?'<span class="drawFace waiting">'+t('Waiting','รอจั่ว')+'</span>':'<button class="drawFace waiting">'+t('Tap to draw','แตะเพื่อจั่ว')+'</button>'
 }
 function paint(){
  box.className='clubDraw'
  box.innerHTML='<header><button id="drawHome">‹</button><h2 id="drawTitle">'+t('Draw first','จั่วหาคนเริ่ม')+'</h2><div class="drawHud"></div></header>'+
   '<div id="drawSeats">'+[1,2,3].map(i=>'<section data-player="'+i+'">'+badge(i)+face(i)+'</section>').join('')+'</div>'+
   '<div class="drawCenter"><p id="drawNote" aria-live="polite"></p><button id="drawStock" aria-label="'+t('Draw high card','จั่วไพ่หาคนเริ่ม')+'">'+printCard('back')+'<b>'+(52-cards.length)+'</b></button></div>'+
   '<div id="drawMine">'+face(0)+badge(0)+'</div><footer class="resultActions"></footer>'
  el('drawHome').setAttribute('aria-label',t('Back','กลับ'));el('drawHome').onclick=back
  const hud=box.querySelector('.drawHud')
  drawTools(hud,paint)
  el('drawNote').textContent=first===null?t('Tap the center deck to draw','แตะกองไพ่กลางเพื่อจั่ว'):name(first)+t(' starts!',' เริ่มก่อน!')
  const tied=cards.filter((c,i)=>i!==first&&R.rank(c)===R.rank(cards[first])).sort((a,b)=>'♠♥♦♣'.indexOf(a.at(-1))-'♠♥♦♣'.indexOf(b.at(-1)))
  if(tied.length)el('drawNote').insertAdjacentHTML('beforeend',' · '+receiptCard(cards[first])+' &gt; '+receiptCard(tied[0]))
  el('drawStock').disabled=first!==null;el('drawStock').onclick=draw
  const mine=box.querySelector('#drawMine button');if(mine)mine.onclick=draw
  const dock=box.lastChild
  if(first!==null)resultAction(dock,t('Redraw','จั่วใหม่'),'↻',()=>{cards=[];first=null;paint();el('drawStock').focus()},'drawReset')
  resultAction(dock,first===null?t('Draw','จั่วไพ่'):t('Deal cards','เริ่มแจกไพ่'),'♠',deal,'drawNow')
 }
 paint()
 box.oncancel=e=>{e.preventDefault();back()};if(!box.open)box.showModal()
}

if(!ready&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
  ready=true;status()
 }).catch(()=>status())
}
