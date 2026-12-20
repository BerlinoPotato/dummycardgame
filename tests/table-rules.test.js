const test=require('node:test'),a=require('node:assert/strict'),R=require('../src/rules')
const start=()=>R.deal(R.deck,null,0,R.scoring.defaults)
const group=(cards,i)=>({cards,opener:i,owners:cards.map(()=>i)})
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
