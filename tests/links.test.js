const test=require('node:test'),a=require('node:assert/strict')
const {privateLinks,legal,view}=require('../src/rules')
const sample=()=>({
 hands:[['4♥','5♥','6♥','7♥','J♥','Q♥','Q♣'],[],[],[]],
 groups:[{cards:['8♥','9♥','10♥'],owners:[1,1,1],opener:1}],
 seat:1,phase:'play',stock:[],discard:[]
})
const add=(card,index=0)=>({type:'add',card,index})

test('private runs extend both ends out of turn, without exposing cards or enabling real adds',()=>{
 const s=sample(),before=structuredClone(s)
 const aside=['5♥','6♥','7♥','J♥']
 const {link,choices}=privateLinks(s,aside,{})
 a.deepEqual(link,{'5♥':0,'6♥':0,'7♥':0,'J♥':0})
 a.deepEqual(choices,['4♥','5♥','6♥','7♥','J♥','Q♥'].map(c=>add(c)))
 a.deepEqual(s,before)
 s.seat=0
 a.equal(legal(view(s,0)).some(x=>x.type==='add'),false)
})

test('returning a bridge breaks the chain while leaving the outer card private',()=>{
 const aside=Object.freeze(['5♥','7♥','J♥'])
 const saved=Object.freeze({'5♥':0,'6♥':0,'7♥':0,'J♥':0})
 a.deepEqual(privateLinks(sample(),aside,saved),{
  link:{'7♥':0,'J♥':0},choices:['6♥','7♥','J♥','Q♥'].map(c=>add(c))
 })
})

test('a preferred set wins over a run, and relinking to a longer run remains possible',()=>{
 const s=sample()
 s.groups.push({cards:['6♠','6♦','6♣'],owners:[2,2,2],opener:2})
 const aside=['5♥','6♥','7♥']
 const set=privateLinks(s,aside,{'6♥':1})
 a.deepEqual(set.link,{'6♥':1,'7♥':0})
 a.deepEqual(set.choices.filter(x=>x.card==='6♥'),[add('6♥'),add('6♥',1)])
 a.deepEqual(privateLinks(s,aside,{'6♥':0}).link,{'5♥':0,'6♥':0,'7♥':0})
})
