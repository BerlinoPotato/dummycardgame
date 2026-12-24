const test=require('node:test'),a=require('node:assert/strict')
const R=require('../src/rules'),Replay=require('../src/replay')
test('a private chain extends one public group atomically and leaves a discard',()=>{
 const s=R.deal(R.deck,null,0,R.scoring.sharedDefaults)
 s.phase='play';s.hands[0]=['8♥','9♥','Q♦']
 s.groups=[{cards:['5♥','6♥','7♥'],owners:[0,0,0],opener:0}]
 const play={type:'extend',index:0,cards:['8♥','9♥']}
 for(const cards of [['8♥','Q♦'],['8♥','8♥'],['9♥','8♥'],[],['8♥']])
  a.throws(()=>R.apply(s,{...play,cards}),/Illegal/)
 a.throws(()=>R.apply({...s,groups:[]},play),/Illegal/)
 const next=R.apply(s,play)
 a.deepEqual(next.hands[0],['Q♦'])
 a.deepEqual(next.groups[0].owners,[0,0,0,0,0])
 a.equal(s.groups[0].cards.length,3)
 a.throws(()=>R.apply(next,play),/Illegal/)
 const book={recording:{round:s.round,steps:[]}}
 Replay.record(book,s,play,next)
 a.deepEqual(book.recording.steps[0].moves.map(x=>x.card),['8♥','9♥'])
})
