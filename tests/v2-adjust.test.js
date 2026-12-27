const test=require('node:test'),assert=require('node:assert/strict')
const R=require('../src/rules'),Session=require('../src/session'),choose=require('../src/bots')
test('changing a transfer preserves the part of the net outside transfer rows',()=>{
 const receipt={round:1,net:[120,-110,-10,0],transfers:[{kind:'fool',from:1,to:0,amount:100,factor:1}]}
 const rows=Session.scoreRows(receipt)
 rows[0].enabled=false
 assert.deepEqual(Session.applyScoreRows(receipt,rows).net,[20,-10,-10,0])
})
test('saved Solo adjustments keep the engine receipt immutable and follow the archived hand',()=>{
 const data={locale:'en'},names=['Bee','Pim','Nok','Bank']
 Session.start(data,R.deck,0,R.scoring.sharedDefaults,names)
 while(data.state.phase!=='end')data.state=R.apply(data.state,choose(R.view(data.state,data.state.seat)))
 const storage={setItem(k,v){this.value=v},getItem(){return this.value}}
 Session.save(storage,data)
 const original=structuredClone(data.history[0])
 assert.equal(typeof Session.displayReceipt,'function')
 const rows=Session.scoreRows(original)
 assert.deepEqual(Session.applyScoreRows(original,rows).net,original.net)
 rows.forEach(row=>row.enabled=false)
 rows.push({kind:'fool',from:[1,2,3],to:0,base:50,factor:2,enabled:true})
 Session.adjust(data,original,rows,'house rule')
 assert.equal(data.ruleFeedback.at(-1).round,original.round)
 assert.deepEqual(data.ruleFeedback.at(-1).origNet,original.net)
 assert.deepEqual(data.ruleFeedback.at(-1).adjustedNet,[300,-100,-100,-100])
 assert.deepEqual(Session.displayReceipt(data,original).net,[300,-100,-100,-100])
 assert.deepEqual(data.history[0],original)
 assert.throws(()=>Session.adjust(data,original,[{...rows.at(-1),from:[0]}],''))
 Session.save(storage,data)
 const restored=Session.restore(storage)
 assert.deepEqual(Session.displayReceipt(restored,restored.history[0]).net,[300,-100,-100,-100])
 Session.start(restored,R.deck,1,R.scoring.sharedDefaults,names)
 assert.deepEqual(Session.displayReceipt(restored.archives[0],original).net,[300,-100,-100,-100])
 assert.deepEqual(Session.displayReceipt(restored,original).net,original.net)
 const archived=restored.archives[0]
 const reset=Session.scoreRows(archived.history[0])
 Session.adjust(restored,archived.history[0],reset,'',archived)
 assert.deepEqual(Session.displayReceipt(archived,original).net,original.net)
 assert.equal(archived.handInfo[1].adjustment,undefined)
})
test('corrupt house adjustments cannot make a valid-looking save break the results screen',()=>{
 const data={locale:'en'},names=['Bee','Pim','Nok','Bank']
 Session.start(data,R.deck,0,R.scoring.sharedDefaults,names)
 while(data.state.phase!=='end')data.state=R.apply(data.state,choose(R.view(data.state,data.state.seat)))
 const storage={setItem(k,v){this.value=v},getItem(){return this.value}}
 Session.save(storage,data)
 data.handInfo[1].adjustment={rows:[{kind:'fool',from:[0],to:0,base:50,factor:1,enabled:true}],note:''}
 Session.save(storage,data)
 assert.equal(Session.restore(storage),null)
})
