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

test('only white triples retain responsibility beyond one lap',()=>{
 const R=require('../src/rules')
 for(const [cards,card] of [[['Q♥','Q♦','Q♣'],'Q♠'],[['2♥','2♦','2♠'],'2♣']]){
  const group={cards,spetoLink:cards[0],spetoTurn:1,owners:[2,2,2],opener:2}
  const s=R.deal(R.deck,null,0,R.scoring.sharedDefaults)
  Object.assign(s,{turn:9,groups:[{cards:['5♥','5♦','5♣'],opener:0,owners:[0,0,0]},group],hands:[[card,'6♠'],['7♦'],['4♠'],['K♥']],phase:'play',seat:0,head:'9♠',discard:['9♠']})
  const linked=R.apply(s,{type:'add',card,index:1})
  a.deepEqual(R.scoring.receipt(linked).net,[150,0,-150,0])
 }
 const run={cards:['9♠','10♠','J♠'],owners:[0,0,1],spetoLink:'J♠',spetoTurn:1}
 a.equal(R.scoring.linkPayer(run,'Q♠',4,4),1)
 a.equal(R.scoring.linkPayer(run,'Q♠',5,4,true),null)
})
