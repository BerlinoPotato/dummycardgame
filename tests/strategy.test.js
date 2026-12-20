const test=require('node:test'),a=require('node:assert/strict')
const choose=require('../src/bots')

const turn={seat:3,counts:[2,7,7,4],phase:'play',remaining:12,groups:[],
 hand:['Q♠','4♦','5♦','A♣'],discard:['9♦','Q♥']}

test('avoid feeding queens to the next short hand and keep the diamond pair',()=>{
 a.deepEqual(choose(turn),{type:'discard',card:'A♣'})
})

test('shed the fifty points when the next seat has time or the queen is absent',()=>{
 a.deepEqual(choose({...turn,counts:[5,2,7,4]}),{type:'discard',card:'Q♠'})
 a.deepEqual(choose({...turn,discard:['9♦']}),{type:'discard',card:'Q♠'})
})

test('a dwindling stock shifts priority to shedding points',()=>{
 const bothExposed={...turn,counts:[3,7,7,2],hand:['Q♠','A♣'],discard:['K♣','Q♥']}
 a.deepEqual(choose(bothExposed),{type:'discard',card:'A♣'})
 a.deepEqual(choose({...bothExposed,remaining:5}),{type:'discard',card:'Q♠'})
})
