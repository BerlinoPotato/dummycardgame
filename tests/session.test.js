const test=require('node:test'),a=require('node:assert/strict')
const R=require('../src/rules'),choose=require('../src/bots'),S=require('../src/session')
const store={setItem(k,v){this.v=v},getItem(){return this.v}}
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
   s=R.deal(S.shuffle(),s);a.equal(s.seat,round-1)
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
