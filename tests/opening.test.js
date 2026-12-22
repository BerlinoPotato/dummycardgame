const test=require('node:test'),assert=require('node:assert/strict')
const R=require('../src/rules'),choose=require('../src/bots')
const meld={type:'meld',cards:['5♥','6♥','7♥']},knock={type:'knock'}
function sample(){
 const s=R.deal(R.deck,null,0,R.scoring.sharedDefaults)
 s.hands[0]=[...meld.cards,'8♥','K♦']
 s.stock=['3♣','Q♦']
 s.discard=['4♠','2♥','3♥']
 return s
}
const draw=s=>R.apply(s,{type:'draw'})
test('stock cannot publish even a partial finish or a meld followed by discard',()=>{
 const s=draw(sample()),before=structuredClone(s)
 assert.throws(()=>R.apply(s,meld),/Illegal/)
 assert.ok(!R.legal(R.view(s,0)).some(m=>m.type==='meld'))
 for(const moves of [[meld],[meld,knock],[meld,{type:'discard',card:'K♦'}]])
  assert.throws(()=>R.applyTurn(s,moves),/Illegal/)
 assert.deepEqual(s,before)
})
test('middle pickup needs a held card, opens for meld and lay-off, retains dark until knock',()=>{
 const s=sample()
 s.hands[0].push('4♥')
 s.discard.push('4♣','4♦')
 assert.ok(!R.legal(R.view(s,0)).some(m=>m.index===0&&m.cards.every(c=>s.discard.includes(c))))
 s.discard.splice(3)
 const take={type:'take',index:1,cards:['2♥','3♥','4♥']}
 const rest=[meld,{type:'add',card:'8♥',index:1},knock]
 const opened=R.apply(s,take)
 assert.ok(R.legal(R.view(opened,0)).some(m=>m.type==='meld'))
 const win=R.applyTurn(opened,rest)
 assert.deepEqual(R.applyTurn(s,[take,...rest]),win)
 assert.ok(win.winner===0&&win.wasDark)
 const next=R.deal(R.deck,win)
 assert.equal(R.opened(R.view(next,next.seat)),false)
 assert.deepEqual(next.groups,[])
})
test('bot finishes stock in one batch, leaving the original draw intact',()=>{
 const s=sample()
 s.hands[0].pop()
 const drawn=draw(s),before=structuredClone(drawn)
 const move=choose(R.view(drawn,0))
 assert.equal(move.type,'turn')
 const win=R.applyTurn(drawn,move.moves)
 assert.ok(win.winner===0&&win.wasDark)
 assert.deepEqual(drawn,before)
})
test('showing the pair leaves the player unopened',()=>{
 const s=sample()
 s.hands[0].push('2♣','Q♠')
 const shown=draw(R.apply(s,{type:'reveal'}))
 assert.throws(()=>R.apply(shown,meld),/Illegal/)
 assert.equal(shown.wasDark,true)
})
