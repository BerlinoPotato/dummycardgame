const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {randomUUID}=require('node:crypto')
const {openRooms}=require('../server/rooms')
const {listen}=require('../server/http')

function fixture(t,file){
 const key=randomUUID(),service=openRooms({key,file})
 t.after(()=>service.close())
 const host={admin:key}
 function run(session,type,args={},now=1){
  const {device,...reply}=service.dispatch(session,{type,...args},now)
  if(device)session.device=device
  return reply
 }
 function create(count=3,robots=0){
  return run(host,'create',{count,robots,name:'Bee',title:'Friday'}).room
 }
 function edit(room,type,args={},session=host){
  return run(session,type,{room:room.id,version:room.version,...args})
 }
 return {run,host,create,edit,service,key}
}
test('Solo capability discovery ignores seated credentials and preserves absence',t=>{
 let seen
 const service=openRooms({key:'local',game:{
  viewFor(){return null},
  tick(room){seen=room.seats[0].seen;return false}
 }})
 t.after(()=>service.close())
 const {device}=service.dispatch({admin:'local'},{type:'create',name:'Bee',title:'Friday',count:3,robots:2},1)
 let reads=0
 const host={admin:'local',get device(){reads++;return device}}
 assert.deepEqual(service.dispatch(host,{type:'capabilities'},61001),{playTogether:true})
 assert.equal(reads,0)
 service.tick(61002)
 assert.equal(seen,1)
})
test('only fixture admin creates, only a seated device polls or edits',t=>{
 const {run,create,edit,host}=fixture(t)
 assert.throws(()=>run({},'create',{count:3,robots:2,name:'Bee',title:'Friday'}),/forbidden/)
 const r=create()
 assert.equal(run({admin:host.admin},'poll').room,null)
 assert.throws(()=>edit(r,'seat',{seat:1,kind:'robot'},{}),/forbidden/)
 assert.throws(()=>edit(r,'seat',{seat:0,kind:'robot'}))
 assert.throws(()=>edit(r,'settings',{prices:{...r.prices,head:-1}}))
 assert.throws(()=>edit(r,'settings',{auto:'false'}))
 assert.throws(()=>edit(r,'ready',{ready:true,room:'other'}))
})
for(const n of [3,4])for(const randomSeats of [true,false])test(n+' players retain access, balances and dealer after '+(randomSeats?'shuffle':'fixed deal'),t=>{
 const {run,host,create,edit}=fixture(t),people=[host]
 let r=create(n)
 assert.equal(r.randomSeats,true)
 for(let i=1;i<n;i++){
  const {invite}=edit(r,'invite',{seat:i})
  people.push({})
  r=run(people[i],'join',{token:invite.token,seat:i,name:'Guest '+i}).room
 }
 assert.throws(()=>edit(r,'settings',{randomSeats:false},people[1]),/forbidden/)
 assert.throws(()=>edit(r,'settings',{randomSeats:'false'}),/invalid/)
 r=edit(r,'ready',{ready:true}).room
 r=edit(r,'settings',{randomSeats}).room
 assert.equal(r.seats[0].ready,false)
 function play(i,action){r=edit(r,'game',{id:randomUUID(),action},people[i]).room}
 function deal(){
  for(const p of people)r=edit(r,'ready',{ready:true},p).room
  play(0,{type:'start'})
  if(r.game.phase==='pair'){
   const holder=people.findIndex(p=>run({...p},'poll').room.game.canReveal)
   play(holder,{type:'pass'})
  }
 }
 deal()
 const ids=n===3?[0,1,2]:[0,1,2,3]
 assert.deepEqual(r.game.order,ids)
 assert.throws(()=>edit(r,'settings',{randomSeats:!randomSeats}),/locked/)
 while(!r.awaitingReady){
  const i=r.game.seat
  play(i,{type:'draw'})
  play(i,{type:'discard',card:r.game.hand.at(-1)})
 }
 const {game,seats}=r
 deal()
 if(randomSeats)assert.notDeepEqual(r.game.order,ids)
 else assert.deepEqual(r.game.order,ids)
 assert.deepEqual([...r.game.order].sort(),ids)
 assert.deepEqual(r.game.totals,game.totals)
 assert.deepEqual(r.game.receipts,game.receipts)
 assert.deepEqual(game.receipts[0].order,ids)
 assert.equal(r.game.seat,(game.dealer+1)%n)
 const hands=people.map((p,i)=>{
  const current=run({...p},'poll').room
  assert.equal(current.me,i)
  assert.equal(current.seats[i].name,seats[i].name)
  assert.deepEqual(current.game.order,r.game.order)
  assert.equal(current.game.hands,undefined)
  return current.game.hand
 })
 assert.equal(new Set(hands.flat()).size,n===3?27:28)
 const first=r.game.seat
 play(first,{type:'draw'})
 assert.deepEqual(r.game.hand.slice(0,-1),hands[first])
 play(first,{type:'discard',card:r.game.hand.at(-1)})
 const {order}=r.game
 assert.equal(r.game.seat,order[(order.indexOf(first)+1)%n])
 assert.throws(()=>play(first,{type:'draw'}),/forbidden/)
})
function anotherInvite(run,host){
 const other={admin:host.admin}
 const room=run(other,'create',{count:3,robots:1,name:'Lee',title:'Saturday'}).room
 return run(other,'invite',{room:room.id,version:0,seat:1}).invite.token
}
for(const type of ['join','create'])test('live host keeps control after rejected '+type,t=>{
 const {run,create,edit,host}=fixture(t),people=[host,{},{}]
 const token=anotherInvite(run,host)
 const invite=edit(create(),'invite',{seat:1}).invite
 let r
 for(const seat of [1,2])r=run(people[seat],'join',{token:invite.token,seat,name:'Guest '+seat}).room
 for(const p of people)r=edit(r,'ready',{ready:true},p).room
 const play=(p,action)=>edit(r,'game',{id:randomUUID(),action},p).room
 r=play(host,{type:'start'})
 if(r.game.phase==='pair')r=play(people.find(p=>run({...p},'poll').room.game.canReveal),{type:'pass'})
 assert.throws(()=>run(host,type,{token,seat:1,name:'Bee',count:3,title:'Sunday',robots:1,leave:r.id}),/hosting/)
 assert.equal(run(host,'poll').room.id,r.id)
 for(let i=0;i<2&&r.game.seat!==0;i++){
  const p=people[r.game.seat]
  r=play(p,{type:'draw'})
  r=play(p,{type:'discard',card:r.game.hand[0]})
 }
 assert.equal(play(host,{type:'draw'}).game.hand.length,10)
})
test('joining another table requires consent to leave the specific previous seat',t=>{
 const {run,host,create}=fixture(t),token=anotherInvite(run,host)
 const r=create(),args={token,name:'Bee',seat:1}
 assert.throws(()=>run(host,'join',args),/switch/)
 assert.throws(()=>run(host,'join',{...args,leave:'other'}),/switch/)
 assert.equal(run(host,'preview',{token}).leaving.id,r.id)
 assert.equal(run(host,'join',{...args,leave:r.id}).room.title,'Saturday')
})
test('reserved badge is scoped, expiring, replaceable and revokes previous ownership',t=>{
 const {run,create,edit}=fixture(t),guest={}
 const r=edit(create(),'seat',{seat:2,kind:'reserved',name:'Som'}).room
 const {invite,room}=edit(r,'invite',{seat:2})
 const {token}=invite
 const preview=run({},'preview',{token}).room
 assert.equal(preview.me,null)
 assert.equal(preview.seats[2].name,'Som')
 assert.throws(()=>run({},'join',{token},invite.expires),/invite/)
 assert.throws(()=>run({},'join',{token,seat:1}),/invite/)
 const joined=run(guest,'join',{code:invite.code,pin:invite.pin}).room
 assert.equal(joined.me,2)
 assert.throws(()=>edit(joined,'settings',{auto:true},guest),/forbidden/)
 assert.throws(()=>run({},'join',{token}),/invite/)
 const reissue=edit(joined,'invite',{seat:2})
 assert.equal(run(guest,'poll').room,null)
 assert.equal(run({},'join',{token:reissue.invite.token}).room.seats[2].name,'Som')
 assert.throws(()=>edit(room,'ready',{ready:true}),/stale/)
})
test('guess limit applies across anonymous clients and expires',t=>{
 const {run,create,edit}=fixture(t)
 const {invite}=edit(create(),'invite',{seat:1})
 const {code,pin}=invite
 for(let i=0;i<5;i++)assert.throws(()=>run({},'preview',{code,pin:pin==='1234'?'1235':'1234'}),/invite/)
 assert.throws(()=>run({},'preview',{code,pin}),/limit/)
 assert.equal(run({},'preview',{code,pin},61000).room.title,'Friday')
})
test('room invite fills open seats once and changes clear consent',t=>{
 const {run,create,edit}=fixture(t)
 const {invite:{token},room}=edit(create(),'invite',{seat:1})
 assert.throws(()=>run({},'join',{token,seat:1,name:' bee '}),/name/)
 let r=edit(room,'ready',{ready:true}).room
 r=run({},'join',{token,seat:1,name:'Som'}).room
 assert.equal(r.seats[0].ready,false)
 assert.throws(()=>run({},'join',{token,seat:1,name:'Mint'}))
 r=run({},'join',{token,seat:2,name:'Mint'}).room
 for(const patch of [{auto:true},{prices:{...r.prices,win:60}}]){
  r=edit(r,'ready',{ready:true}).room
  r=edit(r,'settings',patch).room
  assert.equal(r.seats[0].ready,false)
 }
 r=edit(r,'seat',{seat:1,kind:'open'}).room
 assert.throws(()=>run({},'join',{token,seat:1,name:'Nok'}))
})
for(const count of [3,4])test(count+' seats validate shared rates and reject legacy schema switches',t=>{
 const {create,edit}=fixture(t),r=create(count),{scoring}=require('../src/rules')
 assert.deepEqual(r.prices,scoring.sharedDefaults)
 assert.throws(()=>edit(r,'settings',{prices:{...r.prices,darkBonuses:'all'}}),/invalid/)
 for(const prices of [scoring.winOnly(),scoring.defaults,{...r.prices,reveal:-1},{...r.prices,publicSpeto:1.5}])
  assert.throws(()=>edit(r,'settings',{prices}),/invalid/)
 const updated=edit(r,'settings',{prices:{...r.prices,reveal:125,darkBonuses:true}}).room
 assert.equal(updated.prices.reveal,125)
 assert.equal(updated.prices.darkBonuses,true)
 assert.throws(()=>edit(r,'settings',{prices:r.prices}),/stale/)
})
for(const count of [3,4])for(let humans=1;humans<=count;humans++){
 test(count+' seats, '+humans+' humans',t=>{
  const {run,create,edit,host}=fixture(t),people=[host]
  let r=create(count,count-humans)
  assert.equal(r.seats.length,count)
  assert.equal(r.prices.win,100)
  assert.equal(r.prices.hold,50)
  for(let seat=1;seat<humans;seat++){
   const {invite}=edit(r,'invite',{seat})
   people.push({})
   r=run(people[seat],'join',{token:invite.token,seat,name:'Guest '+seat}).room
  }
  for(const person of people)r=edit(r,'ready',{ready:true},person).room
  assert.ok(r.seats.every(s=>s.ready))
  assert.equal(r.seats.filter(s=>s.kind==='human').length,humans)
 })
}
test('restart keeps only device owner authorized, secrets absent from database',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'rooms-')),file=path.join(dir,'rooms.db')
 const {create,host,service,edit}=fixture(t,file)
 const {invite}=edit(create(),'invite',{seat:1})
 service.close()
 for(const secret of [host.device,invite.token,host.admin])assert.ok(!fs.readFileSync(file).includes(secret))
 const next=fixture(t,file)
 t.after(()=>{fs.unlinkSync(file);fs.rmdirSync(dir)})
 assert.equal(next.run(host,'poll').room.me,0)
 assert.equal(next.run({},'join',{token:invite.token,name:'Som',seat:1}).room.me,1)
})
test('loopback JSON requires same origin, private cookie and one winner per vacancy',async t=>{
 const {service,key}=fixture(t),server=await listen(service,0)
 t.after(()=>new Promise(resolve=>server.close(resolve)))
 const origin='http://127.0.0.1:'+server.address().port
 const post=(cmd,cookie='',source=origin)=>fetch(origin+'/api',{method:'POST',
  headers:{origin:source,'content-type':'application/json',cookie},body:JSON.stringify(cmd)})
 for(const url of ['/server/http.js','/.superpowers/admin','/src/rules.js'])assert.equal((await fetch(origin+url)).status,404)
 assert.equal((await fetch(origin+'/')).status,200)
 assert.equal((await post({type:'admin',key},'','https://invalid.example')).status,403)
 const login=await post({type:'admin',key})
 assert.match(login.headers.get('cache-control'),/no-store/)
 const cookie=login.headers.get('set-cookie')
 assert.ok(cookie.includes('HttpOnly')&&cookie.includes('SameSite=Strict'))
 const created=await post({type:'create',name:'Bee',title:'Friday',count:3,robots:1},cookie.split(';')[0])
 const body=await created.json()
 assert.ok(!body.device)
 const hostCookie=created.headers.get('set-cookie').split(';')[0]
 const badge=await post({type:'invite',room:body.room.id,version:body.room.version,seat:1},hostCookie)
 const {invite}=await badge.json()
 const duplicate=await post({type:'join',seat:1,name:'Other',token:invite.token},hostCookie)
 assert.equal(duplicate.status,403)
 assert.ok(!duplicate.headers.has('set-cookie'))
 const poll=await post({type:'poll'},hostCookie)
 assert.equal((await poll.json()).room.me,0)
 const race=await Promise.all(['Som','Mint'].map(name=>post({type:'join',seat:1,name,token:invite.token})))
 assert.equal(race.filter(r=>r.ok).length,1)
})
test('locked transfers require owner proof before revocation, previews never see game state',t=>{
 const service=openRooms({key:'local',game:{
  applyCommand(room,me,cmd){room.locked=true;room.version++},
  viewFor(room,me){return {hand:['private-'+me]}}
 }})
 t.after(()=>service.close())
 const host={admin:'local'}
 const created=service.dispatch(host,{type:'create',name:'Bee',title:'Friday',count:3,robots:1,
  profile:{avatarId:'bee',pastelColor:'#ede9fe',status:'At home'}})
 host.device=created.device
 const edit=(r,type,seat)=>service.dispatch(host,{type,room:r.id,version:r.version,seat})
 const guest=service.dispatch({},{type:'join',token:edit(created.room,'invite',1).invite.token,name:'Som',seat:1})
 const locked=edit(guest.room,'game').room
 assert.deepEqual(locked.game.hand,['private-0'])
 assert.throws(()=>edit(locked,'seat',1),/locked/)
 const {token}=edit(locked,'invite',1).invite
 const preview=service.dispatch({},{type:'preview',token}).room
 assert.equal(preview.game,undefined)
 assert.equal(preview.presence,undefined)
 assert(preview.seats.every(s=>s.profile===undefined))
 assert.throws(()=>service.dispatch({},{type:'join',token}),/invite/)
 assert.equal(service.dispatch(guest,{type:'poll'}).room.me,1)
 const replacement=service.dispatch({},{type:'join',token,recovery:guest.recovery})
 assert.deepEqual(replacement.room.game.hand,['private-1'])
 assert.equal(service.dispatch(guest,{type:'poll'}).room,null)
})

test('rollback isolates a failed room tick and logs no private state',t=>{
 const errors=t.mock.method(console,'error',()=>{})
 const game={
  viewFor(){return null},
  tick(room){
   room.version++
   if(room.title==='Failure')throw Error('Private fixture')
   return true
  }
 }
 const service=openRooms({key:'local',game})
 t.after(()=>service.close())
 const create=title=>service.dispatch({admin:'local'},{type:'create',name:'Bee',title,count:3,robots:2})
 const bad=create('Failure'),good=create('Success')
 service.tick()
 assert.equal(service.dispatch(bad,{type:'poll'}).room.version,0)
 assert.equal(service.dispatch(good,{type:'poll'}).room.version,1)
 assert.deepEqual(errors.mock.calls.map(c=>c.arguments),[['Room tick failed']])
})
test('loopback timer retries after service error without logging database details',async t=>{
 const errors=t.mock.method(console,'error',()=>{})
 t.mock.timers.enable({apis:['setInterval']})
 let calls=0
 const server=await listen({tick(){if(++calls===1)throw Error('Private database path')}},0)
 t.after(()=>new Promise(resolve=>server.close(resolve)))
 t.mock.timers.tick(1000)
 assert.equal(calls,2)
 assert.deepEqual(errors.mock.calls.map(c=>c.arguments),[['Service tick failed']])
})

test('host replacement retires the old lobby and its invite atomically',t=>{
 const {run,host,create,edit}=fixture(t)
 const old=create(),prior={device:host.device}
 const {invite}=edit(old,'invite',{seat:1})
 const next=run(host,'create',{leave:old.id,count:3,robots:2,title:'Next',name:'Bee'})
 assert.equal(run(prior,'poll').room,null)
 assert.throws(()=>run({},'preview',{token:invite.token}),/invite/)
 assert.equal(run(host,'poll').room.id,next.room.id)
})

test('idle lobby expires only after the last human and invitation',t=>{
 const {run,host,create,service}=fixture(t)
 create()
 service.tick(899999)
 assert.ok(run(host,'poll',{},900000).room)
 service.tick(1800001)
 assert.equal(run(host,'poll',{},1800002).room,null)
})

test('inactive finished sessions release seats and retain only scores',t=>{
 const {openStore}=require('../server/store')
 const file=path.join(os.tmpdir(),'idle-'+randomUUID()+'.db')
 const {service,create,host,run}=fixture(t,file)
 const r=create(3,2),db=openStore(file)
 t.after(()=>{db.close();fs.rmSync(file,{force:true})})
 const room=db.load(r.id)
 room.locked=true;room.awaitingReady=true
 room.state={phase:'end',totals:[30,-10,-20],hands:[['7♠'],[],[]]}
 room.receipts=[{round:1,net:[30,-10,-20]}]
 db.save(room)
 service.tick(900002)
 assert.equal(run(host,'poll',{},900003).room,null)
 const archive=db.book(r.id)
 assert.deepEqual(archive.receipts,room.receipts)
 assert.ok(!JSON.stringify(archive).includes(room.seats[0].device))
 assert.ok(!JSON.stringify(archive).includes('7♠'))
})

test('room presence distinguishes foreground, hidden, expired and robot seats',t=>{
 const {run,host,create}=fixture(t)
 const room=create(3,1)
 assert.deepEqual(room.presence,['onScreen','open','bot'])
 assert.deepEqual(run(host,'poll',{onScreen:false},30).room.presence,['offScreen','open','bot'])
 assert.deepEqual(run(host,'poll',{onScreen:true},60).room.presence,['onScreen','open','bot'])
 const invite=run(host,'invite',{room:room.id,version:room.version,seat:1},90).invite
 const guest={}
 assert.deepEqual(run(guest,'join',{token:invite.token,seat:1,name:'May'},6100).room.presence,['offScreen','onScreen','bot'])
 assert.throws(()=>run(guest,'poll',{onScreen:'invalid'},6200))
})
