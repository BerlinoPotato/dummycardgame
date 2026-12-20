const test=require('node:test'),a=require('node:assert/strict')
const {deck,deal,view,legal,apply,score,players,leaders}=require('../src/rules')
test('opening draws use rank, keep tied aces and resolve only the remaining seats',()=>{
 const tied=leaders([0,1,2,3],['Q♠','A♥','K♦','A♠'])
 a.deepEqual(tied,[1,3])
 a.deepEqual(leaders(tied,['2♣','3♦']),[3])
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
 for(const h of [['A♥','2♥','3♥','J♠'],['4♥','5♥','6♣','7♥'],['Q♥','K♥','A♥']])
 a.ok(!moves(state(h,[],'play')).some(x=>x.type==='meld'))
 a.ok(go(state(['Q♥','K♥','A♥','2♠'],[],'play'),'meld'))
})
test('layoffs credit contributor after opening',()=>{
 let s=state(['8♥','9♣','4♠','4♥','4♦','4♣','2♦'],[],'play')
 s.groups=[{cards:['5♥','6♥','7♥'],owners:[1,1,1]},{cards:['9♠','9♥','9♦'],owners:[2,2,2]}]
 a.ok(!moves(s).some(x=>x.type==='add'))
 s=go(s,'meld',x=>x.cards.length===4);s=go(go(s,'add'),'add')
 a.deepEqual(score(s),[25,15,15,0])
})
test('opening seat survives three additions to low end',()=>{
 let s=state(['5♥','6♥','7♥','2♣'],[],'play')
 s=go(s,'meld');s.seat=1;s.hands[1]=['2♥','3♥','4♥','J♣']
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
