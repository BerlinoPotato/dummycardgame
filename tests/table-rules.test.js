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
 test(count+' seats agree who receives a winning discard fine',()=>{
  let s=shared(count)
  s.phase='play';s.head='A♦';s.discard=[s.head]
  s.hands[0]=['8♥','4♣'];s.hands[1]=['6♥','7♥','3♦']
  s=play(play(play(s,'discard','8♥'),'take'),'knock')
  const receipt=()=>R.scoring.receipt(s)
  const fines=()=>receipt().transfers.filter(e=>e.kind==='fool')
  const original=receipt()
  a.deepEqual(fines().map(e=>e.to),[1])
  s.prices.foolAll=false
  a.deepEqual(receipt(),original)
  s.prices.foolAll=true
  a.deepEqual(fines().map(e=>[e.from,e.to,e.amount]),Array.from({length:count-1},(_,i)=>[0,i+1,50]))
  a.deepEqual(receipt().scores,original.scores)
  a.deepEqual(receipt().net,original.net.map((v,i)=>v+(i===0?-(count-2)*50:i===1?0:50)))
  s.events.unshift({...s.events.find(e=>e.kind==='fool'),kind:'full',to:null})
  s.prices.full=49;s.prices.stack=false
  a.ok(fines().every(e=>!e.waived))
  s.prices.full=101
  a.ok(fines().every(e=>e.waived))
  s.prices.stack=true
  a.ok(fines().every(e=>!e.waived))
  s.prices.fool=0
  a.deepEqual(fines(),[])
  a.deepEqual(receipt().winningDiscard,{from:0,card:'8♥'})
 })
 for(const [run,bridge,other,card] of [
  [['8♠','9♠','10♠'],'J♠','7♠','Q♠'],[['4♣','5♣','6♣'],'3♣','7♣','2♣']
 ])test(count+' seats charge only the player who enabled a delayed '+card+' link',()=>{
  let s=shared(count)
  s.phase='play';s.turn=1;s.head='A♦';s.discard=[s.head]
  s.groups=[group(run,2),group(['3♦','4♦','5♦'],0),group(['3♥','4♥','5♥'],1)]
  s.hands[0]=[bridge,card,'8♥','9♦']
  s.hands[1]=[other,'9♥'];s.hands[2]=['K♥']
  s.stock=['A♣','A♠']
  s=play(s,'add',bridge)
  a.deepEqual(R.scoring.receipt(s).transfers,[])
  a.deepEqual(R.scoring.receipt(play(s,'add',card)).transfers.map(e=>e.factor),Array(count-1).fill(1))
  s.hands[0].splice(0,1);s.hands[2].push(card)
  s=play(play(s,'discard','8♥'),'draw')
  s=play(s,'add',other)
  s=play(play(s,'discard','9♥'),'draw')
  const old=structuredClone(s)
  delete old.groups[0].spetoLink
  a.equal(R.scoring.receipt(play(old,'add',card)).transfers.length,count-1)
  s=play(s,'add',card)
  const r=R.scoring.receipt(s)
  a.deepEqual(r.transfers.map(e=>[e.kind,e.from,e.to,e.source,e.cover,e.amount]),
   [['publicSpeto',0,2,'add',bridge,shares]])
  a.equal(r.net.reduce((n,v)=>n+v),0)
  s.prices.publicSpeto=17
  a.equal(R.scoring.receipt(s).net[0],-17*(count-1))
 })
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
   a.ok(rows.every(e=>e.to===to&&e.from!==to&&e.source===source&&e.cover===(source==='add'?'3♣':null)))
  }
  a.equal(r.net.reduce((n,v)=>n+v),0)
 })
}
for(const [run,card] of [[['9♠','10♠','J♠'],'Q♠'],[['3♣','4♣','5♣'],'2♣']]){
 test('an original meld ending beside '+card+' covers the award on a prompt link',()=>{
  let s=shared(3)
  s.phase='play';s.turn=1;s.head='A♦';s.discard=[s.head]
  s.groups=[group(['6♥','7♥','8♥'],1),group(['5♦','6♦','7♦'],0)]
  s.hands=[[...run,'9♦','10♦'],[card,'K♥'],['J♥']]
  s.stock=['K♦','K♣']
  s=play(play(play(s,'meld'),'discard','9♦'),'draw')
  const r=R.scoring.receipt(play(s,'add',card))
  a.deepEqual(r.transfers.map(e=>[e.kind,e.from,e.to,e.cover,e.amount]),
   [['publicSpeto',0,1,card==='Q♠'?'J♠':'3♣',100]])
 })
}
test('two pending runs stay independent when one Speto goes to a set',()=>{
 let s=shared()
 s.phase='play';s.turn=1;s.head='A♦';s.discard=[s.head]
 s.groups=[group(['4♣','5♣','6♣'],0),group(['8♠','9♠','10♠'],1),group(['Q♥','Q♦','Q♣'],2)]
 s.hands=[['3♣','7♦','8♥'],['J♠','9♦','9♥'],['2♣','Q♠'],['A♣']]
 s.stock=['K♦','K♥']
 s=play(play(play(s,'add','3♣'),'discard','7♦'),'draw')
 s=play(play(play(s,'add','J♠'),'discard','9♦'),'draw')
 s=R.apply(s,{type:'add',card:'Q♠',index:2})
 s=play(s,'add','2♣')
 a.deepEqual(R.scoring.receipt(s).transfers.map(e=>[e.card,e.from,e.amount]),
  [['Q♠',0,50],['Q♠',1,50],['Q♠',3,50],['2♣',0,150]])
})
test('carried Speto earns ordinary shares only on later meld, unsupported Speto also earns ordinary shares',()=>{
 let s=shared()
 s.head='5♥';s.discard=['5♥','Q♠'];s.lastDiscard={card:'Q♠',i:3}
 s.hands[0]=['4♥','6♥','Q♦','Q♣','7♣']
 const direct=play(s,'take','Q♠')
 a.deepEqual(R.scoring.receipt(direct).net,[150,-50,-50,-50])
 s=play(s,'take','5♥')
 a.deepEqual(R.scoring.receipt(s).net,[150,-50,-50,-50])
 s=play(s,'meld')
 a.deepEqual(R.scoring.receipt(s).net,[300,-100,-100,-100])
})
test('only shared tables accept an optional boolean foolAll',()=>{
 const {valid,sharedDefaults,defaults}=R.scoring
 a.ok(valid(sharedDefaults))
 for(const foolAll of [true,false])a.ok(valid({...sharedDefaults,foolAll}))
 for(const foolAll of [1,'false',null])a.ok(!valid({...sharedDefaults,foolAll}))
 a.ok(!valid({...defaults,foolAll:true}))
 a.ok(!valid({...sharedDefaults,foolAll:true,extra:1}))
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

test('legacy points pay one base rate per loser with stable remainder and legacy opt-out',()=>{
 for(const count of [3,4]){
  const s=shared(count)
  delete s.houseRules
  s.phase='end';s.hands=[['2?'],['K?'],['Q?'],['10?']].slice(0,count)
  a.deepEqual(R.scoring.receipt(s).net,Array(count).fill(0))
  s.pointsPay=true;s.wasDark=true
  a.deepEqual(R.scoring.receipt(s).net,count===4?[300,-100,-100,-100]:[200,-100,-100])
  s.prices.win=51;s.hands[1]=['3?']
  a.deepEqual(R.scoring.receipt(s).net,count===4?[52,50,-51,-51]:[26,25,-51])
  s.prices.win=1
  a.deepEqual(R.scoring.bills(s).filter(e=>e.kind==='win').flatMap(e=>e.to),[0,1])
  s.prices.win=0;a.deepEqual(R.scoring.receipt(s).transfers,[])
  s.prices.win=50;s.hands=s.hands.map((_,i)=>[R.deck[i]])
  a.deepEqual(R.scoring.receipt(s).transfers,[])
 }
})

test('shared rates deduct 200 per unopened loser on knock and 50 for each other base event',()=>{
 const s=shared()
 for(const key of ['publicHead','publicSpeto','full','link','hold','reveal','fool'])a.equal(s.prices[key],50,key)
 s.phase='end';s.winner=0;s.down='7♣';s.hands=[[],['3♦'],['5♦'],['6♦']]
 s.groups=[group(['3♠','3♥','3♣'],0)]
 a.deepEqual(R.scoring.receipt(s).net,[600,-200,-200,-200])
})
for(const count of [3,4])test(count+' seats expire each run after one lap and ignore undated links',()=>{
 let s=shared(count)
 s.phase='play';s.turn=1;s.head='A♦';s.discard=[s.head]
 s.groups=[group(['4♣','5♣','6♣'],0),group(['8♠','9♠','10♠'],1)]
 s.hands=[['3♣','J♠','7♦'],['2♣','Q♠','8♦'],['A♥'],['K♦']].slice(0,count)
 s=play(s,'add','3♣')
 s.turn+=count
 s=play(s,'add','J♠')
 s.seat=1
 const covered=count===4?[-150,150,0,0]:[-100,100,0]
 const ordinary=count===4?[-50,150,-50,-50]:[-50,100,-50]
 const net=c=>R.scoring.receipt(play(s,'add',c)).net
 a.deepEqual(net('2♣'),ordinary)
 s.turn+=count-1
 a.deepEqual(net('Q♠'),covered)
 s.turn++
 a.deepEqual(net('Q♠'),ordinary)
 s.turn--
 delete s.groups[1].spetoTurn
 a.deepEqual(net('Q♠'),ordinary)
})

for(const [first,second,special,payer] of [
 ['Q♦','Q♥','Q♠',1],['2♠','2♥','2♣',0],
 ['7♦','7♥','7♠',0],['8♣','9♣','10♣',1]
]){
 test('latest public support pays for '+special+' until its owner returns',()=>{
  for(const delay of [1,2,3,4,5]){
   let s=shared(4)
   s.head='7♠';s.discard=[s.head];s.phase='play';s.seat=payer;s.turn=payer+1
   s.hands[payer]=[second,'4♥']
   s.stock=['5♦','6♦','8♦','9♦','10♦']
   const head=!R.scoring.special(special)
   if(head){s.head=first;s.discard=[first]}
   else s.discard.push(first)
   s=play(s,'discard',second)
   // Other players can discard unrelated cards above the active pair.
   for(let i=1;i<delay;i++){
    s=play(s,'draw')
    s=play(s,'discard',s.hands[s.seat].at(-1))
   }
   s.hands[s.seat]=[special,'7♦']
   const meld=R.legal(R.view(s,s.seat)).find(m=>m.type==='take'&&m.cards.includes(first)&&m.cards.includes(second)&&m.cards.includes(special))
   const next=R.apply(s,meld)
   const rows=R.scoring.receipt(next).transfers.filter(e=>e.kind===(head?'publicHead':'publicSpeto'))
   if(delay<4)a.deepEqual(rows.map(e=>[e.from,e.to,e.amount]),[[payer,s.seat,150]])
   else a.equal(rows.length,3)
  }
 })
}

test('Head liability follows the shuffled three-seat order and needs the actual pair',()=>{
 for(const gap of [2,3,4]){
  let s=shared(3)
  s.order=[0,2,1];s.head='7♦';s.discard=[s.head];s.phase='play';s.seat=0;s.turn=1
  s.hands=[['7♥','3♣'],['5♠','6♠'],['9♣','K♣']]
  s.stock=['4♣','K♦','10♦','8♣']
  s=play(s,'discard','7♥')
  for(let j=1;j<gap;j++){
   s=play(s,'draw')
   s=play(s,'discard',s.hands[s.seat].at(-1))
  }
  s.hands[s.seat]=['7♠','7♣','4♦']
  const takes=R.legal(R.view(s,s.seat)).filter(m=>m.type==='take'&&m.cards.includes(s.head))
  const bill=move=>R.scoring.receipt(R.apply(s,move)).transfers.filter(e=>e.kind==='publicHead')
  const covered=bill(takes.find(m=>m.cards.includes('7♥')))
  if(gap===2)a.deepEqual(covered.map(e=>[e.from,e.to,e.amount]),[[0,1,100]])
  else a.equal(covered.length,2)
  a.equal(bill(takes.find(m=>!m.cards.includes('7♥'))).length,2,'carrying the support card is insufficient')
 }
})
