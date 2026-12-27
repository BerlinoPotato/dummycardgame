const assert=require('node:assert/strict')
const {randomUUID}=require('node:crypto')
const path=require('node:path')
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../../../../yahtzee')]}))
const {openRooms}=require('../server/rooms')
const {listen}=require('../server/http')

async function test(){
 const key=randomUUID(),rooms=openRooms({key}),server=await listen(rooms,0)
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--mute-audio']})
 try{
  const url='http://127.0.0.1:'+server.address().port+'/'
  const errors=[]
  for(const count of [3,4]){
  const pages=await Promise.all([0,1].map(async()=>{
   const page=await browser.newPage({viewport:{width:390,height:844},locale:'en-US',reducedMotion:'reduce'})
   page.setDefaultTimeout(6000)
   page.on('pageerror',e=>errors.push(e.message))
   return page
  }))
  const [host,guest]=pages
  await host.goto(url)
  await host.evaluate(()=>localStorage.setItem('dummy.v2.profile',JSON.stringify({status:'Bee & Pim'})))
  await host.click('#together')
  await host.fill('#adminKey',key);await host.click('#authorize')
  await host.fill('#hostName','Bee');await host.check('#count [value="'+count+'"]');await host.click('#create')
  await host.getByText('Bee & Pim',{exact:true}).waitFor()
  await host.click('#edit2');await host.check('#kind [value=robot]');await host.click('#saveSeat')
  if(count===4){await host.click('#edit3');await host.check('#kind [value=robot]');await host.click('#saveSeat')}
  await host.click('#invite1')
  await host.waitForSelector('#qr svg')
  const link=await host.inputValue('#inviteLink')
  assert.ok(new URL(link).hash.match(/^#join\/\d{6}\?pin=\d{4}$/))
  await host.evaluate(()=>{
   window.shared=[]
   Object.defineProperty(navigator,'share',{configurable:true,value:async payload=>window.shared.push(payload.url)})
   Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async url=>window.shared.push(url)}})
  })
  await host.click('#shareInvite')
  await host.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:undefined}))
  await host.click('#shareInvite')
  assert.deepEqual(await host.evaluate(()=>window.shared),[link,link])
  if(count===3)await guest.goto(link)
  else{
   await guest.goto(url);await guest.click('#together');await guest.click('#roomTabjoin')
   await guest.fill('#code',await host.inputValue('#code'))
   await guest.fill('#pin',await host.inputValue('#pin'));await guest.click('#preview')
  }
  await guest.fill('#guestName','Pim');await guest.click('#join')
  await host.click('#roomBack')
  await guest.click('#ready')
  await host.waitForFunction(()=>Room.current.seats[1].ready)
  await host.click('#ready')
  await host.click('#dealRoom')
  await Promise.all(pages.map(page=>page.locator('#roomOpening [data-command=draw]').first().click()))
  await host.click('#roomDealCards')
  for(const page of pages){
   await page.waitForFunction(()=>Room.current?.game&&document.querySelectorAll('#hand [data-card]').length>0)
   assert.equal(await page.locator('#hand [data-card]').count(),count===3?9:7)
   assert.equal(await page.locator('#roomOpening').count(),0)
  }
  for(const page of pages)await page.context().close()
  console.log(count+'-seat room: real host and guest, invite, ready, simultaneous opening draw, private hands')
  }
  assert.deepEqual(errors,[])
 }finally{
  await browser.close()
  await new Promise(resolve=>server.close(resolve));rooms.close()
 }
}
test().catch(e=>{console.error(e.message.replace(/#join\/\d+\?pin=\d+/g,'#join/[redacted]'));process.exitCode=1})
