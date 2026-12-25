const test=require('node:test'),a=require('node:assert/strict')
const R=require('../src/rules'),S=require('../src/session'),bot=require('../src/bots')
const deal=()=>R.deal(R.deck,null,0,R.scoring.sharedDefaults)
const group=(str,i)=>({cards:str.split(' '),opener:i,owners:str.split(' ').map(()=>i)})
const receipt=R.scoring.receipt
function won(){
 const s=deal()
 return Object.assign(s,{phase:'end',down:'8♥',winner:0,hands:[[],['Q♠'],['7♥'],['2♣']],groups:[group('K♥ K♦ K♣',0)]})
}
test('unopened losses double only the win, both dark stays x4',()=>{
 const s=won()
 a.deepEqual(receipt(s).net,[700,-300,-100,-300])
 s.wasDark=true
 a.equal(receipt(s).net[0],1300)
})
test('points tie splits doubled and ordinary loss separately',()=>{
 const s=won()
 Object.assign(s,{down:null,winner:null,pointsPay:true,hands:[['3♠'],['4♠'],['A♥'],['A♣']]})
 s.groups.push(group('J♥ J♦ J♣',1),group('3♥ 3♦ 3♣',2))
 a.deepEqual(receipt(s).net,[150,150,-100,-200])
})
for(const [head,cards,value] of [['3♦','3♦ 3♣ 3♠',60],['2♣','2♣ 2♦ 2♠',110]]){
 test('head replaces pip '+head,()=>{
  const s=won();s.head=head;s.groups=[group(cards,0)]
  s.events=[{kind:'publicHead',card:head,cards:s.groups[0].cards,to:0,from:null}]
  a.equal(receipt(s).scores[0],value)
 })
}
test('closing Speto earns both awards once even on two matches',()=>{
 const s=won()
 s.down='Q♠';s.hands[1]=['4♥']
 const bonus=()=>receipt(s).transfers.filter(e=>['dummy','closedSpeto'].includes(e.kind)).reduce((n,e)=>n+e.amount,0)
 a.equal(bonus(),150)
 s.groups.push(group('9♠ 10♠ J♠',0),group('Q♥ Q♦ Q♣',2))
 a.equal(bonus(),300)
 s.down='8♠';a.equal(bonus(),150)
})
for(const [special,mid,last] of [['Q♠','K♠','A♠'],['2♣','3♣','4♣']]){
 test('support required for '+special,()=>{
  for(const pair of [false,true]){
   const s=deal();s.discard=pair?[last,mid]:[mid];s.head='8♦'
   s.lastDiscard={card:mid,i:3};s.hands[0]=pair?[special,'9♦']:[special,last,'9♦']
   const take=R.legal(R.view(s,0)).find(x=>x.type==='take')
   const play=R.apply(s,take)
   a.equal(play.events[0].from,pair?3:null)
   const result=R.apply(play,{type:'knock'})
   a.equal(!!result.winningPickup,!pair)
   a.equal(result.events.some(e=>e.kind==='fool'),!pair)
  }
 })
}
test('white twos expire when their owner returns',()=>{
 const s=deal();s.turn=1;s.phase='play';s.head='A♥';s.discard=[s.head]
 s.groups=[group('4♣ 5♣ 6♣',0),group('7♥ 8♥ 9♥',1)]
 s.hands=[['2♥','2♦','2♠','9♦','A♣'],['2♣','K♣'],['5♦'],['6♦']]
 s.stock=R.deck.filter(c=>![...s.hands.flat(),...s.discard,...s.groups.flatMap(g=>g.cards)].includes(c))
 const meld=R.legal(R.view(s,0)).find(x=>x.type==='meld')
 const opened=R.apply(s,meld)
 for(const turn of [2,6]){
  const t=structuredClone(opened);t.turn=turn;t.seat=1
  const added=R.apply(t,{type:'add',card:'2♣',index:2})
  a.equal(added.events[0].from,turn===2?0:null)
  restore(added)
  if(turn===6){
   delete t.whiteSets
   const legacy=R.apply(t,{type:'add',card:'2♣',index:2})
   a.equal(legacy.events[0].from,null)
   restore(legacy)
  }
 }
})
function lastTurn(long,blocked=false){
 const s=deal()
 Object.assign(s,{phase:'play',seat:3,turn:4,order:[0,2,1,3],randomSeats:true,head:'J♦',
  discard:long?['J♦','5♥']:['J♦'],stock:[],hands:[long?['4♥','8♣']:['4♥',blocked?'A♦':'5♥','8♣'],['2♦'],['3♣'],['6♥','7♠']]})
 s.hands[2].push(...R.deck.filter(c=>![...s.hands.flat(),...s.discard].includes(c)))
 return R.apply(s,{type:'discard',card:'6♥'})
}
for(const long of [false,true])test('last chance survives reload, only winning pickup, long='+long,()=>{
 let s=lastTurn(long)
 a.equal(s.phase,'pick');a.equal(s.seat,0)
 restore(s)
 const v=R.view(s,0),pick=bot(v)
 a.equal(v.houseRules,true)
 a.deepEqual(R.legal(v).map(m=>m.type),['take'])
 a.throws(()=>R.applyTurn(s,[pick,{type:'discard',card:'8♣'}]))
 s=R.apply(s,pick);restore(s)
 s=R.apply(s,bot(R.view(s,0)))
 a.equal(s.winner,0);a.equal(s.down,'8♣')
 a.equal(s.events.some(e=>e.kind==='fool'),!long)
 restore(s)
})
test('last discard without a winning pickup ends immediately',()=>{
 const s=lastTurn(false,true)
 a.equal(s.phase,'end');a.equal(s.winner,null);restore(s)
})
function restore(state){
 const data={locale:'th'},store={setItem(k,v){this.v=v},getItem(){return this.v}}
 S.start(data,R.deck,0,state.prices,[],false);data.state=state
 S.save(store,data);a.deepEqual(S.restore(store),data)
}
test('Dark bonus settings preserve win rows and multiply eligible shares per opponent',()=>{
 const s=won()
 Object.assign(s,{wasDark:true,head:'4♣',down:'Q♠',hands:[[],['7♣'],['5♠'],['8♣']],
  groups:[group('4♣ 5♣ 6♣',0),group('9♠ 10♠ J♠',0),group('9♣ 9♦ 9♥',1),group('3♣ 3♦ 3♥',3)]})
 s.events=[{kind:'publicHead',card:s.head,cards:s.groups[0].cards,to:0,from:null,source:'take',turn:1,cover:null}]
 const before=receipt(s)
 a.deepEqual(before.net,[1250,-350,-550,-350])
 s.prices.darkBonuses=false
 a.deepEqual(receipt(s),before)
 s.prices.darkBonuses=true
 const enabled=receipt(s)
 a.deepEqual(enabled.net,[2000,-500,-1000,-500])
 a.deepEqual(enabled.scores,before.scores)
 const wins=r=>r.transfers.filter(e=>['dark','both'].includes(e.kind))
 a.deepEqual(wins(enabled),wins(before))
 s.events[0].from=3;s.events[0].cover='5♣'
 a.deepEqual(receipt(s).net,[2000,-400,-800,-800])
 s.prices.dark=3;s.prices.both=5
 a.equal(receipt(s).transfers.find(e=>e.kind==='publicHead').amount,550)
 s.prices.publicHead=0
 a.equal(receipt(s).transfers.some(e=>e.kind==='publicHead'),false)
 s.wasDark=false
 const normal=receipt(s)
 s.prices.darkBonuses=false
 a.deepEqual(receipt(s),normal)
})
test('Shared Dark option is optional, boolean and independent of foolAll',()=>{
 const p=R.scoring.sharedDefaults
 for(const darkBonuses of [true,false])a.ok(R.scoring.valid({...p,darkBonuses,foolAll:true}))
 for(const darkBonuses of [1,'false',null])a.ok(!R.scoring.valid({...p,darkBonuses}))
 a.ok(!R.scoring.valid({...R.scoring.defaults,darkBonuses:true}))
})
test('Three seats keep reveal and other players at base rates even on a one-suit Dark win',()=>{
 const s=R.deal(R.deck,null,0,{...R.scoring.sharedDefaults,darkBonuses:true},3)
 Object.assign(s,{phase:'end',winner:0,wasDark:true,down:'7♦',hands:[[],['4♥'],['8♣']],
  groups:[group('10♠ J♠ Q♠',0),group('2♣ 2♦ 2♥',1)],
  events:[{kind:'reveal',to:0,from:null,cards:['2♣','Q♠']},
   {kind:'publicSpeto',to:0,from:null,cards:['10♠','J♠','Q♠']},
   {kind:'publicSpeto',to:1,from:null,cards:['2♣','2♦','2♥']}]})
 const rows=receipt(s).transfers
 a.deepEqual(rows.filter(e=>e.kind==='publicSpeto').map(e=>e.amount),[100,200,50,50])
 a.deepEqual(rows.filter(e=>e.kind==='reveal').map(e=>e.amount),[50,50])
 a.deepEqual(rows.filter(e=>['darkSuit','both'].includes(e.kind)).map(e=>e.amount),[400,400])
})
