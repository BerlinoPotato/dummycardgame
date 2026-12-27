const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const R=require('../src/rules')
const {openRooms}=require('../server/rooms')
const {openStore}=require('../server/store')
const {listen}=require('../server/http')
const {applyCommand,viewFor,tick}=require('../server/game')

function play(r,i,type,now=0,extra={}){
 return applyCommand(r,i,{version:r.version,id:'id'+r.version,action:{type,...extra}},now)
}
function table(count=3){
 const prices=count===3?R.scoring.winOnly():R.scoring.defaults
 const seats=Array.from({length:count},()=>({kind:'human',ready:true,seen:0}))
 const r={seats,prices,version:0}
 play(r,0,'start')
 r.state=R.deal(R.deck,null,1,prices,count)
 return r
}
test('room projects public Speto link evidence and retries a winning turn once',()=>{
 const r=table(),s=r.state
 s.prices=r.prices={...R.scoring.sharedDefaults}
 s.phase='play';s.turn=1;s.head='A♥';s.discard=[s.head]
 s.groups=[['8♠','9♠','10♠'],['4♥','5♥','6♥']].map((cards,i)=>({cards,opener:i+1,owners:cards.map(()=>i+1)}))
 s.hands=[['K♣'],['J♠','7♦','8♦'],['Q♠']];s.stock=['A♣']
 play(r,1,'add',0,{card:'J♠',index:0})
 assert.equal(viewFor(r,2,0).groups[0].spetoLink,'J♠')
 play(r,1,'discard',0,{card:'7♦'});play(r,2,'draw')
 const cmd={version:r.version,id:'finish',action:{type:'turn',moves:[{type:'add',card:'Q♠',index:0},{type:'knock'}]}}
 const ack=applyCommand(r,2,cmd,0)
 assert.deepEqual(applyCommand(r,2,cmd,0),ack)
 assert.equal(r.receipts.length,1)
 assert.deepEqual(ack.receipt.transfers.filter(t=>t.kind==='publicSpeto'),[
  {kind:'publicSpeto',from:1,to:2,amount:100,factor:2,waived:false,source:'add',card:'Q♠',cover:'J♠'}])
 assert.ok(!JSON.stringify(ack).includes('A♣'))
})
test('multiplying an ordinary room award does not imply a covered payment',()=>{
 const r=table(),s=r.state
 s.prices=r.prices={...R.scoring.sharedDefaults,darkBonuses:true}
 s.phase='play';s.turn=1;s.wasDark=true;s.head='A♥';s.discard=[s.head]
 s.hands=[['Q♠'],['2♣','3♣','4♣','8♦'],['7♥']]
 const {receipt}=play(r,1,'turn',0,{moves:[{type:'meld',cards:['2♣','3♣','4♣']},{type:'knock'}]})
 assert.deepEqual(receipt.transfers.filter(t=>t.kind==='publicSpeto').map(t=>[t.cover,t.factor]),[[null,4],[null,4]])
 assert.ok(!JSON.stringify(receipt).includes('Q♠'))
})
test('room identifies the public Speto and keeps the held Speto private',()=>{
 const r=table(),s=r.state
 s.prices=r.prices={...R.scoring.sharedDefaults}
 s.phase='play';s.turn=1;s.head='A♥';s.discard=[s.head]
 s.hands=[['Q♠'],['2♣','3♣','4♣','8♦'],['7♥']]
 const {receipt}=play(r,1,'turn',0,{moves:[{type:'meld',cards:['2♣','3♣','4♣']},{type:'knock'}]})
 assert.deepEqual(receipt.transfers.filter(t=>t.kind==='publicSpeto'),[0,2].map(from=>
  ({kind:'publicSpeto',from,to:1,amount:50,factor:1,waived:false,card:'2♣'})))
 assert.equal(receipt.transfers.filter(t=>t.kind==='hold').length,2)
 for(const c of ['Q♠','3♣','4♣','8♦'])assert.ok(!JSON.stringify(receipt).includes(c))
})
test('ready host starts a separate high-card draw and deals the configured count',()=>{
 for(const n of [3,4]){
  const r=table(n)
  delete r.state
  r.seats[1].ready=false
  assert.throws(()=>play(r,0,'start'),/ready/)
  r.seats[1].ready=true
  assert.throws(()=>play(r,1,'start'),/forbidden/)
  play(r,0,'start')
  const v=viewFor(r,0,0)
  assert.equal(v.draws.at(-1).leaders.length,1)
  assert.equal(v.draws.at(-1).leaders[0],v.first)
  assert.equal(v.seat,v.first)
  assert.equal(v.remaining,n===3?24:23)
  assert.equal(v.hand.length,n===3?9:7)
  assert.throws(()=>play(r,0,'start'))
 }
})
test('private stock draw, no stale or out-of-turn move, atomic review rollback',()=>{
 const r=table()
 assert.throws(()=>play(r,0,'draw'),/forbidden/)
 assert.throws(()=>applyCommand(r,1,{version:0,id:'stale',action:{type:'draw'}}),/stale/)
 play(r,1,'draw')
 const v=viewFor(r,0,0)
 assert.equal(v.phase,'play')
 assert.equal(v.counts[1],10)
 assert.equal(viewFor(r,1,0).wasDark,true)
 assert.equal(v.wasDark,false)
 assert.equal(v.headBonus,0)
 assert.deepEqual(v.hand,r.state.hands[0])
 assert.equal(v.stock,undefined)
 assert.equal(v.hands,undefined)
 delete v.draws
 for(const c of [...r.state.stock,...r.state.hands.slice(1).flat()])assert.ok(!JSON.stringify(v).includes(c))
 const before=structuredClone(r)
 const discard={type:'discard',card:r.state.hands[1][0]}
 for(const moves of [[],[discard,{type:'draw'}],[{type:'discard',card:v.hand[0]}]]){
  assert.throws(()=>play(r,1,'turn',0,{moves}),/illegal/)
  assert.deepEqual(r,before)
 }
 play(r,1,'turn',0,{moves:[discard]})
 assert.equal(r.state.seat,2)
})
test('absent host pauses decision, host can wait, pause, resume and cover',()=>{
 const r=table()
 tick(r,59000)
 assert.equal(viewFor(r,0,59000).deadline,60000)
 assert.throws(()=>play(r,0,'robot',59000))
 tick(r,60000)
 assert.ok(viewFor(r,0,60000).paused)
 r.seats[0].seen=60001
 assert.ok(viewFor(r,0,60001).decision)
 assert.throws(()=>play(r,2,'robot',60001),/forbidden/)
 play(r,0,'wait',60001)
 assert.equal(viewFor(r,0,60001).deadline,120001)
 r.seats[0].seen=120001
 tick(r,120001)
 play(r,0,'pause',120001)
 assert.throws(()=>play(r,1,'draw',120002),/paused/)
 play(r,0,'resume',120002)
 play(r,0,'robot',120002)
 assert.ok(viewFor(r,0,120002).actingRobot)
})
test('auto cover after draw starts at 60 seconds and reclaims only on next own turn',()=>{
 const r=table()
 r.auto=true
 play(r,1,'draw')
 tick(r,59000)
 assert.equal(viewFor(r,1,59000).covered[1],false)
 tick(r,60000)
 assert.equal(viewFor(r,1,60000).covered[1],true)
 r.seats[1].seen=60001
 assert.throws(()=>play(r,1,'discard',60001,{card:r.state.hands[1][0]}),/forbidden/)
 let time=60001
 while(r.state.seat===1&&time<80000)tick(r,time+=1000)
 assert.equal(r.state.seat,2)
 assert.equal(r.state.stock.length,23)
 for(const i of [2,0]){
  r.seats[1].seen=time
  play(r,i,'draw',time)
  play(r,i,'discard',time,{card:r.state.hands[i][0]})
 }
 assert.equal(viewFor(r,1,time).covered[1],false)
 play(r,1,'draw',time)
})
test('loopback advances robot without polling',async t=>{
 const r=table()
 r.seats[1].kind='robot'
 const server=await listen({tick:()=>tick(r,Date.now())},0)
 t.after(()=>server.close())
 for(let i=0;i<30&&r.state.phase==='pick'&&r.state.seat===1;i++)await new Promise(resolve=>setTimeout(resolve,100))
 assert.ok(r.state.turn>0)
})
for(const count of [3,4])test(count+' seats expose only the pair and preserve exactly one award on restart',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'show-')),file=path.join(dir,'rooms.db')
 t.after(()=>{fs.unlinkSync(file);fs.rmdirSync(dir)})
 const r=table(count),deck=[...R.deck]
 ;[deck[0],deck[count],deck[10],deck[39]]=[deck[10],deck[39],deck[0],deck[count]]
 r.prices=R.scoring.sharedDefaults
 r.state=R.startDeal(deck,null,1,r.prices,count)
 r.turnStart=0
 r.id='show'
 const cmd={id:'pair',version:r.version,action:{type:'reveal'}}
 function observer(room){
  const v=viewFor(room,0,0)
  delete v.draws
  assert.equal(v.canReveal,false)
  for(const c of [...room.state.stock,...room.state.hands.slice(1).flat()])
   if(!v.revealed?.cards.includes(c))assert.ok(!JSON.stringify(v).includes(c))
  return v.revealed
 }
 assert.equal(observer(r),null)
 assert.equal(viewFor(r,1,0).canReveal,true)
 assert.throws(()=>applyCommand(r,0,cmd,0),/forbidden/)
 const result=applyCommand(r,1,cmd,100)
 assert.equal(r.turnStart,100)
 const db=openStore(file)
 db.save(r);db.close()
 const reopened=openStore(file),saved=reopened.load(r.id)
 reopened.close()
 assert.deepEqual(observer(saved),{seat:1,cards:['2♣','Q♠']})
 assert.deepEqual(applyCommand(saved,1,cmd,0),result)
 assert.throws(()=>play(saved,1,'reveal'),/illegal/)
 assert.equal(viewFor(saved,0).head,undefined)
 for(let j=0;j<count;j++)play(saved,j,'ack')
 play(saved,1,'draw')
 for(let j=0;j<count;j++){
  const i=saved.state.seat
  if(j)play(saved,i,'draw')
  assert.ok(!viewFor(saved,0).pairExpired)
  play(saved,i,'discard',0,{card:saved.state.hands[i].at(-1)})
 }
 assert.equal(viewFor(saved,0).pairExpired,true)
 const again=openStore(file)
 again.save(saved)
 const resumed=again.load(saved.id)
 again.close()
 assert.equal(viewFor(resumed,1).pairExpired,true)
 assert.deepEqual(viewFor(resumed,0).revealed,{seat:1,cards:['2♣','Q♠']})
 assert.equal(R.scoring.receipt(saved.state).transfers.filter(e=>e.kind==='reveal').length,count-1)
})
test('restart, transfer after draw and retry WIN return one private balanced settlement',t=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'turns-')),file=path.join(dir,'rooms.db')
 let service=openRooms({key:'fixture',file})
 t.after(()=>{service.close();fs.unlinkSync(file);fs.rmdirSync(dir)})
 function restart(){
  service.close()
  service=openRooms({key:'fixture',file})
 }
 const run=(session,type,args={})=>service.dispatch(session,{type,...args},1)
 const host=run({admin:'fixture'},'create',{name:'Bee',title:'Friday',count:4,robots:2})
 const edit=(s,r,type,args)=>run(s,type,{room:r.id,version:r.version,...args})
 const invite=edit(host,host.room,'invite',{seat:1}).invite
 const guestProfile={playerId:crypto.randomUUID(),avatarId:'pim',pastelColor:'#ffccee',status:'See you at the table'}
 const guest=run({},'join',{token:invite.token,name:'Som',seat:1,profile:guestProfile})
 const ready=edit(host,guest.room,'ready',{ready:true}).room
 const all=edit(guest,ready,'ready',{ready:true}).room
 const started=edit(host,all,'game',{id:'begin',action:{type:'start'}}).room
 assert.throws(()=>edit(host,started,'seat',{seat:1,kind:'robot'}),/locked/)
 const db=openStore(file)
 const r=db.load(started.id)
 r.state=R.deal(R.deck,null,1,r.prices,4)
 // The independent first-player contest might otherwise show a public Q♠.
 r.draws=[{seats:[0,1,2,3],cards:['2♦','A♦','5♦','4♦'],leaders:[1]}]
 const h=R.deck.slice(0,7)
 const rest=R.deck.slice(7)
 r.state.hands=[rest.splice(0,7),h,rest.splice(0,7),rest.splice(0,7)]
 assert.ok(r.state.hands[0].includes('Q♠'))
 r.state.stock=rest.slice(1)
 db.save(r)
 db.close()
 const draw={id:'stock',action:{type:'draw'}}
 const drawn=edit(guest,started,'game',draw).room
 restart()
 assert.deepEqual(edit(guest,started,'game',draw).room,drawn)
 assert.throws(()=>edit(guest,drawn,'game',{...draw,id:'twice'}),/illegal/)
 const transfer=edit(host,drawn,'invite',{seat:1}).invite
 const next=run({},'join',{token:transfer.token,recovery:guest.recovery})
 assert.equal(run(guest,'poll').room,null)
 assert.deepEqual(next.room.game.hand,drawn.game.hand)
 const win={id:'win',action:{type:'turn',moves:[{type:'meld',cards:h},{type:'knock'}]}}
 const accepted=edit(next,next.room,'game',win)
 restart()
 const retry=edit(next,next.room,'game',win)
 assert.deepEqual(retry,accepted)
 for(const response of [accepted,retry])assert.ok(!JSON.stringify(response).includes('Q♠'))
 const persisted=openStore(file)
 const saved=persisted.load(started.id)
 persisted.close()
 assert.equal(JSON.stringify(saved).match(/"winners":/g).length,1)
 const end=run(host,'poll').room
 const {receipts}=end.game
 assert.equal(receipts.length,1)
 assert.deepEqual(receipts[0],accepted.result.receipt)
 assert.equal(receipts[0].playedAt,1)
 assert.deepEqual(receipts[0].players.map(p=>p?.name||null),['Bee','Som',null,null])
 assert.deepEqual(receipts[0].players[1],{name:'Som',...guestProfile})
 assert.equal(receipts[0].net.reduce((a,b)=>a+b,0),0)
 assert.deepEqual(receipts[0].transfers.filter(t=>t.kind==='hold'),[1,2,3].map(to=>
  ({kind:'hold',from:0,to,amount:50,factor:1,waived:false})))
 for(const transfer of receipts[0].transfers)
  assert.deepEqual(Object.keys(transfer).sort(),['amount','factor','from','kind','to','waived'])
 assert.ok(end.awaitingReady)
 assert.throws(()=>edit(host,end,'game',{id:'new',action:{type:'start'}}),/ready/)
 const again=edit(next,edit(host,end,'ready',{ready:true}).room,'ready',{ready:true}).room
 const second=edit(host,again,'game',{id:'new',action:{type:'start'}}).room
 assert.equal(second.game.dealer,2)
 assert.deepEqual(second.game.receipts,receipts)
})

test('room deal inherits points payment agreement from creation',()=>{
 for(const pointsPay of [true,undefined]){
  const r=table()
  delete r.state;r.pointsPay=pointsPay
  play(r,0,'start')
  assert.equal(r.state.pointsPay,pointsPay)
 }
})

test('public bills wait for the winning pickup and exclude private evidence and waived fines',()=>{
 const r=table(),s=r.state
 s.prices={...R.scoring.sharedDefaults,stack:false,fool:150}
 s.turn=7;s.lastDiscard={i:0,card:'5♠'}
 s.events=[{kind:'full',from:0,to:null,turn:7,cards:['5♠','5♥','5♦']}]
 const bills=()=>viewFor(r,1).bills
 assert.deepEqual(bills(),[])
 s.phase='play';s.turn++;s.pickup=s.lastDiscard;delete s.lastDiscard
 assert.deepEqual(bills(),[])
 s.phase='end';s.winner=1;s.hands=[['8♠'],[],['J♦']]
 s.events.push({kind:'fool',turn:7,from:0,to:1,cards:['5♠']})
 const rows=bills()
 assert.deepEqual(rows.map(x=>x.kind),['fool','win'])
 assert.equal(rows[0].amount,150)
 assert.ok(!JSON.stringify(rows).includes('♠'))
 assert.deepEqual(viewFor(r,2).bills,rows)
})

test('room rejects a partial stock opening atomically',()=>{
 const r=table()
 r.state.hands[1]=['5♥','6♥','7♥','K♦']
 play(r,1,'draw')
 const before=structuredClone(r)
 const meld={type:'meld',cards:['5♥','6♥','7♥']}
 assert.throws(()=>play(r,1,'turn',0,{moves:[meld,{type:'discard',card:'K♦'}]}),/illegal/)
 assert.throws(()=>play(r,1,'meld',0,{cards:meld.cards}),/illegal/)
 assert.deepEqual(r,before)
})

test('game 100 starts a fresh book once with original seats and rates',()=>{
 const r=table(4)
 r.state.phase='end';r.state.round=100;r.state.totals=[100,200,-200,-100]
 r.receipts=Array.from({length:100},(_,i)=>({round:i+1}))
 r.awaitingReady=true;r.randomSeats=false
 const settings=structuredClone(r.prices)
 r.accepted={'0:oldFinal':{round:100,version:10},'0:oldFirst':{round:1,version:3}}
 const cmd={version:r.version,id:'renew',action:{type:'start'}}
 applyCommand(r,0,cmd,10)
 applyCommand(r,0,cmd,20)
 assert.equal(r.state.round,1)
 assert.deepEqual(r.state.totals,[0,0,0,0])
 assert.deepEqual(r.state.prices,settings)
 assert.equal(r.state.randomSeats,false)
 assert.equal(r.receipts.length,0)
 assert.equal(r.archives[0].receipts.length,100)
 r.receipts.push({round:1,newBook:true})
 assert.deepEqual(applyCommand(r,0,{...cmd,id:'oldFinal'}),{version:10,receipt:{round:100}})
 assert.deepEqual(applyCommand(r,0,{...cmd,id:'oldFirst'}),{version:3,receipt:{round:1}})
})

test('room opening reveals only chosen seats and the completed draw determines the first player',()=>{
 const room={version:0,prices:R.scoring.sharedDefaults,seats:['human','human','robot'].map(kind=>({kind,ready:true,seen:0}))}
 play(room,0,'beginOpening')
 assert.equal(room.opening.cards[0],null)
 assert.equal(room.opening.cards[1],null)
 assert.ok(R.deck.includes(room.opening.cards[2]))
 assert.throws(()=>play(room,0,'start'))
 play(room,0,'openingCard')
 const card=room.opening.cards[0]
 assert.throws(()=>play(room,0,'openingCard'))
 applyCommand(room,1,{version:room.opening.revision,id:'second-seat',action:{type:'openingCard'}},100)
 const first=R.leaders([0,1,2],room.opening.cards)[0]
 assert.equal(room.opening.first,first)
 assert.throws(()=>play(room,1,'start'))
 play(room,0,'start')
 assert.equal(room.state.first,first)
 assert.equal(room.draws[0].cards[0],card)
 assert.equal(room.opening,undefined)
})

test('host can return an interrupted opening to the lobby after an absent guest times out',()=>{
 const room={version:0,prices:R.scoring.sharedDefaults,seats:['human','human','robot'].map(kind=>({kind,ready:true,seen:0}))}
 play(room,0,'beginOpening',100)
 play(room,0,'openingCard',200)
 assert.throws(()=>play(room,0,'cancelOpening',59000))
 assert.throws(()=>play(room,1,'cancelOpening',61000))
 play(room,0,'cancelOpening',61000)
 assert.equal(room.opening,undefined)
 assert.equal(room.locked,false)
 assert.deepEqual(room.seats.map(s=>s.ready),[false,false,true])
})
