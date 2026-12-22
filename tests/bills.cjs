const assert=require('node:assert/strict')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await b.newPage({offline:true,viewport:{width:320,height:844}})
  p.setDefaultTimeout(2200)
  await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
  assert.equal(await p.inputValue('[data-duration]'),'3')
  await p.fill('[data-duration]','1')
  await p.reload()
  assert.equal(await p.inputValue('[data-duration]'),'1')
  for(const locale of ['en','th']){
   await p.evaluate(lang=>{
    data.locale=lang
    el('opening').close()
    const rows=[{kind:'fool',from:[1],to:[2],amount:100},{kind:'win',from:[0,1,3],to:[2],amount:50}]
    announceBills([],rows,name)
    announceBills(rows,rows,name)
   },locale)
   assert.match(await p.innerText('#bill'),locale==='en'?/Pim -100 points · Nok \+100 points/:/Pim -100 คะแนน · Nok \+100 คะแนน/)
   await p.click('#bill button')
   assert.match(await p.innerText('#bill'),locale==='en'?/Pim -50 points · Bank -50 points · Nok \+150 points/:/Pim -50 คะแนน · Bank -50 คะแนน · Nok \+150 คะแนน/)
   assert(await p.isVisible('#bill progress'))
   assert(await p.locator('#bill').evaluate(b=>b.scrollWidth<=b.clientWidth))
   await p.waitForSelector('#bill',{state:'detached'})
  }
  console.log('PASS local preference, queue, close, timeout and duplicate suppression')
 }finally{await b.close()}
})()
