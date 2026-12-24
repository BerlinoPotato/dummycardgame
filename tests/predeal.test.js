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
 const room={state:s,version:1,seats:s.hands.map(()=>({kind:'human',seen:0})),covered:s.hands.map(()=>false),turnStart:0}
 const other=viewFor(room,0,0)
 a.equal(other.head,undefined);a.equal(other.seat,0)
 const command={version:1,id:'x',action:{type:'reveal'}}
 a.throws(()=>applyCommand(room,0,command,0))
 applyCommand(room,1,command,0);applyCommand(room,1,command,0)
 a.equal(room.state.events.length,1)
 a.equal(viewFor(room,0,1).head,undefined)
 a.throws(()=>applyCommand(room,0,{version:2,id:'early',action:{type:'draw'}},1))
 tick(room,3000)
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
