const test=require('node:test')
const assert=require('node:assert/strict')
const R=require('../src/rules')
const {applyCommand,viewFor}=require('../server/game')
const Replay=require('../src/replay')

const prices=R.scoring.sharedDefaults
const run=R.deck.slice(0,7)
function table(n=4){
 const seats=Array.from({length:n},()=>({kind:'human',seen:0,ready:true}))
 const room={seats,prices,version:0,pointsPay:true,randomSeats:true}
 play(room,{type:'start'})
 const rest=R.deck.slice(7)
 const cards=n===3?R.deck:run.flatMap(card=>[card,...rest.splice(0,3)]).concat(rest)
 room.state=R.deal(cards,null,1,prices,n,true)
 // Match the fixed deal's starter. Random public draw cards could include
 // the card used below to detect a leaked private stock draw.
 room.draws=[{seats:seats.map((_,i)=>i),cards:['3♥','A♦','5♣','7♠'].slice(0,n),leaders:[1]}]
 room.state.pointsPay=true
 return room
}
function play(room,action,id=String(room.version)){
 const me=action.type==='start'?0:room.state.seat
 return applyCommand(room,me,{id,version:room.version,action},0)
}
const draw={type:'draw'}
const finish={type:'turn',moves:[{type:'meld',cards:run},{type:'knock'}]}
test('accepted dark finish is atomic, retains private draw only for actor and scores exactly once',()=>{
 const r=table(),before=viewFor(r,0,0)
 const down=r.state.stock.at(-1)
 play(r,draw,'draw')
 const drawn=viewFor(r,0,0)
 assert.ok(!drawn.replay)
 assert.ok(!JSON.stringify(drawn).includes(down))
 assert.throws(()=>play(r,{type:'meld',cards:run}),/illegal/)
 assert.deepEqual(Replay.newSounds(before,drawn),[['draw',1]])
 assert.deepEqual(Replay.newSounds(drawn,viewFor(r,0,0)),[])
 play(r,finish,'win')
 const end=viewFor(r,0,0)
 const ack=applyCommand(r,1,{id:'win',version:1,action:finish},0)
 assert.deepEqual(ack.receipt,end.receipts[0])
 assert.deepEqual(Replay.newSounds(end,viewFor(r,0,0)),[])
 assert.deepEqual(Replay.newSounds(drawn,end).map(a=>a[0]).slice(0,2),['meld','knock'])
 assert.ok(!JSON.stringify(end.replay).includes(down))
 const frames=Replay.frames(end.replay)
 assert.equal(frames.length,3)
 assert.deepEqual(frames[0].hand,r.state.hands[0])
 assert.equal(frames[1].counts[1],8)
 assert.equal(frames[1].remaining,22)
 assert.deepEqual(frames[1].groups,[])
 assert.deepEqual(frames[2].groups[0].cards,run)
 assert.deepEqual(frames[2].net,ack.receipt.net)
 assert.ok(frames[2].charges.some(x=>x.kind==='both'&&x.amount===400))
 const actor=Replay.frames(viewFor(r,1,0).replay)
 assert.deepEqual(actor[0].hand,run)
 assert.equal(actor[1].hand.at(-1),down)
 assert.deepEqual(actor[2].hand,[])
 actor[2].groups[0].cards.pop()
 assert.deepEqual(r.state.groups[0].cards,run)
})
test('stock exhaustion keeps original seating until the next finish and never adds archived hands',t=>{
 // A random final discard can legally offer a last-chance win instead of exhaustion.
 // Pin only the deck. Keep real seat shuffling, room commands and replay recording.
 const start=R.startDeal
 t.mock.method(R,'startDeal',(_deck,...args)=>start(R.deck,...args))
 const r=table(3)
 for(let round=1;round<=2;round++){
  const originalOrder=[...r.state.order]
  const left=24
  while(r.state.phase!=='end'){
   if(r.state.phase==='pick')play(r,draw)
   play(r,{type:'discard',card:r.state.hands[r.state.seat][0]})
  }
  const v=viewFor(r,2,0),frames=Replay.frames(v.replay)
  assert.equal(frames.length,1+left*2)
  assert.equal(v.replay.round,round)
  assert.deepEqual(v.replay.order,originalOrder)
  assert.equal(frames.at(-1).remaining,0)
  assert.deepEqual(frames.at(-1).hand,r.state.hands[2])
  assert.deepEqual(frames.at(-1).net,v.receipts.at(-1).net)
  assert.ok(frames.at(-1).charges.some(x=>['win','unopened'].includes(x.kind)))
  r.seats.forEach(s=>s.ready=true)
  play(r,{type:'start'})
  if(r.state.phase==='pair')play(r,{type:'pass'})
  play(r,draw)
  const fresh=viewFor(r,2,0)
  assert.notDeepEqual(fresh.order,originalOrder)
  assert.deepEqual(fresh.replay,v.replay)
  assert.equal(r.recording.steps.length,1)
 }
})
test('missing legacy recording cannot invent a deal or publish a partial replay',()=>{
 const r=table()
 play(r,draw)
 delete r.recording
 play(r,finish)
 assert.ok(!viewFor(r,0,0).replay)
})
