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
   const c=await p.evaluate(()=>state.stock.at(-1))
   await p.tap('.back');await p.tap('#ok')
   assert(await p.isVisible('#drawReveal'),'Confirmed stock draw shows the large face')
   assert((await p.innerText('#revealTitle')).includes(c))
   assert(await p.evaluate(c=>document.querySelector('#drawReveal img').src===el('hand').lastElementChild.querySelector('img').src&&JSON.parse(localStorage.getItem(Session.key)).state.hands[0].at(-1)===c,c))
   const box=await p.locator('#drawReveal img').boundingBox()
   assert(box.height>p.viewportSize().height*.45&&box.y+box.height<=p.viewportSize().height)
   return c
  }
  await p.tap('.back');await p.tap('#cancel')
  assert(!await p.isVisible('#drawReveal'))
  const first=await draw()
  await p.waitForTimeout(1550)
  assert(await p.isVisible('#drawReveal'))
  await p.waitForSelector('#builder[open]',{timeout:1300})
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
  const sizes=await p.evaluate(()=>['.seat b','.seat small','#score','#status','#action'].map(q=>parseFloat(getComputedStyle(document.querySelector(q)).fontSize)))
  assert(sizes.every((v,i)=>v>=[22,16,16,22,19][i]))
  await p.emulateMedia({reducedMotion:'reduce'})
  for(const [width,height] of [[1133,744],[1024,620],[768,1024],[1366,1024],[844,390],[667,375],[932,430],[390,844],[375,667]]){
   await p.setViewportSize({width,height})
   for(const locale of ['th','en']){
    await p.evaluate(locale=>{data.locale=locale;clear();state=R.deal(R.deck);persist();render()},locale)
    const c=await draw()
    await p.tap('#showTray')
    assert.equal(await p.locator('#builder [data-new]').getAttribute('data-new'),locale==='th'?'ใหม่':'New')
    await p.tap('#back12')
    await p.locator('#hand .card').first().tap()
    assert(await p.evaluate(c=>state.hands[0].at(-1)===c&&document.documentElement.scrollWidth<=innerWidth&&el('hand').getBoundingClientRect().bottom<=innerHeight&&[...document.querySelectorAll('.moves button:not([hidden])')].every(b=>b.scrollWidth<=b.clientWidth+1),c),width+' '+locale)
   }
  }
  await p.evaluate(()=>{clear();state=R.deal(R.deck);state.seat=1;render();commitMove({type:'draw'});clearTimeout(timer)})
  assert(!await p.isVisible('#drawReveal')&&!await p.isVisible('#builder'))
  assert.deepEqual(errors,[])
  console.log('Human-only draw, cancel, timed and tap continuation, saved hand and Thai/English sizing passed',sizes)
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
