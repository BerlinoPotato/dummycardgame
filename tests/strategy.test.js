const test=require('node:test'),a=require('node:assert/strict')
const choose=require('../src/bots')
const R=require('../src/rules')

const turn={seat:3,counts:[2,7,7,4],phase:'play',remaining:12,groups:[],
 hand:['Q♠','4♦','5♦','A♣'],discard:['9♦','Q♥']}

test('avoid feeding queens to the next short hand and keep the diamond pair',()=>{
 a.deepEqual(choose(turn),{type:'discard',card:'A♣'})
})

test('shed the fifty points when the next seat has time or the queen is absent',()=>{
 a.deepEqual(choose({...turn,counts:[5,2,7,4]}),{type:'discard',card:'Q♠'})
 a.deepEqual(choose({...turn,discard:['9♦']}),{type:'discard',card:'Q♠'})
})

test('a dwindling stock shifts priority to shedding points',()=>{
 const bothExposed={...turn,counts:[3,7,7,2],hand:['Q♠','A♣'],discard:['K♣','Q♥']}
 a.deepEqual(choose(bothExposed),{type:'discard',card:'A♣'})
 a.deepEqual(choose({...bothExposed,remaining:5}),{type:'discard',card:'Q♠'})
})

const prices=R.scoring.sharedDefaults
function play(cards,pile='7♥',extra={}){
 const hand=cards.split(' '),discard=pile.split(' ')
 return {seat:0,phase:'play',hand,discard,head:discard[0],prices,remaining:16,
  counts:[hand.length,7,7,7],groups:[],...extra}
}
const group=cards=>({cards:cards.split(' '),owners:[1,1,1],opener:1})

test('protect an open-ended run until time runs short or both ends are blocked',()=>{
 const v=play('5♥ 6♥ 7♥ 3♣ 9♠ 10♠ 4♦ K♦','10♦')
 a.equal(choose(v).type,'discard')
 a.equal(choose({...v,remaining:1}).type,'meld')
 const blocked=[group('4♠ 4♥ 4♣'),group('8♠ 8♥ 8♣')]
 a.equal(choose({...v,groups:blocked}).type,'meld')
 a.equal(choose(play('7♣ 7♦ 7♠ 7♥ 4♠ 9♣ 10♣ K♦','10♦')).cards.length,4)
})

test('prioritize paid Speto melds and show the pair only for a reward',()=>{
 const v=play('2♣ Q♠ 3♣ 4♣ 6♥ 8♦ K♦','10♦')
 a.equal(choose(v).type,'meld')
 const pick={...v,phase:'pick',canReveal:true}
 a.equal(choose(pick).type,'reveal')
 a.equal(choose({...pick,prices:{...prices,reveal:0}}).type,'draw')
})

test('winning plans expose the paid Speto and still knock',()=>{
 const v=play('Q♠ J♠ 10♠ 9♠')
 a.deepEqual(choose(v),{type:'meld',cards:['10♠','J♠','Q♠']})
 a.deepEqual(choose(play('Q♠')),{type:'knock'})
})

test('a carried queen moves the known assist risk without changing who showed it',()=>{
 const s={...R.deal(R.deck,null,1,prices),hands:[['K♠','5♦'],['4♥','5♥','8♦'],['2♣'],['6♦']],
  discard:['J♠','6♥','Q♠'],head:'J♠',events:[{kind:'reveal',to:2,cards:['2♣','Q♠']}]}
 const picked=R.apply(s,{type:'take',index:1,cards:['4♥','5♥','6♥']})
 const v=R.view(picked,0)
 a.equal(v.revealed.seat,2)
 a.equal(choose.risks({...v,seat:0},'K♠').speto,true)
 a.equal(choose.risks({...v,seat:1},'K♠').speto,false)
})

test('a winning partition takes precedence over a longer run or an expensive pickup',()=>{
 const v=play('3♥ 4♥ 5♥ 6♥ 6♦ 6♠ K♣','J♣')
 a.equal(choose(v).cards.length,3)
 const pick=play('3♥ 4♥ Q♦ K♦','5♥ A♦ 2♣',{phase:'pick'})
 a.deepEqual(choose(pick),{type:'take',index:0,cards:['3♥','4♥','5♥']})
})

for(const c of ['5♥','6♥','8♥','9♥','7♣','7♦','7♠']){
 test('avoid giving the 7♥ Head a matching '+c,()=>{
  const v=play(c+' 4♣ 5♣')
  a.equal(choose.risks(v,c).head,true)
  a.ok(['4♣','5♣'].includes(choose(v).card))
 })
}
test('avoid either Speto assist, including a revealed Speto held by the next player',()=>{
 for(const [c,pile] of [['J♠','7♥ Q♠'],['3♣','7♥ 2♣']]){
  const v=play(c+' 4♦ 5♦',pile)
  a.notEqual(choose(v).card,c)
  a.notEqual(choose({...v,discard:['7♥'],revealed:{seat:1,cards:['Q♠','2♣']}}).card,c)
 }
})
test('the revealed queen can bridge J♠ to K♠ only for its holder until discarded',()=>{
 const cards=['2♣','Q♠']
 const v=play('K♠ 4♦ 5♦','J♠',{revealed:{seat:2,cards}})
 const other=choose.risks(v,'K♠')
 a.equal(other.head,false)
 a.equal(other.speto,false)
 const next=choose.risks({...v,revealed:{seat:1,cards}},'K♠')
 a.equal(next.head,true)
 a.equal(next.speto,true)
 const pile=choose.risks({...v,discard:['J♠','Q♠']},'K♠')
 a.equal(pile.full,true)
 a.equal(pile.speto,true) // Q♠ K♠ A♠ with the ace in hand
})
test('no wrap, suit mismatch or use of blocked bridge cards',()=>{
 a.equal(typeof choose.risks,'function')
 for(const [card,pile] of [['A♥','2♥'],['2♥','A♥'],['9♣','7♥'],['9♥','7♥']]){
  a.equal(choose.risks(play(card+' 8♥',pile),card).head,false)
 }
})
test('break a triple to avoid full and link fines, still discard when forced',()=>{
 const v=play('9♣ 9♦ 9♠ J♥ 6♣ 3♣','7♣ 4♣ 5♣',{counts:[6,1,7,7],groups:[group('8♥ 9♥ 10♥')]})
 a.deepEqual(choose(v),{type:'discard',card:'9♦'})
 const forced={...v,hand:['J♥','6♣'],counts:[2,1,7,7]}
 a.ok(R.legal(forced).some(m=>m.card===choose(forced).card))
 a.equal(choose({...forced,hand:['J♥','4♠']}).card,'4♠')
 a.equal(choose({...forced,hand:['6♣','4♠']}).card,'4♠')
})
test('avoid giving a one-card player a pickup with one spare pile card',()=>{
 const v=play('A♠ 4♦ 5♦','7♥ K♠ 9♣',{counts:[3,1,7]})
 a.notEqual(choose(v).card,'A♠')
})

test('room robots and Suggest agree through all seven seat mixes',()=>{
 const {applyCommand,tick,viewFor}=require('../server/game')
 for(const n of [3,4])for(let humans=1;humans<=n;humans++){
  const seats=Array.from({length:n},(_,i)=>({kind:i<humans?'human':'robot',seen:0}))
  const room={seats,version:0,nextBot:0,receipts:[],covered:seats.map(()=>false),
   state:R.deal(R.deck,null,humans%n,prices,n)}
  for(let count=0;room.state.phase!=='end';count++){
   a.ok(count<150)
   const seat=room.state.seat,now=count*800
   seats.forEach(s=>s.seen=now)
   const action=choose(viewFor(room,seat,now))
   const expected=R.apply(room.state,action)
   if(seat<humans)applyCommand(room,seat,{id:String(count),version:room.version,action},now)
   else a.ok(tick(room,now))
   a.deepEqual(room.state,expected)
  }
  a.equal(room.receipts.length,1)
 }
})
