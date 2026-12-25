const test=require('node:test'),a=require('node:assert/strict')
const R=require('../src/rules'),S=require('../src/session'),Replay=require('../src/replay'),choose=require('../src/bots')
const {viewFor,applyCommand,tick}=require('../server/game')
function deck(n){
 const d=R.deck.filter(c=>!['Q♠','2♣'].includes(c))
 d.splice(1,0,'Q♠');d.splice(n+1,0,'2♣')
 return d
}
for(const n of [3,4])test(n+' seats decide before the starter sees the Head',()=>{
 const prices={...R.scoring.sharedDefaults,reveal:100}
 const s=R.startDeal(deck(n),null,0,prices,n)
 a.equal(s.phase,'pair');a.equal(s.seat,1)
 for(let i=0;i<n;i++){
  const v=R.view(s,i)
  a.equal(v.head,undefined);a.deepEqual(v.discard,[])
  a.deepEqual(R.legal(v).map(x=>x.type),i===1?['pass','reveal']:[])
 }
 a.throws(()=>R.apply(s,{type:'draw'}),/Illegal/)
 let room={state:s,version:1,seats:s.hands.map(()=>({kind:'human',seen:0})),covered:s.hands.map(()=>false),turnStart:0}
 const other=viewFor(room,0,0)
 a.equal(other.head,undefined);a.equal(other.seat,0)
 const command={version:1,id:'x',action:{type:'reveal'}}
 a.throws(()=>applyCommand(room,0,command,0))
 applyCommand(room,1,command,0);applyCommand(room,1,command,0)
 a.equal(room.state.events.length,1)
 a.equal(viewFor(room,0,1).head,undefined)
 a.throws(()=>applyCommand(room,0,{version:2,id:'early',action:{type:'draw'}},1))
 a.equal(tick(room,90000),false)
 for(let i=0;i<n;i++){
  room=structuredClone(room)
  const v=viewFor(room,i,90000)
  a.equal(v.head,undefined);a.deepEqual(v.discard,[])
  a.equal(v.pendingAck,true)
  const ack={version:room.version,id:'seen',action:{type:'ack'}}
  applyCommand(room,i,ack,90000);applyCommand(room,i,ack,90000)
  a.equal(viewFor(room,i,90000).pendingAck,false)
  a.throws(()=>applyCommand(room,i,{...ack,id:'dup',version:room.version},90000))
 }
 a.equal(viewFor(room,0,3000).head,s.head)
 a.equal(room.state.seat,0)
 a.deepEqual(R.scoring.receipt(room.state).transfers.filter(x=>x.kind==='reveal').map(x=>x.amount),Array(n-1).fill(100))
 const frames=Replay.frames(Replay.project(room.recording,0))
 a.deepEqual(frames.map(f=>f.discard),[[],[],[s.head]])
 const pass=R.apply(s,{type:'pass'}),book={}
 a.deepEqual(Replay.record(book,s,{type:'pass'},pass),[])
 a.equal(pass.seat,0);a.deepEqual(pass.discard,[s.head]);a.deepEqual(pass.events,[])
 a.throws(()=>R.apply(pass,{type:'reveal'}))
 s.prices.reveal=0
 a.equal(choose(R.view(s,1)).type,'pass')
 room.state=s;room.covered[1]=true;room.nextBot=0
 a.ok(tick(room,4000));a.equal(room.state.seat,0);a.deepEqual(room.state.events,[])
})
test('restore pending and resolved non-starter, skip a split pair',()=>{
 const data={locale:'th'},store={setItem(k,v){this.v=v},getItem(){return this.v}}
 S.start(data,deck(4),0,R.scoring.sharedDefaults,[])
 a.equal(data.state.phase,'pair')
 S.save(store,data);a.deepEqual(S.restore(store),data)
 data.state=R.apply(data.state,{type:'reveal'})
 S.save(store,data);a.deepEqual(S.restore(store),data)
 a.equal(R.startDeal(R.deck,null,0,R.scoring.sharedDefaults).phase,'pick')
})

test('a private decision cannot be batched with the starter’s turn',()=>{
 const d=deck(4)
 for(const [idx,c] of [[0,'5♥'],[4,'6♥'],[8,'10♣'],[28,'7♥']]){
  const pos=d.indexOf(c)
  ;[d[idx],d[pos]]=[d[pos],d[idx]]
 }
 const s=R.startDeal(d,null,0,R.scoring.sharedDefaults)
 const moves=[{type:'take',index:0,cards:['5♥','6♥','7♥']},{type:'discard',card:'10♣'}]
 a.equal(R.applyTurn(R.apply(s,{type:'pass'}),moves).seat,1)
 for(const type of ['pass','reveal']){
  a.throws(()=>R.apply(s,{type:'turn',moves:[{type},...moves]}),/Illegal/)
 }
})

test('temporary timeout coverage never identifies a private pass or takes a future turn',()=>{
 const s=R.startDeal(deck(4),null,0,{...R.scoring.sharedDefaults,reveal:0})
 let room={state:s,auto:true,version:0,seats:s.hands.map((_,i)=>({kind:'human',seen:i===1?0:60000})),
  covered:[false,false,false,false],turnStart:0}
 a.ok(tick(room,60001))
 const waiting=viewFor(room,2,60001)
 a.deepEqual(waiting.covered,[false,false,false,false])
 a.equal(waiting.actingRobot,false)
 a.ok(tick(room,61000))
 const v=viewFor(room,2,61000)
 a.equal(v.phase,'pick');a.equal(v.seat,0)
 a.deepEqual(v.covered,[false,false,false,false])
 a.deepEqual(v.sounds,[])
 a.equal(v.revealed,null)
})

test('robots observe immediately while simultaneous human responses stay private',()=>{
 const s=R.startDeal(deck(4),null,0,R.scoring.sharedDefaults)
 const room={state:s,version:1,seats:s.hands.map((_,i)=>({kind:i>1?'robot':'human',seen:0})),covered:s.hands.map(()=>false),turnStart:0}
 applyCommand(room,1,{id:'show',version:1,action:{type:'reveal'}},0)
 a.equal(viewFor(room,0,0).waitingCount,2)
 a.equal(viewFor(room,3,0).pendingAck,false)
 applyCommand(room,0,{id:'first',version:2,action:{type:'ack'}},100)
 a.deepEqual(viewFor(room,0,100).discard,[])
 applyCommand(room,1,{id:'second',version:2,action:{type:'ack'}},100)
 a.deepEqual(viewFor(room,0,100).discard,[s.head])
 a.equal(room.version,4)
})
