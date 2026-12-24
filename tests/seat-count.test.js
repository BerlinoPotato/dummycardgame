const test=require('node:test'),a=require('node:assert/strict')
const R=require('../src/rules'),choose=require('../src/bots')
const S=require('../src/session')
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
for(const [n,order] of [[3,[0,2,1]],[4,[0,3,2,1]]]){
 test(n+' seats deal and play in shuffled order, rotating the dealer by identity',()=>{
  const old=R.deal(R.deck,null,n-1,R.scoring.sharedDefaults,n,true)
  old.phase='end';old.totals=n===3?[10,15,-25]:[10,15,-25,0]
  let s=R.deal(R.deck,old,undefined,undefined,n,undefined,max=>max-1)
  a.deepEqual(s.order,order)
  a.deepEqual(s.totals,old.totals)
  a.equal(s.dealer,0)
  for(const [j,i] of order.entries()){
   a.equal(s.seat,i)
   a.equal(s.hands[i][0],R.deck[j])
   const v=R.view(s,i)
   a.deepEqual(v.order,order)
   v.order.reverse()
   s=R.apply(R.apply(s,{type:'draw'}),{type:'discard',card:v.hand[0]})
  }
  a.equal(s.seat,0)
  const next=R.deal(R.deck,{...s,phase:'end'},undefined,undefined,n)
  a.equal(next.dealer,1)
  a.notDeepEqual(next.order,order)
 })
 test(n+' seats use the shuffled predecessor for pickup and winning discard without support',()=>{
  let s=R.deal(R.deck,null,1,R.scoring.sharedDefaults,n,true)
  s.order=order;s.phase='play';s.turn=1
  s.hands=[['3♣','4♣','A♣'],['2♣','5♥'],['Q♠'],['9♥']].slice(0,n)
  s=R.apply(s,{type:'discard',card:'2♣'})
  a.equal(s.seat,0)
  s=R.apply(s,{type:'turn',moves:[{type:'take',index:1,cards:['2♣','3♣','4♣']},{type:'knock'}]})
  a.equal(s.winningPickup.i,1)
  const r=R.scoring.receipt(s)
  a.deepEqual(r.order,order)
  a.deepEqual(r.transfers.filter(e=>e.kind==='publicSpeto').map(e=>[e.from,e.to,e.amount]),Array.from({length:n-1},(_,i)=>[i+1,0,50]))
  a.ok(r.transfers.some(e=>e.kind==='fool'&&e.from===1&&e.to===0))
 })
}
test('advice evaluates the next player in shuffled order',()=>{
 const v={seat:2,hand:['2♠','10♠'],groups:[],discard:[],remaining:8,phase:'play',order:[0,2,1]}
 a.equal(choose({...v,counts:[7,2,2]}).card,'2♠')
 a.equal(choose({...v,counts:[2,7,2]}).card,'10♠')
})
test('Solo persists seating, rejects corrupt orders, and leaves fixed and old agreements unchanged',()=>{
 const data={locale:'en',aliases:['A','B','C','D']}
 const store={getItem(){return JSON.stringify(data)}}
 S.start(data,R.deck,1,R.scoring.sharedDefaults,data.aliases)
 a.equal(data.state.randomSeats,true)
 data.state.order=[0,3,2,1]
 data.state=R.apply(R.apply(data.state,{type:'draw'}),{type:'discard',card:R.deck[0]})
 a.deepEqual(S.restore(store),data)
 for(const bad of [[0,1,2,2],[0,2,1],[0,2,1,4],null,[0,1,2,3]]){
  data.state.order=bad
  a.equal(S.restore(store),null)
 }
 S.start(data,R.deck,1,R.scoring.sharedDefaults,data.aliases,false)
 const fixed=S.restore(store).state
 fixed.phase='end'
 a.deepEqual(R.deal(R.deck,fixed).order,[0,1,2,3])
 delete data.state.order;delete data.state.randomSeats
 const legacy=S.restore(store).state
 legacy.phase='end'
 a.equal(R.deal(R.deck,legacy).order,undefined)
})
test('reveal, link and covered pickup validate against the order of the hand that earned them',()=>{
 const data={locale:'th'},names=['Bee','Pim','Nok','Bank']
 const store={setItem(k,v){this.v=v},getItem(){return this.v}}
 S.start(data,R.deck,0,R.scoring.sharedDefaults,names)
 const s=data.state
 delete s.earlyPair // Existing saved hand with a turn-based reveal.
 s.order=[0,3,2,1]
 s.groups=[{cards:['8♠','9♠','10♠'],owners:[3,3,3],opener:3}]
 s.hands=[['3♣','A♦'],['3♥'],['4♣','A♣'],['Q♠','2♣','J♠','6♦']]
 s.stock=R.deck.filter(c=>![s.head,...s.hands.flat(),...s.groups[0].cards].includes(c))
 function step(action){
  data.state=R.apply(data.state,action)
  S.save(store,data)
  a.deepEqual(S.restore(store),data)
 }
 step({type:'draw'})
 step({type:'discard',card:'3♣'})
 step({type:'reveal'})
 step({type:'draw'})
 step({type:'add',card:'J♠',index:0})
 step({type:'discard',card:'2♣'})
 step({type:'take',index:1,cards:['2♣','3♣','4♣']})
 step({type:'knock'})
 a.equal(data.history[0].transfers.find(e=>e.kind==='publicSpeto').from,3)
 S.start(data,R.deck,1,R.scoring.sharedDefaults,names,false)
 S.save(store,data)
 a.deepEqual(S.restore(store),data)
 const archive=data.archives[0]
 a.deepEqual(archive.history[0].order,[0,3,2,1])
 archive.history[0].order=[0,1,2,3]
 S.save(store,data)
 a.equal(S.restore(store),null)
})
