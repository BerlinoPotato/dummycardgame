const assert=require('node:assert/strict')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))
async function check(){
 const browser=await chromium.launch({channel:process.env.BROWSER||'msedge',headless:true})
 try{
 const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(3000)
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
 assert.equal(await p.evaluate(()=>scoreNumber.format(12900)),'+12900')
 const reasons=await p.evaluate(()=>{
  const names=['นา','วานร','สาลี่','ลั่นทม'],base={winners:[2],transfers:[]}
  const fine={kind:'fool',from:1,to:0,cards:['7♥','8♥','9♥'],waived:true}
  data.locale='th'
  const lines=[base,{...base,winningDiscard:{from:1,card:'7♥'}},{...base,transfers:[fine,{...fine,to:2}]}]
   .map(r=>winningDiscardLine(r,names)?.textContent??null)
  data.locale='en'
  return lines
 })
 assert.deepEqual(reasons,[null,'วานร ทิ้งโง่ 7♥ ให้สาลี่เก็บไปน็อค','วานร ทิ้งโง่ 7♥ ให้สาลี่เก็บไปน็อค'])
 const click=id=>p.click('#'+id)
 await p.click('#clubSetup')
 assert(await p.isVisible('#rates'))
 assert(await p.isChecked('#opening #randomSeats'))
 await p.uncheck('#opening #randomSeats')
 assert.equal(await p.locator('#rates [data-common]').count(),1,'common price')
 assert.doesNotMatch(await p.innerText('#rates'),/฿|บาท|baht/i)
 const openGroups=async()=>{
  const closed=p.locator('#rates details:not([open]) > summary')
  while(await closed.count())await closed.first().click()
 }
 const editRate=async(selector,value)=>{
  await p.click(selector+' + .rateNumber')
  await p.fill('#rateEditor .exactRate',value)
  await click('rateSave')
 }
 assert(await p.isVisible('#rates [name=win] + .rateNumber'),'editable win score opens an exact-value dialog')
 await p.click('#rates [name=win] + .rateNumber')
 const exact=p.locator('#rateEditor .exactRate'),limits=p.locator('#rateEditor .limits input')
 await limits.first().fill('25')
 await limits.last().fill('150')
 await exact.fill('151')
 assert(await p.isDisabled('#rateSave'))
 await exact.fill('115')
 await p.locator('#rateEditor [type=range]').press('ArrowRight')
 assert.equal(await exact.inputValue(),'150')
 await click('rateCancel')
 assert.equal(await p.inputValue('#rates [name=win]'),'100')
 await openGroups()
 assert.match(await p.innerText('#rates'),/before your next turn/)
 await p.click('#rates [name=dark] + .rateNumber')
 await p.locator('#rateEditor [type=range]').press('ArrowRight')
 assert.equal(await exact.inputValue(),'3')
 await exact.fill('17')
 assert(await p.isDisabled('#rateSave'))
 await p.keyboard.press('Escape')
 assert.equal(await p.locator('#rateEditor[open]').count(),0)
 assert.equal(await p.inputValue('#rates [name=dark]'),'2')
 await p.click('#rates [name=win] + .rateNumber')
 await p.getByRole('button',{name:'Off',exact:true}).click()
 await click('rateSave')
 assert.equal(await p.inputValue('#rates [name=win]'),'0')
 await editRate('#rates [name=win]','100')
 for(const rate of ['65','50']){
  await editRate('#rates [data-common]',rate)
  for(const k of ['publicHead','publicSpeto','link','full','reveal','hold','fool'])assert.equal(await p.inputValue('#rates [name='+k+']'),rate,k)
  assert.equal(await p.inputValue('#rates [name=win]'),'100')
  assert.equal(await p.inputValue('#rates [name=head]'),'50')
 }
 const scope='#opening [name=darkBonuses]'
 assert.equal(await p.locator(scope+'[type=radio]').count(),2)
 assert.equal(await p.inputValue(scope+':checked'),'win')
 await p.locator(scope+':checked').press('ArrowRight')
 assert(await p.isChecked(scope+'[value=all]'))
 const choice='#opening [name=foolAll]'
 assert.equal(await p.locator(choice+'[type=radio]').count(),2)
 assert.equal(await p.inputValue(choice+':checked'),'winner')
 await p.check(choice+'[value=all]')
 await editRate('#opening [name=fool]','85')
 assert.equal(await p.inputValue('#rates [data-common]'),'')
 for(const width of [320,375,390,430]){
  await p.setViewportSize({width,height:844})
  for(let i=0;i<2;i++){
   await click('setupLang')
   await openGroups()
   assert.equal(await p.isChecked('#opening #randomSeats'),false)
   assert.equal(await p.inputValue(scope+':checked'),'all')
   assert.equal(await p.inputValue(choice+':checked'),'all')
   assert.equal(await p.inputValue('#opening [name=fool]'),'85')
   assert.equal(await p.inputValue('#rates [data-common]'),'')
   assert(await p.locator('#rates .rateChoice label').evaluateAll(labels=>labels.every(label=>{
    const row=label.getBoundingClientRect(),group=label.closest('fieldset').getBoundingClientRect()
    return row.height>=44&&row.left>=group.left-1&&row.right<=group.right+1&&label.scrollWidth<=label.clientWidth+1
   })),width+'px radio labels fit')
  }
 }
 await p.setViewportSize({width:390,height:844})
 await click('setupLang')
 await openGroups()
 assert.match(await p.innerText('#rates'),/ก่อนถึงตาคุณอีกครั้ง/)
 assert.match(await p.locator(choice+':checked').locator('..').innerText(),/ผู้เล่นอื่นทุกคน/)
 for(const label of ['แต้มพิเศษหัว','เกิดหัว','เกิดสเปโต','โชว์สเปโตคู่'])assert((await p.innerText('#rates')).includes(label),label)
 await click('setupLang')
 assert.equal(await p.locator('#rates [name=publicHead]').count(),1)
 assert.equal(await p.inputValue('[name=reveal]'),'50')
 await editRate('#opening [name=win]','75')
 await p.press('#startTable','Enter')
 await p.evaluate(()=>{// A random deal can open the Speto prompt before the locked-rate check.
  Session.shuffle=()=>{Session.shuffle=()=>R.deck.slice();return ['A♠','3♥','4♦','2♠']}})
 await click('drawNow');await click('drawNow')
 await click('menu');await click('lockedRules')
 assert(await p.isDisabled('#panel #randomSeats'))
 assert(await p.locator('#panel [name=darkBonuses]').evaluateAll(options=>options.length===2&&options.every(x=>x.matches(':disabled'))))
 assert.equal(await p.inputValue('#panel [name=darkBonuses]:checked'),'all')
 assert.equal(await p.evaluate(()=>state.prices.darkBonuses),true)
 assert.equal(await p.isChecked('#panel #randomSeats'),false)
 assert.equal(await p.evaluate(()=>state.randomSeats),false)
 assert.equal(await p.inputValue('#panel input[name=win]'),'75')
 assert(await p.isDisabled('#panel input[name=win]'))
 assert(await p.locator('#panel [name=foolAll]').evaluateAll(options=>options.length===2&&options.every(x=>x.matches(':disabled'))))
 assert.equal(await p.inputValue('#panel [name=foolAll]:checked'),'all')
 await click('returnMenu');await p.locator('#panel').getByRole('button',{name:'ไทย',exact:true}).click();await click('close')
 await click('menu')
 assert.match(await p.innerText('#panel'),/สองใหญ่ 2♣.*แหม่มใหญ่ Q♠/)
 assert.deepEqual(await p.evaluate(()=>['Q♠','2♣'].map(card=>paymentText(
  {kind:'publicSpeto',card,to:1,amount:50,factor:1},[0],['Nok','Pim']).cause)),
  ['Pim เกิด แหม่มใหญ่ Q♠','Pim เกิด สองใหญ่ 2♣'])
 assert.deepEqual(await p.evaluate(()=>['Q♠','2♣'].map(card=>paymentText(
  {kind:'hold',cards:[card],to:0,from:1,amount:50,factor:1},[1],['คุณ','วานร']).cause)),
  ['วานร อม แหม่มใหญ่','วานร อม สองใหญ่'])
 await click('close')
 await p.evaluate(()=>{
  const h=['2♣','4♣','6♠','7♠','8♠','9♠','6♦'],discard=['3♣']
  const stock=R.deck.filter(c=>!h.includes(c)&&!discard.includes(c))
  stock.unshift(...stock.splice(stock.indexOf('10♦'),1))
  Object.assign(state,{hands:[h,stock.splice(0,7),stock.splice(0,7),stock.splice(0,7)],stock,discard,head:'3♣'})
  persist();render()
 })
 await p.click('#cards .card');await click('cancel')
 assert.equal(await p.evaluate(()=>state.events.length),0)
 await p.click('#cards .card');await click('ok')
 await p.evaluate(()=>perform(moves().find(a=>a.type==='meld')))
 assert.match(await p.innerText('#confirm'),/เกิดชุดนี้ไหม\?/)
 assert.equal(await p.innerText('#ok'),'เกิด')
 await click('cancel')
 for(const locale of ['en','th']){
  await p.evaluate(lang=>{data.locale=lang;render()},locale)
  await click('win16')
  assert.equal(await p.locator('#confirm .priceRow,#confirm .reviewList h3').count(),0)
  assert(await p.locator('#confirm .rowCards .receiptCard').count()>0)
  for(const id of ['ok','cancel']){
   assert.equal(await p.locator('#'+id).evaluate(b=>getComputedStyle(b).fontWeight),'400')
  }
  assert(await p.locator('#confirm').evaluate(x=>x.scrollWidth<=x.clientWidth))
  await click('cancel')
 }
 assert.equal(await p.evaluate(()=>data.history.length),0)
 await click('win16')
 await click('ok')
 await p.waitForSelector('#winningPlay')
 assert.equal(await p.locator('#bill').count(),0)
 assert.equal(await p.evaluate(()=>billQueue.length),0)
 assert.match(await p.innerText('#winningPlay'),/น็อคมืด/)
 assert.equal(await p.locator('#winningPlay .closing img').count(),1)
 assert(!await p.isVisible('#results'))
 await click('inspect');assert(!await p.isVisible('#winningPlay'))
 await click('inspect');await click('toChart')
 await p.waitForSelector('#receipt')
 assert.match(await p.innerText('#results h2'),/ชนะมืด/)
 assert.equal(await p.evaluate(()=>data.history[0].scores[0]),125)
 await p.reload();await click('toChart');await p.waitForSelector('#receipt')
 assert.equal(await p.evaluate(()=>state.prices.foolAll),true)
 assert.equal(await p.evaluate(()=>data.history.length),1)
 const bars=p.locator('#netChart button')
 const handNet=await p.evaluate(()=>data.history[0].net)
 assert.deepEqual(await bars.locator('b').allTextContents(),handNet.map(n=>n.toLocaleString('en',{signDisplay:'exceptZero',useGrouping:false})))
 const beforeChart=await p.evaluate(()=>JSON.stringify([state,data.history,localStorage.getItem(Session.key)]))
 for(let i=0;i<4;i++){
  if(i===2)await bars.nth(i).press('Enter')
  else await bars.nth(i).tap()
  assert.equal(await p.locator('.people button').nth(i).getAttribute('aria-pressed'),'true')
  assert.equal(await p.innerText('#receipt .balance b:last-child small'),'คะแนนสุทธิ')
  assert((await p.innerText('#receipt .balance b:last-child')).includes(handNet[i]+' คะแนน'))
  await click('backToNet')
  assert(await bars.nth(i).evaluate(b=>document.activeElement===b))
 }
 assert.equal(await p.evaluate(()=>JSON.stringify([state,data.history,localStorage.getItem(Session.key)])),beforeChart)
 for(const lang of ['en','th']){
  await click('seeTable');await p.evaluate(()=>el('lang').click());await click('seeResult')
  assert.equal(await p.innerText('#netChart h3'),lang==='en'?'Net points':'คะแนนสุทธิ')
 }
 await bars.first().tap()
 assert.match(await p.innerText('#receipt .balance'),/คะแนนสุทธิ\s*\+/)
 assert.deepEqual(await p.locator('#receipt h3').allTextContents(),['รายละเอียดคะแนน'])
 assert.equal(await p.locator('#receipt .balance b').count(),3)
 assert.equal(await p.evaluate(()=>paymentText({kind:'fool',from:1,to:0},[1],['คุณ','Pim']).cause),'Pim ตีโง่')
 assert(await p.locator('#receipt h3 span').first().evaluate(e=>parseFloat(getComputedStyle(e).borderRadius)>10))
 assert.equal(await p.locator('#receipt summary').first().evaluate(e=>getComputedStyle(e,'::before').content),'none')
 assert.equal(await p.evaluate(()=>netLabel(0)),'0 คะแนน')
 for(const label of ['เกิดหัว','เกิด สองใหญ่']){
  const awards=p.locator('#receipt summary').filter({hasText:label})
  if(label==='เกิด สองใหญ่')assert.match(await awards.textContent(),/เกิด สองใหญ่.*2♣/)
  assert.deepEqual(await awards.locator('b').allTextContents(),['+600 คะแนน'])
  assert.match(await awards.locator('small').innerText(),/รับจาก ทุกคน/)
 }
 await p.locator('#receipt .people button').nth(1).tap()
 assert.match(await p.innerText('#receipt .balance'),/คะแนนสุทธิ\s*-/)
 assert.equal(await p.locator('.balance b:last-child').evaluate(e=>getComputedStyle(e).color),'rgb(157, 62, 78)')
 assert.match(await p.innerText('#receipt'),/จ่ายให้ คุณ/)
 assert.equal(await p.locator('#seeTable').count(),1)
 await p.tap('#receiptDetails')
 const finished=await p.evaluate(()=>{
  el('receipt').scrollTop=50
  return {cards:JSON.stringify(state),history:JSON.stringify(data.history),scroll:el('receipt').scrollTop}
 })
 await p.tap('#seeTable')
 assert.equal(await p.innerText('#seeResult'),'สรุปผล')
 assert(await p.evaluate(()=>{
  const menu=el('menu').getBoundingClientRect(),summary=el('seeResult').getBoundingClientRect()
  return menu.left>=summary.right||menu.right<=summary.left||menu.top>=summary.bottom||menu.bottom<=summary.top
 }),'menu clears Summary on finished table')
 assert(!await p.isVisible('#results'))
 assert(await p.isDisabled('.back'))
 await p.tap('#openTitle')
 assert.equal(await p.locator('#zoom .fullSet').count(),await p.evaluate(()=>state.groups.length))
 await p.tap('#zoom .closeSets')
 await p.tap('#seeResult')
 assert.equal(await p.innerText('#receipt .people [aria-pressed=true]'),'Pim')
 assert.equal(await p.getAttribute('#receiptDetails','aria-expanded'),'true')
 assert.deepEqual(await p.evaluate(()=>({cards:JSON.stringify(state),history:JSON.stringify(data.history),scroll:el('receipt').scrollTop})),finished)
 await click('seeTable')
 await p.evaluate(()=>el('lang').click())
 await click('seeResult')
 assert.equal(await p.innerText('#seeTable'),'Table')
 assert(await p.evaluate(()=>[...el('receipt').querySelectorAll('details')].every(x=>x.open)))
 await click('seeTable')
 await p.evaluate(()=>el('lang').click())
 await click('menu');await click('editNames')
 await p.locator('#rename input').nth(1).fill('Pimmy')
 await p.click('#rename .primary');await click('seeResult')
 assert.equal(await p.innerText('#receipt .people [aria-pressed=true]'),'Pimmy')
 await click('seeTable');await click('menu');await click('editNames')
 await p.locator('#rename input').nth(1).fill('Pim')
 await p.click('#rename .primary');await click('seeResult')
 assert.equal(await p.innerText('#receipt .people [aria-pressed=true]'),'Pim')
 await p.locator('#receipt .people button').first().tap()
 const original=await p.evaluate(()=>data.history)
 await p.evaluate(()=>{
  data.history[0].transfers.find(e=>!R.scoring.isAward(e)&&e.to===0).cover='<span id="unexpected-cover"></span>'
 })
 await p.locator('#receipt .people button').first().click()
 assert.equal(await p.locator('#unexpected-cover').count(),0)
 await p.evaluate(()=>{delete data.history[0].transfers.find(e=>!R.scoring.isAward(e)&&e.to===0).cover})
 await p.click('#receipt summary')
 assert(await p.isVisible('#receipt details[open] p'))
 const suits=new Set()
 let sawTen=false
 assert(await p.locator('#receipt summary .receiptCard').first().evaluate(c=>c.children.length===2),'rank and raised suit')
 assert(await p.locator('#receipt h3:last-of-type ~ details summary .receiptCard').evaluateAll(cards=>cards.some(c=>c.textContent==='Q♠')),'held Speto payment')
 // Card values are now shown only when the stock decides the hand.
 await p.evaluate(()=>{
  const s={...state,winner:null,stock:[],hands:state.hands.map(h=>h.slice())}
  s.hands[0]=['10♦','4♣','5♥','7♠']
  receipt(el('results'),R.scoring.receipt(s),tableSeats.map(name),()=>{})
 })
 for(let i=0;i<4;i++){
  await p.locator('#receipt .people button').nth(i).click()
  const tokens=await p.locator('#receipt details').evaluateAll(rows=>rows.flatMap(row=>{
   row.open=true
   return [...row.querySelectorAll('.receiptCard')].map(c=>{
    const b=c.getBoundingClientRect(),[rank,suit]=[...c.children].map(x=>x.getBoundingClientRect())
    const fits=rank.left>=b.left&&rank.bottom<=b.bottom&&suit.top>=b.top&&suit.right<=b.right&&
     suit.top<rank.top&&suit.right>rank.right&&b.width===30&&b.height===42
    return [c.textContent,getComputedStyle(c).color,fits]
   })
  }))
  for(const [card,color,fits] of tokens){
   assert(fits,card+' placement')
   if(card==='10♦')sawTen=true
   suits.add(card.at(-1))
   assert.equal(color,/[♦♥]/u.test(card)?'rgb(191, 12, 26)':'rgb(0, 0, 0)',card)
  }
  assert(await p.evaluate(()=>el('results').scrollWidth<=el('results').clientWidth+1))
 }
 assert.equal(suits.size,4)
 assert(sawTen,'two-digit rank')
 for(const locale of ['en','th']){

  const sample=await p.evaluate(lang=>{
   data.locale=lang
   const s=R.deal(R.deck,null,0,R.scoring.sharedDefaults,4)
   Object.assign(s,{winner:0,down:'4♠',phase:'end',hands:[[],[],[],[]],
    groups:[{cards:['8♠','8♥','8♦'],owners:[0,0,0],opener:0}],
    events:[{kind:'reveal',from:null,to:1,cards:['Q♠','2♣'],turn:1}]})
   const r=R.scoring.receipt(s),names=['Bee','Nok','Pim','Bank']
   const d=document.createElement('div')
   receipt(d,r,names,()=>{},0)
   const full=d.textContent
   receipt(d,{...r,transfers:[{kind:'link',turn:4,from:0,to:2,waived:true,amount:50,factor:1,cards:['7♠']}]},names,()=>{},0)
   return {net:r.net,full,reason:paymentText(r.transfers.find(x=>x.kind==='unopened'),[1],names).card,zero:d.querySelector('details').textContent}
  },locale)
  assert.equal(sample.reason,null)
  assert.deepEqual(sample.net,[550,-50,-250,-250])
  assert.match(sample.full,/Paid to Nok|จ่ายให้ Nok/)
  for(const text of locale==='en'?['Points added','Points deducted','Net points']:['คะแนนเพิ่ม','คะแนนลด','คะแนนสุทธิ'])assert(sample.full.includes(text))
  assert.match(sample.zero,/Paid to Pim|จ่ายให้ Pim/)
  assert.match(sample.zero,locale==='en'?/No change/:/คะแนนไม่เปลี่ยน/)
  const summary=await p.evaluate(lang=>{
   data.locale=lang
   const group=(cards,opener)=>({cards,opener,owners:cards.map(()=>opener)})
   let s=R.deal(R.deck,null,0,R.scoring.sharedDefaults,4)
   s.phase='play';s.turn=1;s.head='A♦';s.discard=[s.head]
   s.groups=[group(['8♠','9♠','10♠'],2),group(['3♦','4♦','5♦'],0),group(['3♥','4♥','5♥'],1)]
   s.hands[0]=['J♠','8♥','9♦'];s.hands[1]=['Q♠','9♥']
   for(const [type,card] of [['add','J♠'],['discard','8♥'],['draw'],['add','Q♠']])
    s=R.apply(s,R.legal(R.view(s,s.seat)).find(a=>a.type===type&&a.card===card))
   s.phase='end'
   const report=R.scoring.receipt(s)
   const d=document.createElement('div')
   receipt(d,report,['Bee','Nok','Pim','Bank'],()=>{},0)
   if(!d.querySelector('h3 ~ details ~ h3'))throw Error('missing points after payments')
   return [...d.querySelectorAll('summary')].find(x=>x.querySelector('small')).textContent
  },locale)
  assert.match(summary,locale==='en'?/Bee enabled Nok to link Q♠.*Nok.*-150 points/:/Bee ถูกฝากสเปโต แหม่มใหญ่ Q♠.*Nok.*-150 คะแนน/)
  await p.evaluate(lang=>{data.locale=lang;tableResults()},locale)
  await bars.first().tap()
  if(locale==='en'){
   assert.match(await p.innerText('#receipt .balance'),/Net points\s*\+/)
   assert.deepEqual(await p.evaluate(()=>{
    const names=['You','Nok','Pim','Bank']
    const cover={kind:'publicHead',to:2,from:0,amount:150,factor:3,turn:5,cover:'8♠',cards:['8♠','9♠','10♠']}
    const report=e=>paymentText(e,[e.from],names)
    const award={...cover,cover:null,factor:1,amount:50}
    return [report(cover),report({...cover,waived:true}).direction,
     paymentGroups([award,{...award,from:1},{...award,turn:7,from:3}],2).map(g=>g.payers)]
   }),[{cause:'You · Head assist',card:'8♠',direction:'You -150 · Pim +150'},'You 0 · Pim 0',[[0,1],[3]]])
  }
  assert.equal(await p.locator('#receiptDetails').count(),1,'missing Details action')
  for(const [width,height] of [[320,568],[390,844],[667,375],[844,390],[744,1133],[1133,744],[834,1194],[1194,834],[1032,1376],[1376,1032]]){
   await p.setViewportSize({width,height})
   await p.tap('#receiptDetails')
   const metrics=await p.evaluate(()=>{
    const size=q=>parseFloat(getComputedStyle(el('receipt').querySelector(q)).fontSize)
    const card=el('receipt').querySelector('.receiptCard')
    return {width:card.offsetWidth,height:card.offsetHeight,summary:size('summary'),copy:size('details p'),amount:size('summary b'),
     balance:size('.balance b:last-child'),part:size('.balance b'),expanded:[...el('receipt').querySelectorAll('details')].every(x=>x.open)}
   })
   assert(metrics.width===(width>=900?35:30)&&metrics.height*5===metrics.width*7&&metrics.summary>=19&&metrics.copy>=19&&
    metrics.amount>=21&&metrics.balance>metrics.part&&metrics.expanded,'expanded details and type sizes at '+width+': '+JSON.stringify(metrics))
   for(const end of [true,false]){
    assert(await p.evaluate(end=>{
     const body=el('receipt')
     body.scrollTop=end?body.scrollHeight:0
     return (!end||innerHeight>600||body.scrollTop>0)&&body.scrollWidth<=body.clientWidth+1&&
      [...el('results').querySelectorAll('h2,.buttons button')].every(x=>{
       const b=x.getBoundingClientRect()
       return b.top>=0&&b.bottom<=innerHeight&&b.left>=0&&b.right<=innerWidth&&
        x.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2))
      })
    },end),locale+' '+width+' pinned controls')
    if(end){
     await p.tap('#receiptDetails')
     assert(await p.locator('#receipt').evaluate(e=>e.scrollHeight-e.clientHeight-e.scrollTop<=1),
      locale+' '+width+' keep final payments visible after collapse')
     await p.tap('#receiptDetails')
    }
   }
   await p.tap('#receiptDetails')
   assert.equal(await p.locator('#receipt details[open]').count(),0)
   await p.locator('#receipt .people button').nth(1).tap()
   await p.locator('#receipt .people button').first().tap()
  }
 }
 await p.setViewportSize({width:390,height:844})
 assert.deepEqual(await p.evaluate(()=>data.history),original)
 await p.setViewportSize({width:320,height:568})
 for(const net of [[100,-50,-50,0],[0,0,0,0],[1250,-1250,0,0],[2500000,-2500000,0,0]]){
  await p.evaluate(net=>receipt(el('results'),{...data.history[0],net},['W'.repeat(16),'Pim','Nok','Bank']),net)
  const shapes=await bars.evaluateAll(bs=>bs.map(b=>{
   const fill=b.querySelector('.netFill').getBoundingClientRect()
   const label=b.querySelector('b'),r=b.getBoundingClientRect()
   return {top:fill.top,bottom:fill.bottom,h:fill.height,inside:b.scrollWidth<=r.width+1&&label.scrollWidth<=r.width+1}
  }))
  assert.equal(await bars.first().locator('b').textContent(),net[0].toLocaleString('en',{signDisplay:'exceptZero',useGrouping:false}))
  assert.equal(shapes.length,4)
  assert(shapes.every(s=>s.inside),JSON.stringify(shapes))
  assert.equal(shapes[0].bottom,shapes[1].top)
  assert.equal(shapes[3].h,0)
  if(net[0]===100){
   assert(shapes[0].h>0&&Math.abs(shapes[0].h-2*shapes[1].h)<1)
   assert.equal(shapes[1].h,shapes[2].h)
  }else if(!net[0])assert(shapes.every(s=>s.h===0))
  await bars.last().tap()
  assert.equal(await p.innerText('.people [aria-pressed=true]'),'Bank')
 }
 await p.setViewportSize({width:390,height:844})
 await p.evaluate(()=>tableResults())
 await click('history')
 assert.equal(await p.locator('#results .scoreLine').count(),4)
 assert.deepEqual(await p.locator('#results .scoreLine b').allTextContents(),[...handNet].sort((a,b)=>b-a).map(n=>n.toLocaleString('en',{signDisplay:'exceptZero',useGrouping:false})))
 assert.equal(await p.locator('#hand1 > span').count(),3)
 await click('hand1');await click('next')
 assert(!await p.isVisible('#seeResult'))
 assert.deepEqual(await p.evaluate(()=>[state.round,data.history.length]),[2,1])
 await click('menu');await click('restart');await click('restart')
 await click('startTable');await click('drawNow')
 while(await p.innerText('#drawNow')==='จั่วใหม่')await click('drawNow')
 await click('drawNow');await p.reload()
 assert.equal(await p.evaluate(()=>data.archives[0].history.length),1)
 await click('menu');await click('history');await click('archive0')
 assert(await p.isVisible('#hand1'));assert.deepEqual(errors,[])
 const last=await p.evaluate(()=>{
  el('panel').close();clearTimeout(timer);clear();botLine=null
  state=R.deal(R.deck,null,0,R.scoring.sharedDefaults)
  state.discard.push(...state.stock.splice(1))
  state=R.apply(state,{type:'draw'})
  state=R.apply(state,{type:'discard',card:state.hands[0][0]})
  data.history=[R.scoring.receipt(state)]
  aside=[];bundles=[];link={};render()
  return state
 })
 assert.equal(last.stock.length,0)
 assert(await p.isVisible('#winningPlay'));await click('toChart')
 await click('seeTable')
 assert.equal(await p.locator('#hand button,#shelf button,#cards [data-card]').count(),0)
 await click('expandPile')
 assert.deepEqual(await p.locator('#zoom .largeCards .card').evaluateAll(cs=>cs.map(c=>c.ariaLabel.split(' ')[0])),last.discard)
 await click('zoom .closeSets')
 await click('seeResult')
 assert.deepEqual(await p.evaluate(()=>state),last)
 for(const dark of [false,true]){
  await p.evaluate(dark=>{
   el('results').close()
   data.locale='th'
   const win=state.winner=2
   state.down='Q♠';state.wasDark=dark
   state.groups=['3♥ 3♦ 3♠','10♥ J♥ Q♥ K♥','9♠ 10♠ J♠'].map((s,i)=>{
    const cards=s.split(' '),opener=i===2?0:win
    return {cards,owners:cards.map(()=>opener),opener}
   })
   state.events=[]
   data.history=[R.scoring.receipt(state)]
   data.latestReplay={round:state.round,steps:[
    {seat:win,moves:[{type:'meld',cards:state.groups[0].cards}]},
    ...dark?[]:[{seat:win,moves:[{type:'discard',card:'5♦'}]}],
    {seat:win,moves:[{type:'meld',cards:state.groups[1].cards},{type:'knock'}]}]}
   render()
  },dark)
  assert.equal(await p.locator('#winningPlay img').count(),dark?8:5)
  assert(await p.evaluate(()=>el('goNext').offsetWidth>110&&document.querySelector('.closing').offsetLeft>document.querySelector('.last').offsetLeft),'winning cards and actions side by side')
  assert.match(await p.innerText('#winningPlay'),/คว่ำแหม่มใหญ่ Q♠ และเป็นดัมมี่ด้วย/)
  await click('toChart')
 }
 await p.evaluate(()=>{
  el('results').close();state.winner=null;state.down=null
  data.history=[{...data.history[0],winners:[1,2],scores:[0,185,185,0]}]
  render()
 })
 assert.match(await p.innerText('#winningPlay'),/185/)
 assert.equal(await p.locator('#winningPlay img').count(),0)
 await click('goNext');await p.waitForFunction(()=>state.round===2)
 assert.deepEqual(errors,[])
 console.log('PASS setup, locked rates, cancel, dark receipt, reload, archive and mobile layout')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
