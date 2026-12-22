// Only the loopback fixture can offer a room. Solo never serializes a remote hand.
const Room=(()=>{
 const local=location.protocol==='http:'&&location.hostname==='127.0.0.1'
 let enabled=false,active=false,current=null,admin=false,busy=false,offline=false,epoch=0
 const read=k=>{try{return JSON.parse(localStorage.getItem('together.'+k))}catch{return null}}
 function write(k,v){try{localStorage.setItem('together.'+k,JSON.stringify(v));return true}catch{return false}}
 async function send(body,credentials='same-origin'){
  const response=await fetch('/api',{credentials,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(4500)})
  const value=await response.json()
  if(!response.ok)throw Object.assign(Error(),{reason:value.error})
  return value
 }
 function entry(bar){
  if(enabled&&bar&&!el('together'))button(t('Play Together','เล่นด้วยกัน'),()=>location.hash='together',bar).id='together'
 }
 function init(){
  if(!local)return false
  const route=()=>/^#(together|invite=)/.test(location.hash)
  addEventListener('hashchange',()=>{if(active||route())location.reload()})
  if(!route()){
   // Never poll from Solo. Capability checks ignore even an attached seat cookie.
   send({type:'capabilities'},'omit').then(v=>{
    if(v.playTogether!==true)return
    enabled=true
    entry(document.querySelector('#opening.sheet[open] .buttons,#panel[open] .buttons'))
   }).catch(()=>{})
   return false
  }
  active=true
  document.body.classList.add('together')
  data.locale=read('locale')||data.locale
  sound=read('sound')!==false
  voices=soundChoices(read('voices'))
  const token=location.hash.startsWith('#invite=')?location.hash.slice(8):null
  history.replaceState(null,'','#together')
  if(token)Lobby.preview({token})
  else poll()
  setInterval(()=>{if(current||offline)poll()},1000)
  addEventListener('online',poll)
  addEventListener('offline',disconnect)
  return true
 }
 const key=()=>[current.id,current.me,current.game.round].join('.')
 function save(){
  write('locale',data.locale);write('sound',sound);write('voices',voices)
  if(current?.game)saved=write(key(),{order:state.hands[0],aside,bundles,link,pairPassed,fans,docks})
 }
 function project(r){
  const v=r.game,n=r.seats.length
  const relative=i=>(i+n-r.me)%n
  const rotate=a=>a.slice(r.me).concat(a.slice(0,r.me))
  // Legacy table templates include names in HTML. Keep untrusted text out of markup.
  aliases=rotate(r.seats).map(s=>s.name.replace(/[<>&"']/g,c=>String.fromCharCode(c.charCodeAt(0)+65248)))
  const local=read(key())||{}
  pairPassed=local.pairPassed===true
  fans=local.fans||[];docks=local.docks||[]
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
  normalizeFans();save()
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
   v.deadline?name(state.seat)+' · '+Math.max(0,Math.ceil((v.deadline-Date.now())/1000))+'s':v.actingRobot?name(state.seat)+' · '+t('Robot','หุ่นยนต์'):''
  if(pending){el('status').textContent=pending;el('status').classList.remove('quiet');showPair()}
 }
 function controls(){
  main.classList.toggle('three',state.hands.length===3)
  for(const [id,symbol] of [['menu','menu'],['sound','audio'],['lang','globe'],['hint',choice||pick>=0||selected.length?'clear':'idea'],['organize','cards'],['sideButton','lock']]){
   if(!el(id).querySelector('svg'))compactButton(id,symbol)
  }
  for(const [id,symbol,n,label,fn] of [
   ['openTitle','eye',state.groups.length,t('Public sets','ชุดที่เกิดแล้ว'),()=>browseSets()],
   ['privateTitle','lock',aside.length,t('Private','ส่วนตัว'),()=>{const d=tableSheet(t('Private cards','ไพ่ส่วนตัว'))
    if(!aside.length)d.insertAdjacentHTML('beforeend','<p>'+t('No cards set aside','ยังไม่ได้แยกไพ่')+'</p>')
    for(const c of aside)button(c,()=>{d.close();sideMenu(c)},d)
   }]
  ]){
   const node=el(id)
   document.querySelector('footer .line').append(node)
   compactButton(id,symbol,n,label+' '+n)
   node.tabIndex=0;node.setAttribute('role','button');node.onclick=fn
   node.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();fn()}}
  }
  el('private').hidden=!aside.length
  el('publicArea').hidden=!el('mine').childElementCount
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
  for(const id of ['confirm','builder','zoom'])el(id).close()
  drag?.ghost?.remove();drag=null;main.classList.remove('pushing');unmark();clear()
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
  if(prev&&(prev.id!==r?.id||prev.me!==r.me))el('playback')?.close()
  if(!changed){
   if(v?.away.some((away,i)=>away!==old.away[i]))Lobby.refreshPresence(v)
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
  if(!old||old.round!==v.round||r.id!==prev.id)clearBills()
  else announceBills(old.bills||[],v.bills||[],i=>r.seats[i].name)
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
  try{reply=await send({type:'poll'})}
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
     try{latest=await send({type:'poll'})}catch{return disconnect()}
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
