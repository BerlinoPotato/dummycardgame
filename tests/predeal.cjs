const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))
const a=require('node:assert/strict')
async function run(){
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:390,height:844}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(4500)
  await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
  async function start(holder=0,rate=100){
   await p.evaluate(({holder,rate})=>{
    el('opening').close();clearTimeout(timer);clear();main.style.visibility=''
    data.locale='th';sound=false
    const cards=R.deck.filter(c=>!['2♣','Q♠'].includes(c))
    cards.splice(holder,0,'2♣');cards.splice(holder+4,0,'Q♠')
    Session.start(data,cards,0,{...R.scoring.sharedDefaults,reveal:rate},[],false)
    state=data.state;beginDeal()
   },{holder,rate})
  }
  await start()
  await p.waitForSelector('#skipDeal')
  a.ok(!await p.isVisible('#confirm'))
  await p.tap('#skipDeal')
  await p.waitForSelector('#confirm.askPair')
  a.equal(await p.locator('#cards .card').count(),0)
  a.match(await p.innerText('#confirm'),/โชว์แล้วรับ 100 คะแนนจากทุกคน/)
  a.ok(await p.evaluate(()=>el('confirm').getBoundingClientRect().bottom<Math.min(...[...el('hand').children].map(c=>c.getBoundingClientRect().top))&&getComputedStyle(el('confirm')).backgroundColor.startsWith('rgba')))
  await p.reload();await p.waitForSelector('#confirm.askPair')
  await p.tap('#ok')
  await p.waitForSelector('#ackPair')
  a.equal(await p.locator('#cards .card').count(),0)
  await p.reload();await p.waitForSelector('#ackPair')
  await p.tap('#ackPair');await p.waitForSelector('#cards .headCard')
  a.equal(await p.locator('#shownPair').count(),0)
  a.equal(await p.evaluate(()=>state.events.length),1)
  await p.emulateMedia({reducedMotion:'reduce'})
  await start(0,0);await p.tap('#cancel')
  await p.reload();await p.waitForSelector('#cards .headCard')
  a.ok(!await p.isVisible('#confirm'))
  await start(2,100);await p.waitForSelector('#ackPair')
  a.equal(await p.locator('#cards .card').count(),0)
  await p.tap('#ackPair');await p.waitForSelector('#cards .headCard')
  a.deepEqual(await p.evaluate(()=>[state.seat,state.events[0].to,state.turn]),[0,2,0])
  await p.evaluate(()=>{
   const d=R.deck.filter(c=>!['Q♠','2♣'].includes(c))
   d.unshift('Q♠');d.splice(3,0,'2♣')
   state=R.startDeal(d,null,0,R.scoring.sharedDefaults,3)
   data.locale='en';render()
  })
  await p.waitForSelector('#confirm.askPair')
  a.equal(await p.locator('#hand .card').count(),9)
  a.ok(await p.evaluate(()=>el('confirm').getBoundingClientRect().bottom<Math.min(...[...el('hand').children].map(c=>c.getBoundingClientRect().top))))
  a.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
