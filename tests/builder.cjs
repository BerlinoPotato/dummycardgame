const assert=require('node:assert/strict')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))

async function test(){
 const browser=await chromium.launch({channel:process.env.BROWSER||'msedge',headless:true})
 try{
  const p=await browser.newPage({offline:true,hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(3500)
  await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
  const run=['5♥','6♥','7♥'],set=['K♠','K♦','K♣']
  const original=await p.evaluate(hand=>{
   clearTimeout(timer);clear();botLine=null
   el('opening').close();main.style.visibility=''
   const pool=R.deck.filter(c=>!hand.includes(c))
   const hands=[hand,pool.splice(0,7),pool.splice(0,7),pool.splice(0,7)]
   state={...R.deal(R.deck),hands,discard:[pool.pop()],stock:pool,phase:'play'}
   aside=['2♣'];bundles=[];link={};persist();render()
   return state
  },[...run,...set,'2♣','3♣'])
  assert(await p.isVisible('#organize'),'Human play must offer the private tray')
  const free=c=>p.locator('#free12 [data-c="'+c+'"]')
  const bin=i=>p.locator('.bin12').nth(i)
  await p.click('#organize')
  assert.equal(await free('2♣').count(),0)
  await free('5♥').press('Enter')
  assert.equal(await bin(0).locator('.mini12').count(),1)
  await p.click('#back12')
  assert.deepEqual(await p.evaluate(()=>[aside,bundles,state]),[['2♣'],[],original])
  await p.click('#organize')
  await p.click('#plus12')
  for(const c of run)await free(c).dragTo(bin(0))
  assert.equal(await bin(0).locator('.mini12').count(),3)
  for(const c of set.slice(0,2))await free(c).dragTo(bin(1))
  assert(await p.isDisabled('#keep12'),'Incomplete second group blocks saving')
  await free(set[2]).dragTo(bin(1))
  assert.equal(await bin(1).locator('.mini12').count(),3)
  await p.evaluate(()=>{
   const originalCue=cue
   window.trayCues=[]
   cue=(type,count)=>{trayCues.push(type);originalCue(type,count)}
  })
  await p.tap('#keep12')
  assert.deepEqual(await p.evaluate(()=>trayCues),['keep'])
  const snapshot=()=>p.evaluate(()=>[aside,bundles,state])
  const expected=[['2♣',...run,...set],[run,set],original]
  assert.deepEqual(await snapshot(),expected)
  await p.reload()
  assert.deepEqual(await snapshot(),expected)

  await p.setViewportSize({width:375,height:667})
  await p.evaluate(()=>{
   aside=[];bundles=[];state.hands[0].push(...state.stock.splice(0,14));persist();render()
  })
  await p.tap('#organize')
  const touch=await p.context().newCDPSession(p)
  const center=async locator=>{
   const {x,y,width,height}=await locator.boundingBox()
   return {x:x+width/2,y:y+height/2}
  }
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[await center(free('5♥'))]})
  await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[await center(bin(0))]})
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  assert.equal(await bin(0).locator('.mini12').count(),1)
  await bin(0).locator('.mini12').tap()
  assert.equal(await free('5♥').count(),1)
  await p.locator('#free12 .mini12').last().tap()
  assert.equal(await bin(0).locator('.mini12').count(),1)
  await p.keyboard.press('Escape')
  assert.deepEqual(await p.evaluate(()=>aside),[])
  assert.deepEqual(errors,[])
  console.log('Private tray passed drag, incomplete groups, keyboard, cancel, reload and touch')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
