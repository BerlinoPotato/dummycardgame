const test=require('node:test'),assert=require('node:assert/strict'),R=require('../src/rules')
function give(card){
 const start=R.deal(R.deck)
 start.phase='play'
 start.discard=[card==='4♥'?'10♣':'7♥'];start.hands=[[card,'4♣'],['5♥','6♥','A♠'],['K♥'],['8♦']]
 return R.apply(start,{type:'discard',card})
}
const play=(s,type)=>R.apply(s,R.legal(R.view(s,s.seat)).find(a=>a.type===type))
test('only the last discard used to win this turn triggers the teasing cue',()=>{
 const taken=play(give('4♥'),'take')
 assert.equal(taken.winner,null)
 const won=play(taken,'knock')
 assert.deepEqual(won.winningPickup,{i:0,card:'4♥'})
 const ignored=play(give('3♦'),'take')
 assert(!ignored.pickup)
 assert(!play(ignored,'discard').winningPickup)
 const drawn=play(give('4♥'),'draw')
 assert(!drawn.winningPickup)
})
