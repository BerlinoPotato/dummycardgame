const test=require('node:test'),a=require('node:assert/strict')
const R=require('../src/rules'),choose=require('../src/bots'),S=require('../src/session')
const store={setItem(k,v){this.v=v},getItem(){return this.v}}
test('restore pending Speto link, validate payer and keep settled receipt',()=>{
 const data={locale:'en'}
 S.start(data,R.deck,0,R.scoring.sharedDefaults,['A','B','C','D'])
 const s=data.state
 s.phase='play';s.turn=1;s.head='A♥';s.discard=[s.head]
 s.groups=[['4♣','5♣','6♣'],['7♥','8♥','9♥']].map((cards,i)=>({cards,opener:i,owners:[i,i,i]}))
 s.hands=[['3♣','9♦','A♣'],['2♣'],['5♦'],['6♦']]
 s.stock=R.deck.filter(c=>![...s.hands.flat(),...s.discard,...s.groups.flatMap(g=>g.cards)].includes(c))
 const step=action=>data.state=R.apply(data.state,action)
 step({type:'add',card:'3♣',index:0})
 S.save(store,data)
 data.state=S.restore(store).state
 a.equal(data.state.groups[0].spetoLink,'3♣')
 a.equal(data.state.groups[0].spetoTurn,1)
 const self=structuredClone(data)
 self.state.turn=self.state.groups[0].spetoTurn=5
 self.state.hands[1]=['9♦']
 self.state.hands[0]=['2♣','A♣']
 self.state=R.apply(self.state,{type:'add',card:'2♣',index:0})
 S.save(store,self);a.deepEqual(S.restore(store),self)
 const undated=structuredClone(self)
 delete undated.state.groups[0].spetoTurn
 S.save(store,undated);a.deepEqual(S.restore(store),undated)
 self.state.events[0].turn=1
 S.save(store,self);a.equal(S.restore(store),null,'Self-award cannot precede its link')
 for(const turn of [0,2,0.5,null,'1']){
  const copy=structuredClone(data)
  copy.state.groups[0].spetoTurn=turn
  S.save(store,copy);a.equal(S.restore(store),null)
 }
 for(const legacy of [true,false]){
  const copy=structuredClone(data)
  if(legacy)delete copy.state.groups[0].spetoTurn
  else copy.state.turn=5
  S.save(store,copy)
  copy.state=S.restore(store).state
  for(const action of [{type:'discard',card:'9♦'},{type:'draw'},{type:'add',card:'2♣',index:0}])copy.state=R.apply(copy.state,action)
  a.deepEqual(R.scoring.receipt(copy.state).net,[-50,150,-50,-50])
  S.save(store,copy);a.deepEqual(S.restore(store),copy)
 }
 step({type:'discard',card:'9♦'});step({type:'draw'})
 step({type:'add',card:'2♣',index:0})
 S.save(store,data);a.deepEqual(S.restore(store),data)
 for(const change of [x=>x.groups[0].spetoLink='J♠',x=>x.events[0].from=2,x=>x.groups[0].owners[1]=3]){
  const copy=structuredClone(data)
  change(copy.state);S.save(store,copy);a.equal(S.restore(store),null)
 }
 step({type:'knock'})
 S.save(store,data);a.deepEqual(S.restore(store),data)
 a.equal(data.history[0].transfers.find(e=>e.kind==='publicSpeto').amount,150)
 delete data.state.groups[0].spetoTurn
 S.save(store,data);a.deepEqual(S.restore(store),data)
})
test('new tables preserve archived legacy receipts and validate committed public awards',()=>{
 const data={locale:'en'},names=['A','B','C','D']
 S.start(data,R.deck,0,R.scoring.defaults,names)
 while(data.state.phase!=='end'){
  const s=data.state
  data.state=R.apply(s,choose(R.view(s,s.seat)))
 }
 S.save(store,data)
 const history=structuredClone(data.history)
 a.ok(R.scoring.valid(R.scoring.sharedDefaults))
 const deck=[...R.deck]
 for(const [index,c] of [[0,'3♣'],[4,'4♣'],[28,'2♣']]){
  const j=deck.indexOf(c)
  ;[deck[index],deck[j]]=[c,deck[index]]
 }
 S.start(data,deck,0,{...R.scoring.sharedDefaults,publicHead:75},names)
 data.state=R.apply(data.state,{type:'take',index:0,cards:['2♣','3♣','4♣']})
 S.save(store,data)
 a.deepEqual(S.restore(store),data)
 for(const change of [s=>s.events.push(s.events[0]),s=>s.events[0].to=1,s=>s.prices.reveal=-1]){
  const copy=structuredClone(data)
  change(copy.state);S.save(store,copy);a.equal(S.restore(store),null)
 }
 while(data.state.phase!=='end'){
  const s=data.state
  data.state=R.apply(s,choose(R.view(s,s.seat)))
 }
 S.save(store,data)
 a.deepEqual(S.restore(store),data)
 a.deepEqual(data.archives[0].history,history)
 a.equal(data.history[0].transfers.filter(e=>e.kind==='publicHead'&&e.amount===75).length,3)
 S.start(data,deck,0,R.scoring.sharedDefaults,names)
 S.save(store,data);a.deepEqual(S.restore(store),data)
 const old=data.archives[1].history[0], [one,two]=old.transfers.filter(e=>e.kind==='publicHead')
 old.net[two.from]+=75;old.net[one.from]-=75;two.from=one.from
 S.save(store,data);a.equal(S.restore(store),null)
})
test('restore a shown pair before draw, after interruption and at settlement',()=>{
 const data={locale:'en'},deck=[...R.deck]
 ;[deck[0],deck[4],deck[10],deck[39]]=[deck[10],deck[39],deck[0],deck[4]]
 S.start(data,deck,2,R.scoring.sharedDefaults,['A','B','C','D'])
 data.state=R.apply(data.state,{type:'reveal'})
 for(const pile of ['stock','discard']){
  const copy=structuredClone(data),s=copy.state=R.apply(copy.state,{type:'draw'})
  const index=s.hands[s.seat].indexOf('Q♠')
  ;[s.hands[s.seat][index],s[pile][0]]=[s[pile][0],'Q♠']
  s.head=s.discard[0]
  S.save(store,copy);a.ok(!S.restore(store),pile)
 }
 for(const change of [e=>e.turn++,e=>e.to=1,e=>e.cards.pop()]){
  const copy=structuredClone(data)
  change(copy.state.events[0]);S.save(store,copy);a.equal(S.restore(store),null)
 }
 do{
  S.save(store,data);a.deepEqual(S.restore(store),data)
  const s=S.restore(store).state
  a.throws(()=>R.apply(s,{type:'reveal'}),/Illegal/)
  data.state=R.apply(s,choose(R.view(s,s.seat)))
 }while(data.state.phase!=='end')
 S.save(store,data);a.deepEqual(S.restore(store),data)
 a.equal(data.history[0].transfers.filter(e=>e.kind==='reveal').length,3)
})
test('restore checks rotation from the saved opening winner and accepts legacy games',()=>{
 const state={...R.deal(R.deck),round:2,dealer:0,first:3}
 const restore=s=>{
  S.save(store,{version:1,locale:'en',state:s})
  return S.restore(store)
 }
 a.deepEqual(restore(state).state,state)
 for(const fields of [{dealer:1},{round:6},{round:-2},{first:7},{first:null},{first:'3'}])
  a.equal(restore({...state,...fields}),null)
 const legacy={...state,dealer:1}
 delete legacy.first
 a.ok(restore(legacy))
 a.equal(restore({...legacy,dealer:0}),null)
})
test('resume between last draw and discard',()=>{
 const s=R.deal(R.deck)
 s.discard.push(...s.stock.splice(1))
 const data={version:1,locale:'en',state:R.apply(s,{type:'draw'})}
 S.save(store,data);a.deepEqual(S.restore(store),data)
})
test('bot choices independent of hidden cards',()=>{
 const s=R.deal(R.deck),before=choose(R.view(s,0))
 ;[s.stock[0],s.hands[1][0]]=[s.hands[1][0],s.stock[0]]
 a.deepEqual(choose(R.view(s,0)),before)
})
test('whole matches terminate and preserve all cards through recovery',()=>{
 for(let j=0;j<5;j++){
  let s
  for(let round=1;round<=4;round++){
   s=R.deal(S.shuffle(),s,round===1?j%4:undefined);a.equal(s.seat,(j+round-1)%4)
   let count=0
   do{
    a.ok(++count<250)
    s=R.apply(s,choose(R.view(s,s.seat)))
    const all=[...s.hands.flat(),...s.groups.flatMap(g=>g.cards),...s.stock,...s.discard,...(s.down?[s.down]:[])]
    a.equal(all.length,52);a.equal(new Set(all).size,52)
    const data={state:s,locale:'th',version:1}
    a.ok(S.save(store,data));a.deepEqual(S.restore(store),data)
   }while(s.phase!=='end')
  }
 }
})
test('blocked or corrupt storage',()=>{
 a.equal(S.save(null,{}),false)
 for(const v of ['{','{}',JSON.stringify({version:1,locale:'en',state:{...R.deal(R.deck),stock:[]}})]){
  store.v=v;a.equal(S.restore(store),null);a.equal(store.v,v)
 }
})
test('restore old hands and reject invalid private references',()=>{
 const data={version:1,locale:'en',state:R.deal(R.deck)}
 S.save(store,data);a.deepEqual(S.restore(store),data)
 for(const side of [{aside:['??'],bundles:[],link:{}},{aside:[],bundles:[null],link:{}}]){
  S.save(store,{...data,side});a.equal(S.restore(store),null)
 }
})
test('ongoing table resumes every move, settles once and archives',()=>{
 const data={locale:'th'}
 S.start(data,R.deck,0,R.scoring.defaults,['A','B','C','D'])
 for(let hand=1;hand<=5;hand++){
  if(hand>1)data.state=R.deal(S.shuffle(),data.state)
  do{
   const s=data.state
   S.save(store,data)
   a.deepEqual(S.restore(store),data)
   data.state=R.apply(s,choose(R.view(s,s.seat)))
  }while(data.state.phase!=='end')
  S.save(store,data);S.save(store,data)
  a.equal(data.history.length,hand)
  a.deepEqual(S.restore(store),data)
 }
 S.start(data,R.deck,1,R.scoring.defaults,['A','B','C','D'])
 a.equal(data.archives[0].history.length,5)
 S.save(store,data);a.deepEqual(S.restore(store),data)
 for(const corrupt of [d=>d.state.prices.dark=0,d=>d.archives[0].history[0].net[0]++,d=>d.state.events.push({}),d=>d.state.round=5]){
  const copy=structuredClone(data);corrupt(copy);store.v=JSON.stringify(copy)
  a.equal(S.restore(store),null)
 }
})

test('reject unprovable pickup and incomplete or wrong saved winner',()=>{
 const data={locale:'en'}
 S.start(data,R.deck,0,R.scoring.defaults,['A','B','C','D'])
 const h=['2♣','4♣','6♠','7♠','8♠','9♠','6♦'],discard=['3♣']
 const stock=R.deck.filter(c=>!h.includes(c)&&!discard.includes(c))
 Object.assign(data.state,{hands:[h,stock.splice(0,7),stock.splice(0,7),stock.splice(0,7)],stock,discard,head:'3♣'})
 function apply(type){
  const s=data.state
  data.state=R.apply(s,R.legal(R.view(s,0)).find(x=>x.type===type&&(type!=='meld'||x.cards.length===4)))
  S.save(store,data)
 }
 function broken(change){
  const copy=structuredClone(data);change(copy);store.v=JSON.stringify(copy)
  return S.restore(store)===null
 }
 apply('take');apply('meld')
 const pickup=broken(d=>d.state.pickup={i:3,card:'6♦'})
 apply('knock')
 const head=broken(d=>delete d.history[0].lines[0].find(l=>l.kind==='head').group)
 const winner=broken(d=>d.history[0].winners=[1])
 a.deepEqual({pickup,head,winner},{pickup:true,head:true,winner:true})
})

test('new agreement survives reload and carries to the next deal without upgrading old games',()=>{
 const data={locale:'en'}
 S.start(data,R.deck,0,R.scoring.sharedDefaults,[])
 S.save(store,data)
 const s=S.restore(store).state
 a.equal(s.pointsPay,true)
 s.phase='end';a.equal(R.deal(R.deck,s).pointsPay,true)
 delete s.pointsPay;a.ok(!R.deal(R.deck,s).pointsPay)
})
test('Dark win settles and restores mixed Head shares without losing the replay',()=>{
 const data={locale:'en'},prices={...R.scoring.sharedDefaults,darkBonuses:true}
 S.start(data,R.deck,0,prices,['A','B','C','D'],false)
 const group=(cards,i)=>({cards,owners:cards.map(()=>i),opener:i})
  const s=data.state
  Object.assign(s,{head:'4♣',turn:12,discard:['4♣','8♠'],groups:[group(['9♣','9♦','9♥'],1),group(['3♣','3♦','3♥'],3)],
    hands:[['5♣','6♣','9♠','10♠','J♠','Q♠'],['7♣','K♣','K♥','4♦'],['5♠','6♠','7♠','2♥','8♦','J♦','K♦'],['A♣','2♦','5♥','6♥']]})
  s.stock=R.deck.filter(c=>![...s.groups.flatMap(g=>g.cards),...s.hands.flat(),...s.discard].includes(c))
  const first=R.legal(R.view(s,0)).find(m=>m.type==='take'&&m.index===0&&m.cards.length===3)
  const second=R.legal(R.view(R.apply(s,first),0)).find(m=>m.type==='meld'&&m.cards.length===4&&!m.cards.includes('Q♠'))
  const end=R.apply(s,{type:'turn',moves:[first,second,{type:'knock'}]})

 data.state=end
 S.save(store,data)
 a.deepEqual(data.history[0].net,[2000,-500,-1000,-500])
 a.deepEqual(S.restore(store),data)
 const replay=require('../src/replay'),book={recording:{round:s.round,steps:[]}}
 replay.record(book,s,{type:'turn',moves:[first,second,{type:'knock'}]},end)
 a.deepEqual(book.latestReplay.steps[0].charges.filter(e=>e.kind==='publicHead').map(e=>e.amount),[100,200])
 S.start(data,R.deck,0,R.scoring.sharedDefaults,['A','B','C','D'])
 S.save(store,data)
 a.deepEqual(S.restore(store),data)
})

test('solo 100 rolls over with the same rates and names',()=>{
 const data={},names=['A','B','C','D']
 S.start(data,R.deck,0,R.scoring.sharedDefaults,names,false)
 data.state.round=100;data.state.phase='end'
 data.history=Array.from({length:100},(_,i)=>({round:i+1}))
 S.next(data,R.deck,names)
 a.equal(data.state.round,1)
 a.deepEqual(data.state.prices,R.scoring.sharedDefaults)
 a.equal(data.state.randomSeats,false)
 a.equal(data.history.length,0)
 a.equal(data.archives[0].history.length,100)
 a.deepEqual(data.archives[0].names,names)
})

test('delayed Head cover survives reload and retains just one payer in history',()=>{
 const data={locale:'th'},names=['A','B','C','D']
 const deck=R.deck.filter(c=>!['7♦','7♥','7♠','4♣'].includes(c))
 deck.splice(0,0,'7♥');deck.splice(2,0,'7♠');deck.splice(28,0,'7♦');deck.splice(-1,0,'4♣')
 S.start(data,deck,0,R.scoring.sharedDefaults,names,false)
 const move=action=>data.state=R.apply(data.state,action)
 const reload=()=>{S.save(store,data);a.deepEqual(S.restore(store),data);data.state=S.restore(store).state}
 move({type:'draw'});move({type:'discard',card:'7♥'})
 move({type:'draw'});move({type:'discard',card:'4♣'})
 reload()
 move(R.legal(R.view(data.state,2)).find(m=>m.type==='take'&&m.cards.includes('7♦')&&m.cards.includes('7♥')&&m.cards.includes('7♠')))
 reload()
 const bill=s=>R.scoring.receipt(s).transfers.filter(e=>e.kind==='publicHead').map(e=>[e.from,e.to,e.amount])
 a.deepEqual(bill(data.state),[[0,2,150]])
 while(data.state.phase!=='end')move(choose(R.view(data.state,data.state.seat)))
 reload()
 a.deepEqual(bill(data.state),[[0,2,150]])
 S.start(data,R.deck,1,R.scoring.sharedDefaults,names,false)
 reload()
 a.equal(data.archives[0].history[0].transfers.find(e=>e.kind==='publicHead').from,0)
})

test('restore a completed winning discard from the pre-attribution receipt',()=>{
 const data={locale:'th'}
 S.start(data,R.deck,0,{...R.scoring.sharedDefaults,fool:0},['A','B','C','D'])
 const s=data.state
 Object.assign(s,{phase:'play',turn:1,head:'A♦',discard:['A♦'],hands:[['8♥','4♣'],['6♥','7♥','3♦'],['K♠'],['J♠']]})
 s.stock=R.deck.filter(c=>!s.hands.flat().includes(c)&&c!==s.head)
 for(const action of [{type:'discard',card:'8♥'},{type:'take',index:1,cards:['6♥','7♥','8♥']},{type:'knock'}])
  data.state=R.apply(data.state,action)
 S.save(store,data)
 const old=JSON.parse(store.v)
 delete old.history[0].winningDiscard
 store.v=JSON.stringify(old)
 a.deepEqual(S.restore(store),data)
})
