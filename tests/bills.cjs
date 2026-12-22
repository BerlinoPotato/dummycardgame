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
    el('opening').close();main.style.visibility='';render()
    const rows=[{kind:'speto',from:[3],to:[1],amount:150},{kind:'publicSpeto',from:[0,2,3],to:[1],amount:50}]
    announceBills([],rows,name)
    announceBills(rows,rows,name)
   },locale)
   assert.equal(await p.innerText('#bill strong'),locale==='en'?'Pim +150 points from Bank':'Pim +150 คะแนนจาก Bank')
   await p.click('#bill button')
   assert.equal(await p.innerText('#bill strong'),locale==='en'?'Pim +150 points from everyone':'Pim +150 คะแนนจากทุกคน')
   await p.waitForFunction(()=>Number(document.querySelector('#bill circle')?.getAttribute('stroke-dashoffset'))>0)
   assert(await p.locator('#bill').evaluate(b=>b.scrollWidth<=b.clientWidth))
   await p.waitForSelector('#bill',{state:'detached'})
   await p.evaluate(()=>{
    announceBills([],[{kind:'hold',from:[1],to:[0,2,3],amount:50},{kind:'win',from:[],to:[1],amount:0}],name)
   })
   assert.match(await p.innerText('#bill strong'),/\+50.*Pim/)
   await p.click('#bill button')
   assert.match(await p.innerText('#bill strong'),/Pim.*0/)
   await p.evaluate(()=>{
    clearBills();el('zoom').showModal()
    announceBills([],[{kind:'link',from:[2],to:[1],amount:50}],i=>'PlayerNameLong'+i)
   })
   assert(await p.locator('#zoom #bill').evaluate(b=>b.scrollWidth<=b.clientWidth))
   await p.click('#bill button')
   await p.evaluate(()=>el('zoom').close())
   await p.evaluate(()=>announceBills([],[{kind:'link',from:[2],to:[1],amount:50}],i=>'W'.repeat(15)+i))
   assert(await p.locator('#bill').evaluate(b=>b.offsetHeight<=46&&b.scrollWidth<=b.clientWidth),'long names fit notice row')
   await p.click('#bill button')
  }
  console.log('PASS local preference, queue, close, timeout and duplicate suppression')
 }finally{await b.close()}
})()
