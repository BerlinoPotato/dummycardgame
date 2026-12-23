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

const opening={cards:['2♦','3♦','4♦'],owners:[0,0,0],opener:0}
test('protect an open-ended run until time runs short or both ends are blocked',()=>{
 const v=play('5♥ 6♥ 7♥ 3♣ 9♠ 10♠ 6♦ K♦','10♦',{groups:[opening]})
 a.equal(choose(v).type,'discard')
 a.equal(choose({...v,remaining:1}).type,'meld')
 const blocked=[group('4♠ 4♥ 4♣'),group('8♠ 8♥ 8♣')]
 a.equal(choose({...v,groups:[opening,...blocked]}).type,'meld')
 a.equal(choose(play('7♣ 7♦ 7♠ 7♥ 4♠ 9♣ 10♣ K♦','10♦',{groups:[opening]})).cards.length,4)
})

test('prioritize paid Speto melds and show the pair only for a reward',()=>{
 const v=play('2♣ Q♠ 3♣ 4♣ 6♥ 8♦ K♦','10♦',{groups:[opening]})
 a.equal(choose(v).type,'meld')
 const pick={...v,groups:[],phase:'pick',canReveal:true}
 a.equal(choose(pick).type,'reveal')
 a.equal(choose({...pick,prices:{...prices,reveal:0}}).type,'draw')
})

test('pair advice weighs the guaranteed reward against unfinished groups',()=>{
 const pick=(h,d='7♥',reveal=25)=>play(h,d,{phase:'pick',canReveal:true,prices:{...prices,reveal}})
 const weak='2♣ 3♣ 8♦ 9♥ J♠ Q♠ 6♦'
 a.notEqual(choose(pick(weak)).type,'reveal')
 a.equal(choose.pairAdvice({...pick(weak),prices}).show,false)
 a.equal(choose(pick(weak,'7♥',100)).type,'reveal')
 const ready='2♣ 3♣ 4♣ Q♠ Q♥ Q♦ 8♦'
 a.equal(choose(pick(ready)).type,'reveal')
 a.notEqual(choose(pick(ready,'7♥',0)).type,'reveal')
 a.equal(choose(pick('2♣ 3♣ 5♦ Q♠ Q♥ Q♦ 8♦','4♣')).type,'reveal')
})
test('winning plans expose the paid Speto and still knock',()=>{
 const v=play('Q♠ J♠ 10♠ 9♠')
 a.deepEqual(choose(v),{type:'turn',moves:[{type:'meld',cards:['10♠','J♠','Q♠']},{type:'knock'}]})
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
 a.equal(choose(v).moves[0].cards.length,3)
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

for(const [special,pile,win,safe] of [
 ['Q♠','K♠ 9♣','A♠','K♥'],['2♣','3♣ 9♦','4♣','3♥']
])test('only the known last '+special+' can complete a pickup',()=>{
 const v=play(win+' '+safe,pile,{counts:[2,1,7],spetoPickups:{[special]:1}})
 a.deepEqual(choose(v),{type:'discard',card:safe})
 a.equal(choose.risks(v,win).close,true)
 a.equal(choose.risks(v,safe).feed,0)
})

test('an old reveal no longer identifies the last card after the queen leaves',()=>{
 const v=play('A♠ K♥','K♠ 9♣',{counts:[2,1,7],revealed:{seat:1,cards:['Q♠','2♣']},
  groups:[group('2♣ 2♥ 2♦')]})
 a.equal(choose.risks(v,'K♥').close,false)
 for(const change of [{groups:[...v.groups,group('Q♠ Q♥ Q♦')]},
  {head:'Q♠',discard:['Q♠',...v.discard]},{spetoPickups:{'Q♠':2}},{hand:['Q♠','K♥']}]){
  a.equal(choose.risks({...v,...change},'K♥').close,true)
 }
 a.equal(choose.risks({...v,discard:['K♠','K♦','9♣']},'K♥').full,true)
})

test('a separate Head pickup does not turn a speculative closing set into a Head finish',()=>{
 const v=play('7♥ 5♦','5♥ 5♠ 7♣ 9♦',{counts:[2,1,7]})
 // 7♥ can close with 7♣ or assist the deeper Head. Only 5♦ incurs a full fine.
 a.deepEqual(choose(v),{type:'discard',card:'7♥'})
})

const own=cards=>({...group(cards),owners:cards.split(' ').map(()=>0),opener:0})
for(const [run,bridge,end,extended,blocked] of [
 ['7♠ 8♠ 9♠','10♠','J♠','7♠ 8♠ 9♠ 10♠','Q♠ Q♥ Q♦'],
 ['5♣ 6♣ 7♣','4♣','3♣','4♣ 5♣ 6♣ 7♣','2♣ 2♥ 2♦']
]){
 const v=play(bridge+' '+end+' A♦ 5♥','9♦',{groups:[own(run)]})
 test(run+' keeps both optional cards while there is time',()=>{
  a.deepEqual(choose(v),{type:'discard',card:'A♦'})
 })
 test(run+' retains a ready extension chain over an unmade pair',()=>{
  const move=choose({...v,hand:[bridge,end,'5♦','6♦']})
  a.equal(move.type,'discard')
  a.ok(['5♦','6♦'].includes(move.card))
 })
 test(run+' sheds only the safe bridge under stock pressure',()=>{
  a.deepEqual(choose({...v,remaining:2}),{type:'add',card:bridge,index:0})
 })
 const linked=play(end+' A♦ 5♥','9♦',{groups:[own(extended)],remaining:2})
 test(run+' skips cover risk when the table disabled Speto awards',()=>{
  a.deepEqual(choose({...linked,prices:{...prices,publicSpeto:0}}),{type:'add',card:end,index:0})
 })
 test(run+' protects the live Speto even late',()=>{
  a.deepEqual(choose(linked),{type:'discard',card:'A♦'})
 })
 test(run+' allows blocked Spetos and the last play before scoring',()=>{
  for(const turn of [{...linked,groups:[...linked.groups,group(blocked)]},{...linked,remaining:0}]){
   a.deepEqual(choose(turn),{type:'add',card:end,index:0})
  }
 })
 test(run+' uses both extensions for an immediate finish',()=>{
  a.deepEqual(choose({...v,hand:[bridge,end,'A♦'],counts:[3,7,7,7]}),{type:'add',card:bridge,index:0})
  a.deepEqual(choose({...linked,hand:[end,'A♦'],counts:[2,7,7,7]}),{type:'add',card:end,index:0})
 })
}
test('a later short seat deters ordinary extensions, paid melds and pickups',()=>{
 const danger={counts:[5,7,2],remaining:2}
 const v=play('8♥ A♦ 5♠ K♣ 3♠','9♦',{...danger,groups:[own('5♥ 6♥ 7♥')]})
 a.equal(choose(v).type,'discard')
 a.equal(choose(play('Q♠ Q♥ Q♦ A♦ 5♠','9♦',danger)).type,'discard')
 a.equal(choose(play('Q♠ Q♥ K♦ A♦ 5♠','Q♦',{...danger,phase:'pick'})).type,'draw')
})
test('accept a link fine over feeding a likely winning pickup',()=>{
 const v=play('A♠ J♥','7♥ K♠ 9♣',{counts:[2,1,7],groups:[group('8♥ 9♥ 10♥')],spetoPickups:{'Q♠':1}})
 a.deepEqual(choose(v),{type:'discard',card:'J♥'})
})
test('avoid feeding a two-card finish even at the cost of a fine',()=>{
 const v=play('A♠ J♥','7♥ K♠',{counts:[2,2,7],groups:[group('8♥ 9♥ 10♥')]})
 a.deepEqual(choose(v),{type:'discard',card:'J♥'})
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

for(const [cards,card] of [[['Q♥','Q♦','Q♣'],'Q♠'],[['2♥','2♦','2♠'],'2♣']]){
 test('avoid unsecured '+card+' exposure without consulting hidden cards',()=>{
  const s=R.deal(R.deck,null,0,R.scoring.sharedDefaults)
  Object.assign(s,{phase:'play',seat:0,head:'A♦',discard:['A♦'],stock:['6♣','5♠','9♦','8♣','4♣'],groups:[{cards:['8♥','8♦','8♣'],owners:[0,0,0],opener:0}],hands:[[...cards,'9♠','5♥','7♣'],[card,'6♥','7♥','8♠'],['3♥','4♥','K♣','10♦'],['K♦','J♦','6♦','10♠']]})
  const play=()=>choose(R.view(s,0))
  const move=play()
  a.equal(move.type,'discard')
  ;[s.hands[1][0],s.hands[2][0]]=[s.hands[2][0],s.hands[1][0]]
  a.deepEqual(play(),move)
  s.hands[0]=[...cards,'9♠']
  a.equal(play().type,'meld')
  s.hands[0].push('5♥','7♣')
  s.hands[2][0]='A♣'
  s.groups.push({cards:card==='Q♠'?['10♠','J♠',card]:[card,'3♣','4♣'],owners:[1,1,1],opener:1})
  a.equal(play().type,'meld')
 })
}
