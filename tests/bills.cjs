const assert=require('node:assert/strict')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await b.newPage({offline:true,viewport:{width:390,height:844}})
  p.setDefaultTimeout(2200)
  await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
  assert.equal(await p.inputValue('[data-duration]'),'3')
  await p.fill('[data-duration]','1')
  await p.reload()
  assert.equal(await p.inputValue('[data-duration]'),'1')
  await p.evaluate(()=>{
   el('opening').close()
   const rows=[{kind:'fool',from:[1],to:[2],amount:100},{kind:'win',from:[0,1,3],to:[2],amount:50}]
   announceBills([],rows,name)
   announceBills(rows,rows,name)
  })
  assert.match(await p.innerText('#bill'),/Pim.*100.*Nok/s)
  await p.click('#bill button')
  assert.match(await p.innerText('#bill'),/Nok.*150/s)
  assert(await p.isVisible('#bill progress'))
  await p.waitForSelector('#bill',{state:'detached'})
  console.log('PASS local preference, queue, close, timeout and duplicate suppression')
 }finally{await b.close()}
})()
