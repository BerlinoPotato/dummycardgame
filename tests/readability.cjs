const assert=require('node:assert/strict')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))
async function test(){
 const b=await chromium.launch({channel:process.env.BROWSER||'msedge',headless:true})
 try{
  const p=await b.newPage({offline:true,hasTouch:true,viewport:{width:1133,height:690}})
  p.setDefaultTimeout(4000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
  await p.evaluate(()=>{
   el('opening').close();main.style.visibility='';state=R.deal(R.deck);persist();render()
  })
  async function draw(){
   const [c,n]=await p.evaluate(()=>[state.stock.at(-1),state.stock.length])
   await p.tap('.back')
   assert(await p.isDisabled('.back'),'One tap must complete the draw')
   await p.evaluate(()=>document.querySelector('.back').click())
   assert.equal(await p.locator('dialog[open]').count(),0)
   assert(await p.evaluate(({c,n})=>{
    const card=el('hand').lastElementChild
    return card.dataset.card===c&&card.matches('.fresh')&&getComputedStyle(card).boxShadow.includes('255, 228, 136')&&
     card.getAttribute('aria-label')===t('New ','ใหม่ ')+c&&state.stock.length===n-1&&
     JSON.parse(localStorage.getItem(Session.key)).state.hands[0].at(-1)===c
   },{c,n}))
   return c
  }
  const first=await draw()
  await p.waitForTimeout(3200)
  assert.equal(await p.locator('dialog[open],#hand .fresh').count(),0)
  await p.reload()
  assert.equal(await p.evaluate(()=>state.hands[0].at(-1)),first)
  assert(await p.isDisabled('.back'))
  await p.evaluate(()=>{clear();state=R.deal(R.deck);persist();render()})
  await draw()
  await p.tap('#organize')
  assert.equal(await p.locator('#builder [data-new]').getAttribute('data-c'),first)
  const source=await p.locator('#free12 [data-new]').boundingBox(),dest=await p.locator('.bin12').boundingBox()
  const x=dest.x+dest.width/2,y=dest.y+dest.height/2
  await p.mouse.move(source.x+10,source.y+10);await p.mouse.down()
  await p.mouse.move(x,y,{steps:6})
  const ghost=await p.locator('#builder .floater').boundingBox()
  assert(ghost&&ghost.x<x&&ghost.x+ghost.width>x&&ghost.y<y&&ghost.y+ghost.height>y,'Drawn card should follow pointer')
  await p.mouse.up()
  assert.equal(await p.locator('.bin12 [data-new]').getAttribute('data-c'),first)
  await p.tap('#back12');await p.tap('#organize')
  assert.equal(await p.locator('#builder [data-new]').count(),0)
  await p.tap('#back12')
  assert(await p.isHidden('#score'))
  const sizes=await p.evaluate(()=>['.seat b','.seat small','#score','#status','#action'].map(q=>parseFloat(getComputedStyle(document.querySelector(q)).fontSize)))
  assert(sizes.every((v,i)=>v>=[22,16,16,22,19][i]))
  await p.emulateMedia({reducedMotion:'reduce'})
  for(const [width,height] of [[1133,744],[1024,620],[768,1024],[1366,1024],[844,390],[667,375],[932,430],[390,844],[375,667]]){
   await p.setViewportSize({width,height})
   for(const locale of ['th','en']){
    await p.evaluate(locale=>{data.locale=locale;clear();state=R.deal(R.deck);persist();render()},locale)
    const c=await draw()
    await p.tap('#organize')
    assert.equal(await p.locator('#builder [data-new]').getAttribute('data-new'),locale==='th'?'ใหม่':'New')
    await p.tap('#back12')
    // Touch the exposed rank, accounting for fan rotation and the next overlapping card.
    const point=await p.evaluate(()=>{
     const b=el('hand').firstElementChild,r=b.getBoundingClientRect()
     for(let y=r.top+6;y<r.bottom;y+=4)for(let x=r.left+5;x<r.right;x+=4)
      if(b.contains(document.elementFromPoint(x,y)))return {x,y}
    })
    assert(point,'the first card has a touchable index')
    await p.touchscreen.tap(point.x,point.y)
    assert(await p.evaluate(c=>state.hands[0].at(-1)===c&&document.documentElement.scrollWidth<=innerWidth&&el('hand').getBoundingClientRect().bottom<=innerHeight&&[...document.querySelectorAll('.moves button:not([hidden])')].every(b=>b.scrollWidth<=b.clientWidth+1),c),width+' '+locale)
   }
  }
  await p.evaluate(()=>{clear();state=R.deal(R.deck);state.seat=1;render();commitMove({type:'draw'});clearTimeout(timer)})
  assert.equal(await p.locator('dialog[open],#hand .fresh').count(),0)
  assert.deepEqual(errors,[])
  console.log('One-tap draw, temporary glow, optional Arrange, saved hand and Thai/English sizing passed',sizes)
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
