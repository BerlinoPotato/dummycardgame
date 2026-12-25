const assert=require('node:assert/strict')
const fs=require('node:fs')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))

async function test(){
 const browser=await chromium.launch({channel:process.env.BROWSER||'msedge',headless:true})
 try{
  const page=await browser.newPage({offline:true})
  await page.setContent('<body class="readable"><main id="table16"><header><nav><button id="menu">Menu</button></nav></header><button class="card">A</button></main><dialog open><button id="ready">Ready</button><button class="netCol">Score</button></dialog></body>')
  await page.addStyleTag({content:fs.readFileSync('src/table.css','utf8')})
  if(fs.existsSync('src/interface.js'))await page.addScriptTag({path:'src/interface.js'})
  const color=id=>page.locator(id).evaluate(b=>getComputedStyle(b).color)
  assert.equal(await color('#ready'),'rgb(130, 242, 171)','ready action uses confirmation green')
  await page.locator('#ready').evaluate(b=>b.setAttribute('aria-pressed','true'))
  assert.equal(await color('#ready'),'rgb(255, 180, 120)','withdraw readiness uses cancellation orange')
  assert.equal(await color('#menu'),'rgb(137, 215, 255)','table navigation uses information blue')
  assert.match(await page.locator('#menu').evaluate(b=>getComputedStyle(b).backgroundImage),/data:image\/png/)
  assert.equal(await page.locator('.card[data-action-role],.netCol[data-action-role]').count(),0)
  await page.locator('dialog').evaluate(d=>d.insertAdjacentHTML('beforeend','<button id="join">Join</button>'))
  assert.equal(await color('#join'),'rgb(130, 242, 171)')
  await page.locator('body').evaluate(body=>body.insertAdjacentHTML('beforeend',
   '<dialog open id="opening" class="ratesReview"><div id="rates"><details open><summary>คะแนน</summary><button class="rateNumber">150</button></details></div></dialog>'+
   '<dialog open class="historyReview"><div class="hands"><button class="historyHand"><span>ตาที่ 1</span></button></div></dialog>'+
   '<div role="button" class="seat"><b>ผู้เล่น</b></div>'))
  const weights=await page.locator('button,summary,[role=button],[role=button] b,.historyHand span').evaluateAll(nodes=>nodes.map(node=>[node.textContent,getComputedStyle(node).fontWeight]))
  assert.deepEqual(weights.filter(([,weight])=>weight!=='400'),[])
  await page.emulateMedia({forcedColors:'active'})
  assert.equal(await page.locator('#join').evaluate(b=>getComputedStyle(b).borderTopWidth),'1px')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
