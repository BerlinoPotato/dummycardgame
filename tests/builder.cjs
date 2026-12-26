const assert=require('node:assert/strict')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))
async function test(){
 const browser=await chromium.launch({channel:process.env.BROWSER||'msedge',headless:true})
 try{
  const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:390,height:844}})
  await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
  await p.evaluate(()=>{
   el('opening').close();leaveClub();clear()
   data.locale='th';state=R.deal(R.deck);render()
  })
  const stock=p.locator('.back'),before=await stock.boundingBox()
  assert(before.width>before.height&&before.height>=44,'portrait stock is horizontal with a touch target')
  assert.equal(await stock.getAttribute('aria-label'),'จั่วไพ่ จากสำรับ')
  const size=()=>p.evaluate(()=>state.stock.length),n=await size()
  await p.mouse.move(before.x+15,before.y+15);await p.mouse.down()
  await p.mouse.move(260,300,{steps:6});await p.mouse.up()
  assert.equal(await size(),n,'Moving the stock must preserve the game')
  assert((await stock.boundingBox()).x>before.x+80,'The stock follows the pointer')
  await stock.press('ArrowRight')
  assert((await stock.boundingBox()).x>=187,'Arrow keys move the stock')
  const moved=await stock.boundingBox()
  await p.mouse.move(moved.x+15,moved.y+15);await p.mouse.down()
  await p.mouse.move(389,843,{steps:8});await p.mouse.up()
  // A legal pickup can leave the middle empty. The stock still needs to reflow.
  await p.evaluate(()=>{state.hands[1].push(...state.discard.splice(0));render()})
  await p.setViewportSize({width:320,height:568})
  await p.waitForFunction(()=>{
   const r=document.querySelector('.back').getBoundingClientRect()
   return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight
  },null,{timeout:2500})
  assert.equal(await size(),n)
  await stock.press('Enter')
  assert.equal(await size(),n-1)
  assert.equal(await p.locator('#organize,#builder,dialog[open]').count(),0)
  assert.equal(await p.evaluate(()=>metrics.rows),3)
  const card=p.locator('#hand .card').first(),id=await card.getAttribute('data-card')
  await card.press('Alt+ArrowDown')
  assert.equal(await p.locator('#hand [data-card="'+id+'"]').getAttribute('data-row'),'1')
  await p.reload()
  assert.equal(await p.locator('#hand [data-card="'+id+'"]').getAttribute('data-row'),'1')
  for(const viewport of [{width:1280,height:780},{width:844,height:390}]){
   await p.setViewportSize(viewport)
   await p.reload()
   await p.evaluate(()=>{clear();state=R.deal(R.deck);render()})
   const initial=await stock.boundingBox(),pileSize=await size()
   const target=await p.locator('#hand').boundingBox()
   const x=target.x+target.width*.64,y=target.y+target.height*.5
   const touchLayout=viewport.width===844
   assert.equal(await stock.evaluate(b=>b.parentElement.id),'cards','Untouched stock starts in the pile')
   if(touchLayout){
    const cdp=await p.context().newCDPSession(p)
    const from={x:initial.x+10,y:initial.y+10}
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[from]})
    for(const part of [.2,.4,.6,.8,1])await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{
     x:from.x+(x-from.x)*part,y:from.y+(y-from.y)*part}]})
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await cdp.detach()
   }else{
    await p.mouse.move(initial.x+10,initial.y+10);await p.mouse.down()
    await p.mouse.move(x,y,{steps:10});await p.mouse.up()
   }
   assert.equal(await size(),pileSize,'Moving stock over the hand never draws')
   const overHand=await stock.boundingBox()
   assert(Math.abs(overHand.x-(x-10))<2&&overHand.y+overHand.height>target.y,'Stock sits over the hand')
   await stock.press('ArrowLeft')
   assert.equal(Math.round((await stock.boundingBox()).x),Math.round(overHand.x)-12)
   await p.setViewportSize({width:viewport.width-120,height:viewport.height-50})
   await p.waitForFunction(()=>{
    const r=document.querySelector('.back').getBoundingClientRect()
    return r.right<=innerWidth&&r.bottom<=innerHeight
   },null,{timeout:2500})
   if(touchLayout)await stock.tap()
   else await stock.click()
   assert.equal(await size(),pileSize-1,'Click draws once after repositioning')
  }
  await p.addInitScript(()=>{HTMLElement.prototype.showPopover=undefined})
  await p.reload()
  await p.evaluate(()=>{clear();state=R.deal(R.deck);render()})
  const fallback=await stock.boundingBox(),available=await size()
  await stock.press('ArrowRight')
  assert.equal(Math.round((await stock.boundingBox()).x),Math.round(fallback.x)+12,'Fallback moves without popovers')
  const handRect=await p.locator('#hand').boundingBox()
  await p.mouse.move(fallback.x+24,fallback.y+12);await p.mouse.down()
  await p.mouse.move(handRect.x+100,handRect.y+25,{steps:5});await p.mouse.up()
  assert(await stock.evaluate(b=>{
   const r=b.getBoundingClientRect()
   return r.bottom>el('hand').getBoundingClientRect().top&&b.contains(document.elementFromPoint(r.x+10,r.y+10))
  }),'Fallback stock remains reachable over the hand')
  assert.equal(await size(),available)
  await stock.tap()
  assert.equal(await size(),available-1)
  console.log('Stock repositioning, keyboard draw, inline hand placement and reload passed')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
