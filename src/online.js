// The room backend runs on the local fixture. Static builds explain its availability.
const Room=(()=>{
 const local=location.protocol==='http:'&&location.hostname==='127.0.0.1'&&['/','/index.html'].includes(location.pathname)
 let enabled=false,active=false,current=null,admin=false,busy=false,offline=false,epoch=0
 const read=k=>{try{return JSON.parse(localStorage.getItem('dummy.v2.together.'+k))}catch{return null}}
 function write(k,v){try{localStorage.setItem('dummy.v2.together.'+k,JSON.stringify(v));return true}catch{return false}}
 async function send(body,credentials='same-origin'){
  const response=await fetch('/api',{credentials,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(4500)})
  const value=await response.json()
  if(!response.ok)throw Object.assign(Error(),{reason:value.error})
  return value
 }
 function entry(bar){
  if(!enabled||!bar)return
  const prior=el('together')
  if(prior?.parentElement===bar)return
  prior?.remove()
  const join=button(t('Play Together','เล่นด้วยกัน'),()=>location.hash='together',bar)
  join.id='together'
  if(bar.classList.contains('clubModes')){
   join.innerHTML='<span class="clubIcon">'+clubIcon('people')+'</span><span class="clubLabel"><strong>'+
    t('Play Together','เล่นด้วยกัน')+'</strong><small>'+t('Private room','ห้องส่วนตัว')+'</small></span><span class="clubChevron" aria-hidden="true">›</span>'
  }
 }
 function init(){
  const route=()=>/^#(together$|invite=|join\/)/.test(location.hash)
  addEventListener('hashchange',()=>{if(active||route())location.reload()})
  if(!route()){
   if(!local)return false
   // Never poll from Solo. Capability checks ignore even an attached seat cookie.
   send({type:'capabilities'},'omit').then(v=>{
    if(v.playTogether!==true)return
    enabled=true
    entry(document.querySelector('#opening.sheet[open] .buttons,#panel[open] .buttons')||
     document.querySelector('#clubHome:not([hidden]) .clubModes'))
   }).catch(()=>{})
   return false
  }
  active=true
  document.body.classList.add('together')
  data.locale=read('locale')||data.locale
  sound=read('sound')??sound
  voices=soundChoices(read('voices')||voices)
  if(!local){
   Lobby.unavailable()
   return true
  }
  const manual=/^#join\/(\d{6})\?pin=(\d{4})$/.exec(location.hash)
  const token=location.hash.startsWith('#invite=')?location.hash.slice(8):null
  history.replaceState(null,'','#together')
  if(manual)Lobby.preview({code:manual[1],pin:manual[2]})
  else if(token)Lobby.preview({token})
  else poll()
  setInterval(()=>{if(current||offline)poll()},1000)
  document.addEventListener('visibilitychange',poll)
  addEventListener('pageshow',poll)
  addEventListener('pagehide',()=>{
   if(current)navigator.sendBeacon('/api',new Blob([JSON.stringify({type:'poll',onScreen:false})],{type:'application/json'}))
  })
  addEventListener('online',poll)
  addEventListener('offline',disconnect)
  return true
 }
 const key=()=>[current.id,current.me,...(current.series?['s'+current.series]:[]),current.game.round].join('.')
 function save(){
  write('locale',data.locale);write('sound',sound);write('voices',voices)
  if(current?.game)saved=write(key(),{order:state.hands[0],aside,bundles,link,pairPassed,fans,positions})
 }
 function project(r){
  const v=r.game,n=r.seats.length
  const relative=i=>(i+n-r.me)%n
  const rotate=a=>a.slice(r.me).concat(a.slice(0,r.me))
  // Legacy table templates include names in HTML. Keep untrusted text out of markup.
  aliases=rotate(r.seats).map(s=>s.name.replace(/[<>&"']/g,c=>String.fromCharCode(c.charCodeAt(0)+65248)))
  const local=read(key())||{}
  pairPassed=local.pairPassed===true
  const retained=xs=>Array.isArray(xs)?[...new Set(xs.filter(c=>v.hand.includes(c)))]:[]
  const order=retained(local.order)
  aside=retained(local.aside)
  bundles=Array.isArray(local.bundles)?local.bundles.filter(cs=>Array.isArray(cs)&&cs.every(c=>aside.includes(c))):[]
  link=Object.fromEntries(aside.filter(c=>Number.isInteger(local.link?.[c])).map(c=>[c,local.link[c]]))
  // Sparse arrays carry only the public counts for review simulations.
  state={...v,prices:r.prices,seat:relative(v.seat),dealer:relative(v.dealer),first:relative(v.first),totals:rotate(v.totals),winner:null,down:null,
   order:v.order?.map(relative),
   revealed:v.revealed&&{...v.revealed,seat:relative(v.revealed.seat)},
   spetoPickups:v.spetoPickups&&Object.fromEntries(Object.entries(v.spetoPickups).map(([c,i])=>[c,relative(i)])),
   lastDiscard:v.lastDiscard&&{...v.lastDiscard,i:relative(v.lastDiscard.i)},
   hands:rotate(v.counts).map((count,i)=>i?Array(count):order.concat(v.hand.filter(c=>!order.includes(c)))),
   stock:Array(v.remaining),groups:v.groups.map(g=>({...g,owners:g.owners.map(relative),opener:relative(g.opener)})),
   events:v.headBonus?[{kind:'head',to:0,cards:[v.head]}]:[]}
  restoreFans(local);save()
 }
 function canPlay(){
  const v=current?.game
  return !active||!!(v&&!offline&&!v.paused&&!v.decision&&!v.actingRobot)
 }
 function status(){
  if(!current?.game)return
  const v=current.game
  el('meta').textContent=current.title+' · '+v.round
  el('offline').textContent=''
  el('storage').textContent=saved?'':t('Arrangement not saved','ไม่ได้บันทึกการจัดไพ่')
  const pending=offline?t('Reconnecting…','กำลังเชื่อมต่อ…'):v.paused?t('Paused','พักเกม'):v.decision?t('Waiting for host','รอเจ้าบ้าน'):
   v.deadline?(v.phase==='pair'?t('Dealing','แจกไพ่'):name(state.seat))+' · '+Math.max(0,Math.ceil((v.deadline-Date.now())/1000))+'s':v.actingRobot?name(state.seat)+' · '+t('Robot','หุ่นยนต์'):''
  if(pending){el('status').textContent=pending;el('status').classList.remove('quiet');showPair()}
 }
 function controls(){
  refreshTablePresence()
  main.classList.toggle('three',state.hands.length===3)
  for(const [id,symbol] of [['menu','menu'],['sound','audio'],['lang','globe'],['hint',choice||pick>=0||selected.length?'clear':'idea'],['sideButton','lock']]){
   if(!el(id).querySelector('svg'))compactButton(id,symbol)
  }
  if(phone.matches){
   const r=current
   for(let i=1;i<r.seats.length;i++){
    const j=(r.me+i)%r.seats.length
    if(r.seats[j].kind==='robot')el('seat'+(i-1)).querySelector('.playerName').textContent=t('Bot','บอต')+(j+1)
   }
  }
  sizeHand();fit()
 }
 function resetInput(){
  closeDiscard()
  for(const id of ['confirm','zoom'])el(id).close()
  cancelDrag();clear()
 }
 function disconnect(){
  if(offline)return
  offline=true
  resetInput()
  if(current?.game){
   render()
   if(!el('room').open)return
  }
  Lobby.error('network')
 }
 function accept(reply){
  const prev=current,r=reply.room,v=r?.game,old=prev?.game
  admin=reply.admin
  const reconnecting=offline
  const changed=reconnecting||!prev||prev.id!==r?.id||prev.me!==r.me||r.version!==prev.version||
   ['paused','decision','actingRobot','deadline'].some(k=>v?.[k]!==old?.[k])
  offline=false
  current=r
  if(changed)RecentPlayers.record(r)
  if(r?.opening){
   if(changed||r.opening.canCancel!==prev?.opening?.canCancel||r.presence?.some((p,i)=>p!==prev?.presence?.[i])){
    el('room').close()
    showRoomOpening(r,()=>game({type:'openingCard'}),()=>game({type:'start'}),()=>game({type:'cancelOpening'}))
   }
   return
  }
  if(prev?.opening)closeRoomOpening()
  if(prev&&(prev.id!==r?.id||prev.me!==r.me))el('playback')?.close()
  if(!changed){
   if(r?.presence?.some((p,i)=>p!==prev?.presence?.[i])||v?.away?.some((away,i)=>away!==old?.away?.[i])){
    Lobby.refreshPresence(v)
    if(v)refreshTablePresence()
   }
   status();return
  }
  // Ready changes update current for the summary, but don't interrupt pile or set inspection.
  if(finalView&&r?.awaitingReady&&prev?.id===r.id&&prev.me===r.me&&old?.round===v?.round){
   if(reconnecting)render()
   else status()
   return
  }
  leaveFinalView()
  resetInput()
  if(!v){
   main.style.visibility='hidden'
   document.querySelectorAll('#hand,#shelf,#mine,#seats,#cards').forEach(n=>n.replaceChildren())
   if(!r||!Lobby.editing())Lobby.home()
   return
  }
  if(v.phase==='end'||!old||old.round!==v.round||r.id!==prev.id)clearBills()
  else announceBills(old.bills||[],v.bills||[],i=>r.seats[i].name,r.seats.length)
  if(prev?.id===r.id&&prev.me===r.me&&!reconnecting){
   for(const [type,n] of Replay.newSounds(old,v))cue(type,n)
  }
  project(r)
  if(el('roomError'))el('roomError').textContent=''
  main.style.visibility=''
  if(!old||old.round!==v.round)el('room').close()
  render()
  if(r.awaitingReady||v.decision&&r.me===0||el('room').open&&!Lobby.editing())Lobby.home()
 }
 let polling=false
 async function poll(){
  if(polling||busy)return
  polling=true
  const version=epoch
  let reply
  try{reply=await send({type:'poll',onScreen:!document.hidden})}
  catch(e){if(epoch===version)disconnect();return}
  finally{polling=false}
  if(epoch===version)accept(reply)
 }
 async function command(type,fields={},done,onConflict){
  if(busy||offline)return
  busy=true;epoch++
  const body={type,room:current?.id,version:current?.version,...fields}
  let reply
  try{
   try{reply=await send(body)}catch(e){
    if(type!=='game'||e.reason)throw e
    reply=await send(body) // identical id if the acknowledgement was lost
   }
  }catch(e){
   try{
    if(!e.reason)return disconnect()
    if(current){
     let latest
     try{latest=await send({type:'poll',onScreen:!document.hidden})}catch{return disconnect()}
     accept(latest)
     if(e.reason==='stale')onConflict?.()
    }
    Lobby.error(e.reason)
   }finally{busy=false}
   return
  }
  busy=false
  if(type==='preview')return done(reply)
  if(reply.recovery)write('recovery.'+reply.room.id,reply.recovery)
  accept(reply)
  done?.(reply)
 }
 const game=action=>command('game',{id:crypto.randomUUID(),action})
 return {init,entry,save,canPlay,status,controls,command,game,read,write,
  get active(){return active},get current(){return current},get admin(){return admin}}
})()
