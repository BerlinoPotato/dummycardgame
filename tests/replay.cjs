const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))
const {listen}=require('../server/http')
const {applyCommand,viewFor}=require('../server/game')
const R=require('../src/rules')
const run=R.deck.slice(0,7),rest=R.deck.slice(7)
const deck=run.flatMap(card=>[card,...rest.splice(0,3)]).concat(rest)
const finish={type:'turn',moves:[{type:'meld',cards:run},{type:'knock'}]}
const errors=[]
async function solo(p){
 await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
 await p.evaluate(cards=>{
  el('opening').close()
  Session.start(data,cards,0,R.scoring.sharedDefaults,tableSeats.map(name))
  state=data.state
  main.style.visibility=''
  beginDeal()
 },deck)
 await p.evaluate(()=>{const play=cue;window.log=[];cue=(type,n)=>{log.push(type);play(type,n)}})
 await p.locator('#hand button').nth(0).click()
 await p.locator('#hand button').nth(1).click()
 await p.click('#groupHand')
 await p.click('#splitAll')
 assert.deepEqual(await p.evaluate(()=>log.filter(x=>x==='group'||x==='split')),['group','split'])
 await p.click('#menu')
 assert.equal(await p.locator('#replay').count(),0)
 assert.equal(await p.locator('#actionSounds').count(),1,'action sounds in Game menu')
 await p.click('#actionSounds')
 assert.equal(await p.evaluate(()=>ctx.state),'running')
 assert.deepEqual(await p.locator('#sounds select').evaluateAll(xs=>xs.map(x=>x.value)),['Wood','Paper','Bell','Wood'])
 await p.selectOption('[data-sound=Hand]','Off')
 await p.selectOption('[data-sound=Play]','Bell')
 await p.click('[data-tone=draw]')
 await p.click('#master')
 await p.reload()
 await p.click('#menu')
 await p.click('#actionSounds')
 assert.equal(await p.getAttribute('#master','aria-label'),'Enable sound')
 assert.deepEqual(await p.locator('#sounds select').evaluateAll(xs=>xs.map(x=>x.value)),['Off','Bell','Bell','Wood'])
 const amplitude=type=>p.evaluate(async type=>{
  const original=ctx
  ctx=new OfflineAudioContext(1,24000,48000)
  // Offline rendering starts suspended. Model active playback while measuring real samples.
  Object.defineProperty(ctx,'state',{value:'running'})
  cue(type,3)
  const buffer=await ctx.startRendering()
  ctx=original
  return Math.max(...buffer.getChannelData(0))
 },type)
 assert.equal(await amplitude('draw'),0)
 await p.click('#master')
 assert.equal(await amplitude('select'),0)
 assert.ok(await amplitude('open')>.001)
 assert.ok(await amplitude('draw')>.001)
 await p.selectOption('[data-sound=Play]','Paper')
 assert.ok(await amplitude('draw')>.001)
 await p.click('#soundsDone')
 await p.click('#close')
 await p.click('#cards .back')
 await p.reload()
 await p.evaluate(action=>{commitMove(action);clearBills()},finish)
 const saved=()=>p.evaluate(()=>JSON.stringify([state,selected,data,aside,fans,localStorage.getItem(Session.key)]))
 const before=await saved()
 await p.click('#toChart')
 assert(await p.isVisible('#summarySound svg'))
 await p.click('#results #replay')
 assert.equal(await p.locator('#replayHand img').count(),7)
 assert.equal(await p.locator('#replayGroups img').count(),0)
 await p.click('#replayForward')
 assert.equal(await p.locator('#replayHand img').count(),8)
 await p.click('#replayBack')
 await p.click('#replayPlay')
 await p.waitForFunction(()=>el('seek').value==='1')
 await p.click('#replayPlay')
 assert.equal(await p.textContent('#replayPlay'),'Play')
 await p.locator('#seek').press('End')
 assert.equal(await p.locator('#replayGroups img').count(),7)
 assert.match(await p.textContent('#replayScore'),/Net points/)
 assert.match(await p.textContent('#replayScore'),/Both dark/)
 assert.match(await p.textContent('#replayScore'),/\+\d+ points/)
 await p.click('#replayExit')
 assert.equal(await saved(),before)
 assert.ok(await p.isVisible('#results #replay'))
 await p.reload()
 await p.click('#toChart')
 assert.ok(await p.isVisible('#results #replay'))
 await p.click('#next')
 await p.click('#menu')
 await p.click('#replay')
 assert.equal(await p.locator('#replayHand img').count(),7)
 await p.keyboard.press('Escape')
 await p.click('#close')
 await p.evaluate(()=>{clearTimeout(timer);el('lang').click()})
 await p.setViewportSize({width:360,height:720})
 await p.click('#menu')
 await p.click('#replay')
 assert.equal(await p.textContent('#replayPlay'),'เล่น')
 assert.ok(await p.evaluate(()=>el('playback').scrollWidth<=el('playback').clientWidth))
 await p.locator('#seek').press('End')
 for(const [width,height] of [[360,665],[740,360]]){
  await p.setViewportSize({width,height})
  assert.ok(await p.evaluate(()=>[el('replayPlay'),el('seek'),el('replayExit')].every(b=>{
   const r=b.getBoundingClientRect()
   return r.top>=0&&r.bottom<=innerHeight
  })),'replay controls stay on screen')
  assert.ok(await p.evaluate(()=>[...el('replaySeats').children].every(b=>b.offsetHeight<60)),'opponent names fit')
 }
 await p.setViewportSize({width:360,height:720})
 await p.click('#replayExit')
 await p.click('#actionSounds')
 assert.equal(await p.getAttribute('#master','aria-label'),'ปิดเสียงทั้งหมด')
 await p.addInitScript(()=>{window.AudioContext=window.webkitAudioContext=undefined})
 await p.reload()
 await p.click('#menu')
 await p.click('#actionSounds')
 await p.click('[data-tone=draw]')
 await p.click('#soundsDone')
}
async function mobileSound(p){
 await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
 await p.evaluate(cards=>{
  el('opening').close()
  Session.start(data,cards,0,R.scoring.sharedDefaults,tableSeats.map(name))
  state=data.state
  main.style.visibility=''
  beginDeal()
  const play=playSound
  window.log=[]
  playSound=(type,n)=>{log.push(type);play(type,n)}
 },deck)
 const sounds=()=>p.evaluate(()=>log.splice(0))
 await p.tap('#menu')
 const toggle=label=>p.locator('#panel').getByRole('button',{name:label,exact:true}).tap()
 await toggle('Sound on')
 await sounds()
 await toggle('Muted')
 const quick=await sounds()
 await p.tap('#actionSounds')
 await p.tap('#master')
 await sounds()
 await p.tap('#master')
 const master=await sounds()
 await p.tap('#soundsDone')
 assert.ok(await p.locator('#panel').getByRole('button',{name:'Sound on',exact:true}).isVisible())
 assert.deepEqual({quick,master},{quick:['open'],master:['open']})
}
async function together(p){
 const seats=['One','Two','Three','Four'].map(name=>({name,kind:'human',ready:true,seen:0}))
 const room={id:'test',title:'Replay',seats,prices:R.scoring.sharedDefaults,version:0,randomSeats:true}
 const play=action=>applyCommand(room,room.state?.seat??0,{id:String(room.version),version:room.version,action},0)
 play({type:'start'})
 room.state=R.deal(deck,null,1,room.prices,4,true)
 const requests=[]
 let revoked=false
 const server=await listen({tick(){},dispatch(_,body){
  requests.push(body.type)
  if(revoked)return {room:null}
  const {id,title,seats,prices,version,awaitingReady}=room
  return {room:{id,title,seats,prices,version,awaitingReady,locked:true,me:2,game:viewFor(room,2,0)}}
 }},0)
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/#together')
  await p.waitForFunction(()=>Room.current?.game)
  await p.click('#menu')
  await p.click('#actionSounds')
  await p.selectOption('[data-sound=Play]','Wood')
  await p.click('#soundsDone')
  await p.reload()
  await p.waitForFunction(()=>Room.current?.game)
  assert.equal(await p.evaluate(()=>voices.Play),'Wood')
  assert.equal(await p.evaluate(()=>localStorage.getItem(Session.key)),null)
  await p.evaluate(()=>{const play=cue;window.log=[];cue=(type,n)=>{log.push(type);play(type,n)}})
  play({type:'draw'})
  await p.waitForFunction(()=>Room.current.game.phase==='play')
  await p.evaluate(()=>{dispatchEvent(new Event('offline'));dispatchEvent(new Event('online'))})
  await p.waitForFunction(()=>Room.canPlay())
  assert.deepEqual(await p.evaluate(()=>log),['draw'])
  play(finish)
  await p.waitForSelector('#room #replay')
  await p.evaluate(()=>clearBills())
  assert.deepEqual(await p.evaluate(()=>log.filter(x=>['draw','meld','knock','victory'].includes(x))),['draw','meld','knock','victory'])
  const before=await p.evaluate(()=>JSON.stringify([state,log,Room.current]))
  await p.click('#replay')
  await p.click('#replayForward')
  assert.equal(await p.locator('#replayHand img').count(),7)
  assert.ok(!(await p.textContent('#playback')).includes(deck.at(-1)))
  await p.locator('#seek').press('End')
  await p.click('#replayExit')
  assert.equal(await p.evaluate(()=>JSON.stringify([state,log,Room.current])),before)
  await p.click('#replay')
  revoked=true
  await p.waitForFunction(()=>!Room.current&&!el('playback'))
  assert.deepEqual([...new Set(requests)],['poll'])
 }finally{await p.close();server.close()}
}
async function check(){
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
  for(const test of [mobileSound,solo,together]){
   const p=await b.newPage({offline:test!==together,reducedMotion:'reduce',
    ...(test===mobileSound?{hasTouch:true,viewport:{width:360,height:720}}:{})})
   p.setDefaultTimeout(4500)
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   await test(p)
   assert.deepEqual(errors,[])
   console.log(test.name+' replay and audio passed')
  }
 }finally{await b.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
