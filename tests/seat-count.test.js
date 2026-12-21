const test=require('node:test'),a=require('node:assert/strict')
const R=require('../src/rules'),choose=require('../src/bots')
const rates={win:30,head:0,full:0,link:0,assist:0,speto:0,fool:0,hold:0,dark:1,both:1,suit:1,darkSuit:1,stack:true}

for(const [n,size,stock] of [[3,9,24],[4,7,23]])for(let first=0;first<n;first++){
 test(n+' seats from '+first+' deal once, rotate robots and settle only active seats',()=>{
  let s=R.deal(R.deck,null,first,n===3?rates:R.scoring.defaults,n)
  a.equal(s.hands.length,n)
  a.equal(s.seat,first)
  a.equal(s.hands[first][0],R.deck[0])
  a.ok(s.hands.every(h=>h.length===size))
  a.equal(s.stock.length,stock)
  a.deepEqual(s.discard,[s.head])
  a.equal(new Set([...s.hands.flat(),...s.stock,s.head]).size,52)
  for(let step=0;s.phase!=='end';step++){
   a.ok(step<300)
   const seat=s.seat
   const move=choose(R.view(s,seat))
   s=R.apply(s,move)
   if(s.phase==='pick')a.equal(s.seat,(seat+1)%n)
  }
  const r=R.scoring.receipt(s)
  for(const list of [s.totals,r.lines,r.net,r.scores])a.equal(list.length,n)
  a.equal(r.net.reduce((x,y)=>x+y),0)
  a.ok(r.transfers.every(t=>t.from<n&&t.to<n))
  const next=R.deal(R.deck,s,undefined,undefined,n)
  a.equal(next.seat,(first+1)%n)
  a.deepEqual(next.totals,s.totals)
 })
}

test('three-seat pickup wraps from seat two and charges only the base win',()=>{
 let s=R.deal(R.deck,null,2,rates,3)
 s.hands=[['3♣','4♣','A♣'],['Q♠'],['2♣','5♥']]
 s.phase='play'
 s=R.apply(s,{type:'discard',card:'2♣'})
 a.equal(s.seat,0)
 s=R.apply(s,R.legal(R.view(s,0)).find(m=>m.type==='take'&&m.index===1))
 s=R.apply(s,{type:'knock'})
 a.equal(s.winningPickup.i,2)
 a.ok(s.events.some(e=>e.kind==='speto'&&e.from===2))
 const r=R.scoring.receipt(s)
 a.deepEqual(r.net,[60,-30,-30])
 a.deepEqual(r.transfers.map(t=>t.kind),['win','win'])
})
test('seat count, first seat, roster and three-seat rates are validated',()=>{
 for(const n of [2,5,3.5,'3',null])a.throws(()=>R.deal(R.deck,null,0,rates,n))
 a.throws(()=>R.deal(R.deck,null,3,rates,3))
 a.throws(()=>R.deal(R.deck,{...R.deal(R.deck),phase:'end'},0,rates,3))
 for(const p of [R.scoring.defaults,{...rates,hold:10},{...rates,dark:2}])a.throws(()=>R.deal(R.deck,null,0,p,3))
 a.deepEqual(R.deal(R.deck,null,0,undefined,3).prices,{...rates,win:50})
 a.deepEqual(R.scoring.winOnly(30),rates)
})
test('last robot avoids a risky discard when seat zero has two left',()=>{
 const v={seat:2,hand:['2♠','10♠'],groups:[],discard:[],remaining:8,phase:'play'}
 a.equal(choose({...v,counts:[7,7,2]}).card,'10♠')
 a.equal(choose({...v,counts:[2,7,2]}).card,'2♠')
})
