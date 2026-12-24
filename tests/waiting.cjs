const assert=require('node:assert/strict')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))
async function test(){
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await browser.newPage({offline:true,hasTouch:true,reducedMotion:'reduce',viewport:{width:390,height:844}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(3000)
  await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
  await p.evaluate(()=>{
   el('opening').close();clearTimeout(timer);clear();main.style.visibility=''
   state=R.deal(R.deck,null,0,R.scoring.sharedDefaults)
   state.phase='play';state.turn=9
   state.groups=['5♥ 6♥ 7♥','Q♣ K♣ A♣'].map(x=>({cards:x.split(' '),owners:[0,0,0],opener:0}))
   state.head='9♦';state.discard=[state.head]
   aside='5♠ 6♠ 7♠ 8♥ 9♥'.split(' ');bundles=[aside.slice(0,3)];link={}
   state.hands[0]=aside.concat('J♦ Q♦ K♦ A♦ 4♣'.split(' '))
   const rest=R.deck.filter(c=>![...state.hands[0],state.head,...state.groups.flatMap(g=>g.cards)].includes(c))
   for(let i=1;i<4;i++)state.hands[i]=rest.splice(0,5)
   state.stock=rest;data.history=[];data.version=2;restoreFans({});persist();render();saveSplit(78);divideSets(78)
  })
  const rail=p.locator('#shelf'),split=p.locator('#cut')
  const dimensions=()=>p.evaluate(()=>[el('mine').querySelector('.card').offsetWidth,el('shelf').firstChild.offsetWidth,el('hand').getBoundingClientRect().top])
  const start=await dimensions()
  assert.deepEqual(start.slice(0,2),[46,46])
  const drag=async(dx,dy)=>{
   const {x,y}=await rail.locator('.card').first().boundingBox()
   await p.mouse.move(x+12,y+24);await p.mouse.down()
   await p.mouse.move(x+12+dx,y+24+dy,{steps:10});await p.mouse.up()
  }
  assert(await rail.evaluate(r=>r.children[3].offsetLeft-r.children[2].offsetLeft>46),'separate held set from linked cards')
  // A sideways gesture can start with a small vertical wobble.
  const origin=await rail.locator('.card').first().boundingBox()
  await p.mouse.move(origin.x+10,origin.y+24);await p.mouse.down()
  await p.mouse.move(origin.x+10,origin.y+16)
  await p.mouse.move(origin.x-80,origin.y-15,{steps:8});await p.mouse.up()
  assert(await p.evaluate(()=>!el('confirm').open&&el('shelf').scrollLeft>0),'sideways swipe must scroll even after initial wobble')
  await rail.press('ArrowLeft')
  await drag(-80,0)
  assert(await p.evaluate(()=>el('shelf').scrollLeft>0&&!el('confirm').open&&!el('mine').scrollLeft))
  await rail.press('ArrowLeft')
  await rail.hover();await p.mouse.wheel(0,110)
  await p.waitForFunction(()=>el('shelf').scrollLeft>0)
  await split.press('End');assert(await p.isHidden('#private'))
  await split.press('Home');assert(await p.isHidden('#publicArea'))
  await split.press('ArrowRight')
  assert.deepEqual(await dimensions(),start)
  await rail.press('ArrowLeft')
  await drag(0,-75)
  assert.equal(await p.innerText('#ok'),'Meld')
  await p.click('#cancel')
  assert.equal(await p.evaluate(()=>aside.length),5)
  await drag(0,-75);await p.click('#ok')
  assert.deepEqual(await p.evaluate(()=>state.groups.at(-1).cards),['5♠','6♠','7♠'])
  await rail.locator('.card').first().tap({position:{x:8,y:12}})
  assert.equal(await p.locator('#confirm .targetList .primary').count(),2,'keep the single-card add as well as the chain')
  await p.keyboard.press('Escape')
  await drag(0,-75)
  assert.equal(await p.innerText('#ok'),'Add')
  await p.click('#ok')
  assert.deepEqual(await p.evaluate(()=>[aside,state.groups[0].cards,state.hands[0].length]),[[],['5♥','6♥','7♥','8♥','9♥'],5])
  await p.evaluate(()=>{
   state.groups.push({cards:['4♥','4♦','4♠'],owners:[1,1,1],opener:1},
    {cards:['5♣','6♣','7♣'],owners:[2,2,2],opener:2})
   state.hands[0]=['4♣','K♦'];aside=['4♣'];link={};persist();render()
  })
  await drag(0,-75)
  assert.equal(await p.locator('#confirm .targetList .primary').count(),2,'choose a target before playing')
  await p.locator('#confirm .targetList .primary').last().click()
  await p.click('#ok')
  assert.deepEqual(await p.evaluate(()=>state.groups.at(-1).cards),['4♣','5♣','6♣','7♣'])
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
