const test=require('node:test'),assert=require('node:assert/strict')
const R=require('../src/rules')
const solve=require('../src/finish')
function plans(hand,groups=[],phase='play'){
 const s=R.deal(R.deck)
 s.groups=groups.map((g,i)=>({cards:g.split(' '),owners:g.split(' ').map(()=>i+1),opener:i+1}))
 s.hands[0]=hand.split(' ');s.phase=phase
 const v=R.view(s,0),before=structuredClone(v)
 const paths=solve(v)
 assert.deepEqual(v,before)
 for(const {card,steps} of paths){
  const p=R.applyTurn(s,[...steps,{type:'knock'}])
  assert.deepEqual(p.hands[0],[])
  assert.equal(p.down,card)
  assert.equal(p.winner,0)
 }
 return paths.map(p=>p.card).sort()
}
test('enumerates distinct closers without spending the last card',()=>{
 assert.deepEqual(plans('4♣ 5♣ 6♣ 7♣'),['4♣','7♣'])
 assert.deepEqual(plans('K♠'),['K♠'])
 assert.deepEqual(plans('K♠',[],'pick'),[])
 assert.deepEqual(plans('4♣ 5♣ 6♣'),[])
})
test('must open before linking, including chains at both ends',()=>{
 assert.deepEqual(plans('8♥ 9♥ A♠',['5♥ 6♥ 7♥']),[])
 assert.deepEqual(plans('8♥ 9♥ 4♥ 3♥ 2♠ 2♣ 2♦ A♠',['5♥ 6♥ 7♥']),['A♠'])
})
test('finds a disjoint cover when candidate groups overlap',()=>{
 assert.deepEqual(plans('3♥ 4♥ 5♥ 5♦ 5♣ 5♠ J♦'),['J♦'])
 assert.deepEqual(plans('3♥ 4♥ 5♥ 5♦ 5♣ J♦'),[])
 assert.deepEqual(plans('2♣ 2♦ 2♠ 8♥ 9♥ Q♣',['5♥ 6♥ 7♥','8♠ 8♣ 8♦']),['Q♣'])
})
