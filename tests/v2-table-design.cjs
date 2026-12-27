const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const { chromium } = require(require.resolve('playwright', {paths:[process.cwd(), process.cwd()+'/../yahtzee',process.cwd()+'/../../../yahtzee']}))

async function test() {
 const browser = await chromium.launch({channel:'msedge', headless:true})
 try {
  const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
  await page.goto(pathToFileURL(process.cwd()+'/index.html').href)
  await page.evaluate(()=>{
   leaveClub(); clearTimeout(timer); clear()
   state=R.deal(R.deck,null,0,R.scoring.sharedDefaults)
   state.seat=0;state.phase='play';state.turn=8
   state.groups=[{cards:['7♠','8♠','9♠','10♠'],owners:[1,1,1,2],opener:1}]
   state.discard=['A♠','2♥','4♥','5♦','7♣','8♦','J♣']
   render()
  })
  assert.match(await page.locator('#handHud').innerText(),/^#\d+$/)
  assert.equal(await page.locator('#seat0 img').first().evaluate(e=>e.offsetWidth),40)
  assert.equal(await page.locator('#rack1 .indexMark').first().evaluate(e=>e.offsetHeight),32)
  assert.equal(await page.locator('#hint').isVisible(),false)
  await page.evaluate(()=>{const cards=state.hands[0].slice(0,3);fans=[cards];render()})
  assert(await page.locator('footer .line #splitAll').isVisible())
  await page.locator('#splitAll').click()
  await page.evaluate(()=>{selected=[state.hands[0][0]];render()})
  assert(await page.locator('footer .line #hint').isVisible())
  await page.locator('#hint').click()
  await page.locator('#seat1').click()
  assert.deepEqual(await page.locator('#zoom .inspectSet [data-card]').evaluateAll(es=>es.map(e=>e.dataset.card)),['10♠'])
  assert.equal(await page.locator('#zoom .inspectValue').innerText(),'+10')
  await page.locator('#zoom .closeSets').click()
  await page.locator('#who').click()
  assert(await page.locator('#zoom .inspectPlayer').isVisible())
  await page.locator('#zoom .closeSets').click()
  await page.evaluate(()=>{
   const film={round:2,order:[0,1,2,3],dealer:0,discard:['A♠'],remaining:20,hand:['2♠'],counts:[1,7,7,7],steps:[{seat:2,count:6,moves:[{type:'add',card:'10♠'}],groups:state.groups,charges:[]}]}
   showReplay(film,0)
  })
  const replayBoard=await page.locator('#replayHand').boundingBox()
  assert(Math.abs(replayBoard.y-562)<=8,'replay hand y='+replayBoard.y)
  await page.locator('#replayForward').click()
  assert.equal(await page.locator('#replaySeats button').count(),3)
  await page.locator('#replaySeats button[data-seat="2"]').click()
  assert.deepEqual(await page.locator('#zoom .inspectSet [data-card]').evaluateAll(es=>es.map(e=>e.dataset.card)),['10♠'])
  await page.locator('#zoom .closeSets').click()
  await page.locator('#replayExit').click()
  await page.evaluate(()=>confirmDiscard({type:'discard',card:state.hands[0][0]}))
  const box=await page.locator('#confirm .card').boundingBox()
  assert(Math.abs(box.x+box.width/2-195)<4)
  assert.equal(Math.round(box.width),98)
  assert(await page.locator('#discardReviewPile').isVisible(),'pending discard can inspect pile')
  await page.locator('#discardReviewPile').click()
  assert.equal(await page.locator('#zoom .largeCards .card').count(),7)
  await page.locator('#zoom .closeSets').click()
  assert(await page.locator('#confirm.discardOnly').isVisible())
  await page.locator('#cancel').click()
  const layout=await page.evaluate(()=>{
   state.hands[0]=R.deck.slice(0,24);aside=[];fans=[];positions={};render()
   const hand=el('hand'),bounds=hand.getBoundingClientRect(),cards=[...hand.children]
   const rect=c=>{const r=c.getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom)]}
   return {rows:new Set(cards.map(c=>c.dataset.row)).size,fit:cards.every(c=>{
    const r=c.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.left>=bounds.left-1&&r.right<=bounds.right+1
   }),pile:el('cards').firstElementChild.offsetWidth,stock:document.querySelector('.felt>.back').offsetWidth,zones:rect(el('zones')),hand:rect(hand)}
  })
  assert.deepEqual([layout.rows,layout.fit],[3,true],JSON.stringify(layout))
  assert.match(await page.evaluate(()=>printCard('back')),/back-classic/)
  await page.evaluate(()=>{setTableDeck('cartoon-cast');render()})
  const equipped=await page.evaluate(()=>[el('hand').firstChild.firstChild.src,document.querySelector('.felt>.back img').src])
  assert(equipped.every(src=>decodeURIComponent(src).includes('0 0 140 196')),'equipped cartoon fronts and backs')
  await page.setViewportSize({width:1200,height:540})
  await page.evaluate(()=>render())
  await page.evaluate(()=>el('zoom').close())
  assert.equal(await page.locator('#seat0').getAttribute('role'),'button')
  await page.locator('#seat0').press('Enter')
  assert(await page.locator('#zoom .inspectPlayer').isVisible(),'keyboard desktop inspection')
  console.log(JSON.stringify(layout))
  console.log('390 × 844: hand number, 40px avatars, 32px public sets, contextual controls and own/linked seat inspection passed.')
 } finally { await browser.close() }
}
test().catch(e=>{console.error(e);process.exitCode=1})
