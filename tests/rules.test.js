const test=require('node:test'),a=require('node:assert/strict')
const {deck,deal,view,legal,apply,score,players,leaders}=require('../src/rules')
test('opening highest rank wins, equal ranks resolve by spades, hearts, diamonds, clubs',()=>{
 for(const [cards,winner] of [[['K♠','A♣'],1],[['A♥','A♠'],1],[['K♥','K♦'],0],[['8♣','8♦'],1]])
  a.deepEqual(leaders([0,1],cards),[winner])
})
test('opening winner deals and leads, then the dealer wraps around the table',()=>{
 let s=deal(deck,null,3)
 for(const dealer of [3,0,1,2]){
  a.equal(s.dealer,dealer);a.equal(s.seat,dealer)
  a.equal(s.hands[dealer][0],deck[0])
  if(s.round<4)s=deal(deck,{...s,phase:'end'})
 }
 a.throws(()=>deal(deck,{...s,phase:'end'}))
})
test('reject invalid opening seats',()=>{
 for(const first of [4,-1,1.5,'2',null])a.throws(()=>deal(deck,null,first))
})
const moves=s=>legal(view(s,s.seat))
for(const n of [3,4])test(n+' seats can show the dealt pair once before their own first pick only',()=>{
 const {scoring}=require('../src/rules'),cards=[...deck],show={type:'reveal'}
 for(const [i,c] of [[1,'Q♠'],[1+n,'2♣']]){
  const j=cards.indexOf(c)
  ;[cards[i],cards[j]]=[c,cards[i]]
 }
 function pass(s){return apply(apply(s,{type:'draw'}),{type:'discard',card:s.stock.at(-1)})}
 a.throws(()=>apply(pass(deal(cards,null,n-1,n===3?scoring.winOnly():scoring.defaults,n)),show),/Illegal/)
 const start=deal(cards,null,n-1,scoring.sharedDefaults,n)
 a.throws(()=>apply(start,show),/Illegal/)
 const next=pass(start),shown=apply(next,show)
 a.deepEqual({...shown,events:[]},next)
 a.deepEqual(score(shown),score(next))
 a.deepEqual(scoring.receipt(shown).net,n===3?[100,-50,-50]:[150,-50,-50,-50])
 a.throws(()=>apply(shown,show),/Illegal/)
 for(const order of [undefined,[0,...Array.from({length:n-1},(_,i)=>n-1-i)]]){
  const first=structuredClone(start)
  first.order=order
  const holder=require('../src/rules').offset(first,first.dealer)
  ;[first.hands[holder],first.hands[0]]=[first.hands[0],first.hands[holder]]
  let lap=apply(pass(first),show)
  const revealSeat=lap.seat
  for(let j=0;j<n;j++){
   a.ok(!view(lap,0).pairExpired)
   const card=lap.stock.at(-1)
   lap=apply(lap,{type:'draw'})
   a.ok(!view(lap,0).pairExpired,'visible through the last draw')
   lap=apply(lap,{type:'discard',card})
  }
  a.equal(lap.seat,revealSeat)
  a.equal(view(lap,0).pairExpired,true,'expires before the next draw')
  a.equal(view(lap,revealSeat).canReveal,false)
  a.equal(view(apply(lap,{type:'draw'}),0).pairExpired,true)
  a.equal(scoring.receipt(lap).transfers.filter(x=>x.kind==='reveal').length,n-1)
 }
 a.throws(()=>apply(apply(next,{type:'draw'}),show),/Illegal/)
 let late=next
 for(let i=0;i<n;i++)late=pass(late)
 a.throws(()=>apply(late,show),/Illegal/)
})
test('revealing leaves dark play and later public awards intact and pickup closes eligibility',()=>{
 const {scoring}=require('../src/rules'),show={type:'reveal'}
 const s=deal(deck,null,0,scoring.sharedDefaults)
 s.hands[0]=['2♣','Q♠','4♣','6♦'];s.head='3♣';s.discard=[s.head]
 const take={type:'take',index:0,cards:['2♣','3♣','4♣']}
 const picked=apply(s,take)
 a.throws(()=>apply(picked,show),/Illegal/)
 const other={...s,hands:[['2♣','Q♠','4♣','5♣','6♦'],...s.hands.slice(1)]}
 let late=apply(other,{...take,cards:['3♣','4♣','5♣']})
 late=apply(late,{type:'discard',card:'6♦'})
 for(let i=1;i<4;i++)late=apply(apply(late,{type:'draw'}),{type:'discard',card:late.stock.at(-1)})
 a.throws(()=>apply(late,show),/Illegal/)
 const played=apply(apply(s,show),take)
 a.equal(played.wasDark,true)
 a.deepEqual(scoring.receipt(played).net,[450,-150,-150,-150])
})
const go=(s,type,check=()=>true)=>apply(s,moves(s).find(x=>x.type===type&&check(x)))
const state=(cards,discard=[],phase='pick')=>({...deal(deck),hands:[cards,[],[],[]],discard,phase})
test('deal and private hands',()=>{
 const s=deal(deck);a.equal(s.stock.length,23);a.equal(s.discard.length,1)
 a.deepEqual(s.hands.map(h=>h.length),[7,7,7,7])
 a.equal(new Set([...s.stock,...s.discard,...s.hands.flat()]).size,52)
 a.equal(view(s,0).hands,undefined);a.throws(()=>apply(s,{type:'knock'}))
})
test('claim with at least one held card and newer discards, choose among groups',()=>{
 const hand=go(state(['A♠','8♦'],['Q♠','J♥','K♦','K♠']),'take')
 a.deepEqual(hand.groups[0].cards,['Q♠','K♠','A♠'])
 a.deepEqual(hand.hands[0],['8♦','J♥','K♦'])
 a.equal(moves(state(['3♣'],['Q♠','K♠','A♠'])).length,1)
 a.equal(moves(state(['A♠'],['Q♠','K♠'])).length,1)
 let s=state(['5♥','7♥','6♣','6♦','K♣'],['6♥','9♥'])
 a.equal(moves(s).filter(x=>x.type==='take').length,2)
 s=go(s,'take');a.ok(s.hands[0].includes('9♥'));a.equal(s.discard.length,0)
})
test('only valid groups with a discard reserved',()=>{
 const open=hand=>({...state(hand,[],'play'),groups:[{cards:['6♦','7♦','8♦'],owners:[0,0,0],opener:0}]})
 for(const h of [['A♥','2♥','3♥','J♠'],['4♥','5♥','6♣','7♥'],['Q♥','K♥','A♥']])
 a.ok(!moves(open(h)).some(x=>x.type==='meld'))
 a.ok(go(open(['Q♥','K♥','A♥','2♠']),'meld'))
})
test('layoffs credit contributor after opening',()=>{
 let s=state(['8♥','9♣','4♠','4♥','4♦','2♦'],['4♣'])
 s.groups=[{cards:['5♥','6♥','7♥'],owners:[1,1,1]},{cards:['9♠','9♥','9♦'],owners:[2,2,2]}]
 a.ok(!moves({...s,phase:'play'}).some(x=>x.type==='add'))
 s=go(s,'take',x=>x.cards.length===4);s=go(go(s,'add'),'add')
 a.deepEqual(score(s),[25,15,15,0])
})
test('opening seat survives three additions to low end',()=>{
 let s=state(['5♥','6♥','2♣'],['7♥'])
 s=go(s,'take');s.seat=1;s.hands[1]=['2♥','3♥','4♥','J♣']
 s.groups.push({cards:['9♠','9♥','9♦'],owners:[1,1,1],opener:1})
 for(let i=0;i<3;i++)s=go(s,'add')
 a.equal(s.groups[0].opener,0)
})
test('sample knock beats stock exhaustion, tied match',()=>{
 let s=state(['2♣','3♣','4♣','Q♥','Q♦','8♦','K♣'],['Q♠','9♦','10♦'])
 s=go(go(go(s,'take'),'meld'),'meld');s.stock=[]
 s=go(s,'knock');a.equal(s.totals[0],200);a.throws(()=>go(s,'knock'))
 let t=state(['3♦']);t.stock=['K♣'];t.round=4;t.totals=[5,0,0,0]
 t=go(go(t,'draw'),'discard',x=>x.card==='K♣')
 a.deepEqual(players(t),[0,1,2,3]);a.equal(t.phase,'end')
})
