const assert=require('node:assert/strict')
const {randomUUID}=require('node:crypto')
const path=require('node:path')
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../../../../yahtzee')]}))
const {openRooms}=require('../server/rooms')
const {listen}=require('../server/http')

async function run(){
 const key=randomUUID(),rooms=openRooms({key}),server=await listen(rooms,0)
 let browser
 try{
  browser=await chromium.launch({channel:'msedge',headless:true,args:['--mute-audio']})
  const page=await browser.newPage({locale:'en-US',viewport:{width:390,height:844},reducedMotion:'reduce'})
  page.setDefaultTimeout(6000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto('http://127.0.0.1:'+server.address().port+'/')
  await page.evaluate(()=>{
   const seats=[{kind:'human',name:'Host'},{kind:'human',name:'Pim',profile:{avatarId:'nok',status:'Hello <team>',pastelColor:'#aecdef'}},{kind:'robot',name:'Robot'}]
   const receipt={round:1,winners:[1],net:[-15,15,0],dark:true,playedAt:Date.now()-10*86400000}
   RecentPlayers.record({id:'previous',me:0,seats,game:{receipts:[receipt]}})
  })
  await page.click('#clubHistory')
  assert.equal(await page.locator('#panel [data-profile]').count(),0)
  await page.getByRole('button',{name:'30 days',exact:true}).click()
  await page.locator('#panel [data-profile]').click()
  await page.getByText('Hello <team>',{exact:true}).waitFor()
  assert.equal(await page.locator('.recentProfile .resultPortrait').evaluate(img=>img.src===clubAsset('char-nok')&&img.naturalWidth>0),true)
  assert.equal(await page.locator('.recentProfile').getByRole('button',{name:'Invite',exact:true}).count(),0)
  await page.click('#profileClose')
  await page.getByRole('button',{name:'Back',exact:true}).click()
  await page.click('#together')
  await page.fill('#adminKey',key);await page.click('#authorize')
  await page.fill('#hostName','Host');await page.click('#create')
  await page.click('#recentRoomPlayers')
  await page.getByRole('button',{name:'30 days',exact:true}).click()
  await page.locator('#roomRecent [data-profile]').click()
  await page.locator('.recentProfile').getByRole('button',{name:'Invite',exact:true}).click()
  await page.waitForSelector('#inviteLink')
  assert.match(await page.inputValue('#inviteLink'),/#join\/\d{6}\?pin=\d{4}$/)
  assert.deepEqual(errors,[])
  console.log('Recent players: date filter, persistent public profile, Solo boundary and live host invitation passed')
 }finally{
  if(browser)await browser.close()
  await new Promise(resolve=>server.close(resolve));rooms.close()
 }
}
run().catch(error=>{console.error(error);process.exitCode=1})
