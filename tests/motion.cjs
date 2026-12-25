const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))

async function test(){
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
  const live=process.argv.includes('--live')
  const context=await browser.newContext({offline:!live,viewport:{width:390,height:844}})
  const page=await context.newPage()
  await page.goto(live?'https://berlinopotato.github.io/dummycardgame/':pathToFileURL(process.cwd()+'/index.html').href)
  if(live){
   await page.waitForFunction(()=>navigator.serviceWorker.controller)
   await context.setOffline(true)
   await page.reload()
  }
  const setup=()=>page.evaluate(()=>{
   schedule=()=>{}
   for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close()
   clearTimeout(timer);main.style.visibility='';clear()
   state=R.deal(R.deck,null,0,R.scoring.sharedDefaults)
   state.phase='pick';state.seat=0;data.state=state;render()
  })
  const draw=()=>page.evaluate(()=>{
   const previous=new Set(document.querySelectorAll('.travel'))
   document.querySelector('.back').click()
   return [...document.querySelectorAll('.travel')].filter(f=>!previous.has(f)).map(f=>f.getAnimations()[0].effect.getTiming().duration)
  })
  await setup()
  assert.deepEqual(await draw(),[500])
  await page.click('#menu')
  await page.check('#panel [name="motion-deal"][value="450"]')
  await page.click('#close')
  await setup()
  assert.deepEqual(await draw(),[500])
  await page.click('#menu')
  await page.check('#panel [name="motion-pickup"][value="600"]')
  await page.click('#close')
  await page.reload();await setup()
  assert.deepEqual(await draw(),[600])
  await setup()
  const pickup=await page.evaluate(()=>{
   state.hands[0]=['5♥','6♥','A♠','2♦']
   state.discard=['4♥','9♣'];state.head='4♥'
   render()
   const before=new Set(document.querySelectorAll('.travel'))
   commitMove({type:'take',index:0,cards:['4♥','5♥','6♥']})
   return [...document.querySelectorAll('.travel')].filter(f=>!before.has(f)).map(f=>f.getAnimations()[0].effect.getTiming().duration)
  })
  assert(pickup.length>0&&pickup.every(ms=>ms===600))
  await page.emulateMedia({reducedMotion:'reduce'})
  await setup();assert.deepEqual(await draw(),[])
  await page.emulateMedia({reducedMotion:'no-preference'})
  await setup()
  const deal=await page.evaluate(()=>{
   beginDeal()
   const ms=document.querySelector('.air').getAnimations()[0].effect.getTiming().duration
   el('skipDeal').click()
   return ms
  })
  assert.equal(deal,450)
  console.log('Opening and pickup animation durations, menu, persistence, reduced motion and Skip passed')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
