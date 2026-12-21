const test=require('node:test'),a=require('node:assert/strict'),R=require('../src/rules')
const start=()=>R.deal(R.deck,null,0,R.scoring.defaults)
const group=(cards,i)=>({cards,opener:i,owners:cards.map(()=>i)})
function play(s,type,card){
 return R.apply(s,R.legal(R.view(s,s.seat)).find(x=>x.type===type&&(!card||x.card===card||x.cards?.includes(card))))
}
function shared(count=4){
 a.ok(R.scoring.valid(R.scoring.sharedDefaults))
 return R.deal(R.deck,null,0,R.scoring.sharedDefaults,count)
}
for(const [count,shares] of [[3,100],[4,150]]){
 test(count+' seats cover both awards only on the actual pickup, independent of fines',()=>{
  let s=shared(count)
  s.head='2♣';s.discard=['2♣'];s.phase='play'
  s.hands[0]=['3♣','7♥'];s.hands[1]=['4♣','A♥']
  s=play(s,'discard','3♣')
  a.deepEqual(s.events,[])
  s=play(s,'take')
  s.prices.stack=false
  const r=R.scoring.receipt(s)
  a.deepEqual(r.transfers.map(e=>[e.kind,e.from,e.to,e.amount,e.cover,e.waived]),[
   ['publicHead',0,1,shares,'3♣',false],['publicSpeto',0,1,shares,'3♣',false]])
  a.equal(r.scores[1],95)
  a.equal(r.net.reduce((n,v)=>n+v),0)
  s.prices.publicHead=0;s.prices.publicSpeto=10
  a.deepEqual(R.score(s),r.scores)
  a.equal(R.scoring.receipt(s).net[1],10*(count-1))
 })
 test(count+' seats pay a losing linker and leave the original contributor intact',()=>{
  let s=shared(count)
  s.hands=[[],[],['6♥'],['6♦']].slice(0,count)
  s.head='3♣';s.discard=['3♣'];s.hands[0]=['4♣','5♣','9♦','6♣']
  s.stock=['K♦']
  s.hands[1]=['2♣','A♥'];s.groups=[group(['7♠','8♠','9♠'],1)]
  s=play(s,'take');s=play(s,'discard','9♦');s=play(s,'draw');s=play(s,'add','2♣')
  s=play(s,'discard','K♦')
  const r=R.scoring.receipt(s)
  a.deepEqual(r.winners,[0])
  for(const [kind,to,source] of [['publicSpeto',1,'add'],['publicHead',0,'take']]){
   const rows=r.transfers.filter(e=>e.kind===kind)
   a.equal(rows.reduce((n,e)=>n+e.amount,0),shares)
   a.ok(rows.every(e=>e.to===to&&e.from!==to&&e.source===source&&e.cover===null))
  }
  a.equal(r.net.reduce((n,v)=>n+v),0)
 })
}
test('carried Speto earns ordinary shares only on later meld, discarded Speto gets direct cover',()=>{
 let s=shared()
 s.head='5♥';s.discard=['5♥','Q♠'];s.lastDiscard={card:'Q♠',i:3}
 s.hands[0]=['4♥','6♥','Q♦','Q♣','7♣']
 const direct=play(s,'take','Q♠')
 a.deepEqual(R.scoring.receipt(direct).net,[150,0,0,-150])
 s=play(s,'take','5♥')
 a.deepEqual(R.scoring.receipt(s).net,[150,-50,-50,-50])
 s=play(s,'meld')
 a.deepEqual(R.scoring.receipt(s).net,[300,-100,-100,-100])
})
test('dark pickup, same turn, Head, speto, fool and no stacking',()=>{
 let s=start()
 s.hands[0]=['2♣','4♣','6♠','7♠','8♠','9♠','6♦']
 s.hands[1]=['3♦'];s.hands[2]=['5♦'];s.hands[3]=['7♦']
 s.groups=[group(['4♥','5♥','6♥'],2),group(['A♠','A♦','A♣'],3)]
 s.head='3♣';s.discard=['3♣'];s.lastDiscard={card:'3♣',i:3}
 for(const type of ['take','meld','knock'])s=R.apply(s,R.legal(R.view(s,0)).find(x=>x.type===type&&(type!=='meld'||x.cards.length===4)))
 const r=R.scoring.receipt(s)
 a.deepEqual(r.winners,[0]);a.equal(r.scores[0],130)
 a.deepEqual(r.net,[650,-200,-100,-350])
 s.prices.stack=false
 a.deepEqual(R.scoring.receipt(s).net,[550,-200,-100,-250])
})
test('discard charges once for full, once for link, immutable preview',()=>{
 for(const card of ['4♥','8♥']){
 const s=start();s.phase='play';s.hands[0]=[card,'A♠'];s.groups=[group(['5♥','6♥','7♥'],1)]
 s.discard=[card[0]+'♦',card[0]+'♣']
 const next=R.apply(s,{type:'discard',card})
 a.equal(s.events.length,0)
 a.deepEqual(R.scoring.receipt(next).net,[-300,100,100,100])
 next.prices.stack=false
 a.deepEqual(R.scoring.receipt(next).net,[-150,50,50,50])
 }
})
test('stock tie, held speto, suit and fifth hand',()=>{
 const s=start();s.round=4;s.phase='end';s.hands=[['2♦'],['2♥'],['Q♠'],['K♠']]
 a.deepEqual(R.scoring.receipt(s).winners,[0,1])
 a.deepEqual(R.scoring.receipt(s).net,[100,100,-300,100])
 s.hands[0]=[];s.winner=0;s.down='10♣';s.groups=[group(['3♥','4♥','5♥'],0)]
 a.equal(R.scoring.receipt(s).net[0],400)
 a.equal(R.deal(R.deck,s).round,5)
})
