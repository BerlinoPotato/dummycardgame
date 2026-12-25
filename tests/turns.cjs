const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))
async function test(){
const b=await chromium.launch({channel:process.env.BROWSER||'msedge',headless:true})
try{
 const p=await b.newPage({offline:true})
 const assert=require('assert'),err=[];p.on('pageerror',e=>{err.push(e);console.log(e.message)});p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:'))err.push(r.url())});p.setDefaultTimeout(3200);await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);
 const fixture=async demo=>{
 await p.evaluate(demo=>{
 clearTimeout(timer);clear();botLine=null
 if(el('opening').open)el('opening').close()
 main.style.visibility=''
 const g=(cs,i)=>({cards:cs.split(' '),owners:cs.split(' ').map(()=>i),opener:i})
 const groups=[g('8♥ 9♥ 10♥',1),g('Q♣ Q♦ Q♥',0),g('2♠ 3♠ 4♠',2)]
 const hand=['7♥','6♥','5♥','J♥','K♠','K♦','K♣','3♣','4♦']
 const discard=['J♣','9♦','4♣']
 const pool=R.deck.filter(c=>![...groups.flatMap(g=>g.cards),...hand,...discard].includes(c))
 const hands=[hand,pool.splice(0,4),pool.splice(0,5),pool.splice(0,5)]
 state={...R.deal(R.deck),groups,hands,discard,stock:pool,seat:demo===1?3:0,phase:demo===1?'pick':'play'}
 aside=demo===0?hand.slice(0,4):[];bundles=[];link=demo===0?{'7♥':0,'J♥':0}:{}

 persist()
 },demo)
 await p.reload()
 }
 const card=c=>'#hand [data-card="'+c+'"]',shelf=c=>'#shelf [data-card="'+c+'"]'
{
 await fixture(2)
 await p.evaluate(()=>{
  state.phase='pick'
  state.stock.push(state.hands[0].shift())
  render()
 })
 await p.click('.back')
 const seven=p.locator(card('7♥'))
 assert.equal(await seven.getAttribute('aria-label'),'New 7♥ fits a group')
 assert.equal(await p.locator('dialog[open]').count(),0)
 await p.waitForTimeout(3200)
 assert.equal(await seven.getAttribute('aria-label'),'7♥ fits a group')
}
{
 await fixture(2)
 await p.click(card('7♥'))
 assert(await p.locator('#directLink').isVisible(),'legal hand selection offers Link')
 await p.click('#directLink');await p.click('#cancel')
 assert(await p.locator(card('7♥')).isVisible())
 await p.click(card('6♥'));await p.click('#directLink');await p.click('#ok')
 assert.deepEqual(await p.evaluate(()=>state.groups[0].cards),['6♥','7♥','8♥','9♥','10♥'])
 assert.equal(await p.locator('#shelf button').count(),0)
 const previousSize=p.viewportSize()
 await p.setViewportSize({width:320,height:568})
 await p.evaluate(()=>{
  state.groups.push({cards:['J♦','J♣','J♠'],owners:[2,2,2],opener:2})
  selected=['J♥'];render()
 })
 await p.click('#directLink')
 const targets=p.locator('#confirm.handLinkTargets .targetList button')
 assert.equal(await targets.count(),2)
 await targets.last().click();await p.click('#ok')
 assert(await p.evaluate(()=>state.groups.at(-1).cards.includes('J♥')))
 assert.equal(await p.locator('#directLink').count(),0)
 await p.setViewportSize(previousSize)
}
async function checkDependencies(){
 await p.evaluate(()=>{
  if(el('opening').open)el('opening').close()
  clearTimeout(timer);clear();botLine=null;main.style.visibility=''
  state=R.deal(R.deck)
  state.phase='play'
  state.groups=[{cards:['2♦','3♦','4♦'],owners:[0,0,0],opener:0}]
  state.hands[0]=['5♥','6♥','7♥','8♠','8♦','8♣','8♥','K♠','3♣']
  aside=[];link={};bundles=[];render()
 })
 await p.click(card('3♣'));await p.click('#action')
 const plan=async(target)=>{
  const options=p.locator('.option:not(.on)')
  await options.filter({hasText:'5♥'}).filter({hasNotText:'8♥'}).first().locator('button').click()
  await options.filter({hasText:'8♠'}).filter({hasNotText:'8♥'}).first().locator('button').click()
  await options.filter({hasText:target}).filter({hasText:'8♥'}).first().locator('button').click()
  await p.locator('.option.on').filter({hasText:'5♥'}).first().locator('button').click()
 }
 await plan('5♥')
 assert.equal(await p.locator('.option.on').count(),1,'Removing a run must not transfer an add to a set')
 await p.click('#cancel');await p.click('#action')
 await plan('8♠')
 assert.equal(await p.locator('.option.on').count(),2,'A surviving set keeps its add')
 await p.click('#cancel')
 await p.evaluate(()=>{
   state.groups=[{opener:1,cards:['8♥','9♥','10♥'],owners:[1,1,1]}]
   state.hands[0]=['5♥','6♥','7♥','K♠']
   aside=['5♥','6♥','7♥'];bundles=[aside.slice()];persist();pull('6♥')
 })
 assert(await p.evaluate(()=>aside.includes('5♥')&&aside.includes('7♥')&&link['7♥']===0&&link['5♥']===undefined),'Former bundle stays private after linking')
}
for(const middle of [0,1,2]){
 await fixture(2)
 const before=await p.evaluate(middle=>{
  state=R.deal(R.deck,null,0,R.scoring.sharedDefaults)
  state.hands[0]=middle===2?['6♥','K♠']:['5♥','6♥','K♠']
  state.discard=middle===2?['7♥','8♥']:[middle?'7♥':'9♣'];state.head=state.discard[0]
  state.stock=middle?['A♣']:['A♣','7♥']
  if(!middle)state=R.apply(state,{type:'draw'})
  clear();aside=[];link={};bundles=[];render()
  return JSON.stringify(state)
 },middle)
 await p.click('#hint')
 if(middle){
  await p.click('#action')
  if(middle===2){
   await p.click('#cancel')
   assert.equal(await p.evaluate(()=>JSON.stringify(state)),before)
   await p.click('#action')
  }
  await p.click('#pickupWin')
 }
 assert.equal(await p.innerText('#ok'),'Confirm WIN')
 await p.click('#cancel')
 assert.equal(await p.evaluate(()=>JSON.stringify(state)),before)
 if(!middle){
  await p.click('#win16')
  await p.evaluate(()=>{const ok=el('ok');state=structuredClone(state);ok.click()})
  assert.equal(await p.evaluate(()=>JSON.stringify(state)),before)
  await p.click('#cancel')
 }
}
await checkDependencies()
 await fixture(0)
 assert.equal(await p.evaluate(()=>link['5♥']),0,'Hidden chain should be reconstructed')

await p.click(shelf('5♥'));assert((await p.innerText('#confirm')).includes('J♥'));await p.click('#cancel')
await p.click(shelf('6♥'));await p.click('#pull');assert(await p.evaluate(()=>aside.includes('5♥')&&link['5♥']===undefined))
await p.click(card('6♥'));await p.click('#sideButton');assert.equal(await p.evaluate(()=>link['5♥']),0)
const base=await p.evaluate(()=>state)
await p.click(card('3♣'));await p.click('#action')
const toggle=label=>p.locator('.option').filter({hasText:label}).first().locator('button').click()
const toggleLink=card=>p.getByRole('button',{name:new RegExp('Link to Pim '+card+'$')}).click()
await toggle('K♠');await toggle('K♠');assert.equal(await p.locator('.option.on').count(),0)
await toggleLink('7♥');await toggleLink('6♥');await toggleLink('5♥');await toggleLink('J♥');await toggleLink('6♥')
assert.equal(await p.locator('.option.on').count(),2);await p.click('#cancel');assert.deepEqual(await p.evaluate(()=>state),base)
await p.click('#action')
for(const c of ['7♥','6♥','5♥','J♥'])await toggleLink(c)
await p.click('#ok')
console.log(await p.evaluate(()=>[state.seat,state.groups[0],state.discard.at(-1)]))
assert.deepEqual(await p.evaluate(()=>[state.seat,state.groups[0].cards,state.discard.at(-1)]),[1,['5♥','6♥','7♥','8♥','9♥','10♥','J♥'],'3♣'])
await fixture(2)
for(const c of ['5♥','6♥','7♥','J♥'])await p.click(card(c))
await p.click('#sideButton')
assert.equal(await p.evaluate(()=>Object.keys(link).length),4);assert.deepEqual(err,[])
 await p.reload();assert.equal(await p.evaluate(()=>Object.keys(link).length),4)
 await fixture(1)
 assert(await p.isDisabled('.back'))

await p.click(card('J♥'));await p.click('#sideButton');assert.equal(await p.locator('#shelf .card').count(),1)
const first=await p.locator(card('7♥')).boundingBox(),last=await p.locator(card('3♣')).boundingBox()
await p.mouse.move(first.x+15,first.y+25);await p.mouse.down();await p.mouse.move(last.x+last.width*.75,last.y+60,{steps:10})
await p.waitForTimeout(2960)
assert(await p.evaluate(()=>!!drag&&state.phase==='pick'));await p.mouse.up()
await p.waitForTimeout(410)
console.log(await p.evaluate(()=>[state.seat,state.phase,state.hands[0],aside,el('turn').innerText]))
assert(await p.evaluate(()=>state.hands[0].indexOf('7♥')>state.hands[0].indexOf('3♣')&&state.phase==='play'&&state.seat===3))
assert.deepEqual(await p.evaluate(()=>fans),[['3♣','7♥']])
await p.click(card('K♣'))
await p.waitForTimeout(2850)
assert(await p.evaluate(()=>selected.includes('K♣')&&state.hands[0].includes('K♣')))
assert.deepEqual(err,[])
 await p.reload();assert(await p.evaluate(()=>state.hands[0].indexOf('7♥')>state.hands[0].indexOf('3♣')&&aside.includes('J♥')))
 console.log('Review, link continuity and bot-time organization passed')
}finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
