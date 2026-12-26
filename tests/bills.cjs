const assert=require('node:assert/strict')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await b.newPage({offline:true,viewport:{width:320,height:844}})
  p.setDefaultTimeout(2200)
  await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
  await p.click('#clubSetup')
  assert.equal(await p.inputValue('[data-duration]'),'3')
  await p.fill('[data-duration]','1')
  await p.reload()
  await p.click('#clubSetup')
  assert.equal(await p.inputValue('[data-duration]'),'1')
  const speed=kind=>p.locator('#opening [name="motion-'+kind+'"]:checked').inputValue()
  assert.equal(await speed('deal'),'225')
  assert.equal(await speed('pickup'),'500')
  await p.check('#opening [name="motion-deal"][value="450"]')
  assert.equal(await speed('pickup'),'500')
  await p.check('#opening [name="motion-pickup"][value="600"]')
  await p.reload()
  await p.click('#clubSetup')
  assert.equal(await speed('deal'),'450')
  assert.equal(await speed('pickup'),'600')
  assert(await p.evaluate(()=>!Object.keys(readRates(el('rates'))).some(k=>k.startsWith('motion-'))))
  for(const locale of ['en','th']){
   await p.evaluate(lang=>{
    data.locale=lang
    el('opening').close();leaveClub();render()
    announceBills([],[{kind:'full',from:[1],to:[0,2,3],amount:50}],i=>i===1&&lang==='th'?'พิม':name(i))
   },locale)
   assert.equal(await p.innerText('#bill strong'),locale==='en'?'Full meld - Pim pays everyone 50 points each':'พิมตีเต็ม - พิมเสีย 50 คะแนนให้ทุกคน')
   await p.click('#bill button')
   await p.evaluate(()=>announceBills([],[{kind:'full',from:[1],to:[0,2,3],amount:75}],()=>'W'.repeat(16)))
   assert(await p.locator('#bill').evaluate(b=>b.offsetHeight<=46&&b.scrollWidth<=b.clientWidth))
   assert.match(await p.innerText('#bill strong'),/Full meld.*75|ตีเต็ม.*75/s)
   assert.match(await p.getAttribute('#bill strong','aria-label'),/W{16}.*75/)
   await p.click('#bill button')
   await p.evaluate(()=>{
    const rows=[{kind:'speto',from:[3],to:[1],amount:150},{kind:'publicSpeto',from:[0,2,3],to:[1],amount:50}]
    announceBills([],rows,name)
    announceBills(rows,rows,name)
   })
   assert.equal(await p.innerText('#bill strong'),locale==='en'?'Speto assist - Pim +150 points from Bank':'ตีปี้สเปโต - Pim +150 คะแนนจาก Bank')
   await p.click('#bill button')
   assert.equal(await p.innerText('#bill strong'),locale==='en'?'Public Speto - Pim +150 points from everyone':'เกิดสเปโต - Pim +150 คะแนนจากทุกคน')
   await p.waitForFunction(()=>Number(document.querySelector('#bill circle')?.getAttribute('stroke-dashoffset'))>0)
   assert(await p.locator('#bill').evaluate(b=>b.scrollWidth<=b.clientWidth))
   await p.waitForSelector('#bill',{state:'detached'})
   await p.evaluate(()=>{
    announceBills([],[{kind:'hold',from:[1],to:[0,2,3],amount:50},{kind:'win',from:[],to:[1],amount:0}],name)
   })
   assert.match(await p.innerText('#bill strong'),/Pim.*50/)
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
  for(const [width,height] of [[844,390],[1024,768],[1366,768]]){
   await p.setViewportSize({width,height})
   for(const count of [9,25]){
    const ok=await p.evaluate(count=>{
     clearTimeout(timer);state.discard=R.deck.slice(0,count)
     botLine={i:1,msg:'Pim discards',cards:['3♦']};render()
     const position=()=>JSON.stringify(el('cards').getBoundingClientRect())
     const before=position()
     announceBills([],[{kind:'publicSpeto',from:[0,2,3],to:[1],amount:50}],name)
     const r=el('bill').getBoundingClientRect()
     const overlaps=[...document.querySelectorAll('#hand .card,#cards .card')].some(c=>{
      const b=c.getBoundingClientRect()
      return b.left<r.right&&b.right>r.left&&b.top<r.bottom&&b.bottom>r.top
     })
     const result=[!overlaps,before===position(),r.bottom<=el('hand').getBoundingClientRect().top]
     clearBills()
     return result
    },count)
    assert.deepEqual(ok,[true,true,true],width+' notice clears hand and '+count+' discards')
   }
  }
  assert.deepEqual(await p.evaluate(()=>{
   const charges=[{kind:'full',from:[0],to:[1,2,3],amount:50}]
   clearBills();announceBills([],charges.concat(charges),name)
   const active=!!el('bill')&&billQueue.length===1
   state.phase='end';state.winner=null;state.stock=[];render()
   announceBills([],charges,name)
   const finished=[!!el('bill'),billQueue.length]
   state=R.deal(R.deck);render()
   return [active,...finished,!!el('bill')]
  }),[true,false,0,false])
  console.log('PASS queue, expiry, names and notice clearance')
 }finally{await b.close()}
})()
