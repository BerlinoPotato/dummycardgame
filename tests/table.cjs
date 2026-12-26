const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))
const R=require('../src/rules')
const file=require('url').pathToFileURL(process.cwd()+'/index.html').href
const server=http.createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname.slice('/dummy/'.length)||'index.html'
 const mime={'index.html':'text/html; charset=utf-8','sw.js':'application/javascript','manifest.webmanifest':'application/manifest+json'}
 const type=/^icons\/icon-\d+\.png$/.test(path)?'image/png':mime[path]
 if(!type){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',type)
 res.end(fs.readFileSync(path))
})
async function test(){
 const b=await chromium.launch({channel:process.env.BROWSER||'msedge',headless:true})
 try{
 const p=await b.newPage({offline:true}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(3500)
 await p.goto(file)
 await p.setViewportSize({width:390,height:844})
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.evaluate(()=>{
  el('opening').close();clearTimeout(timer);clear();leaveClub()
  state=R.deal(R.deck,null,0,R.scoring.sharedDefaults)
  state.discard=['4♣','K♥','9♥','9♠'];state.head='4♣'
  state.hands[0]=['K♠','K♦','K♣','10♥','J♥','Q♥','3♦']
  aliases[0]='Bee';render();claim('K♥')
 })
 assert(await p.locator('#confirm .targetList button .card').count()>6)
 assert(await p.evaluate(()=>{
  const grid=document.querySelector('#confirm .targetList')
  return grid.children[0].offsetTop===grid.children[1].offsetTop&&grid.scrollHeight>grid.clientHeight&&
   new DOMMatrix(getComputedStyle(grid.querySelector('.stackPreview>span:first-child')).transform).b<0&&
   new DOMMatrix(getComputedStyle(grid.querySelector('.stackPreview>span:last-child')).transform).b>0
 }))
 const choices=p.locator('#confirm .targetList'),area=await choices.boundingBox()
 await p.mouse.move(area.x+30,area.y+area.height-20);await p.mouse.down()
 await p.mouse.move(area.x+30,area.y+20,{steps:8});await p.mouse.up()
 assert(await choices.evaluate(list=>list.scrollTop>0))
 assert.equal(await choices.locator('[aria-pressed=true]').count(),0,'Scrolling choices preserves the pending pickup')
 await p.setViewportSize({width:1600,height:900})
 assert(await p.evaluate(()=>{
  const corners=[...document.querySelector('#confirm .targetList button').querySelectorAll('.card')].map(x=>x.getBoundingClientRect().left)
  return corners.every((x,i)=>!i||x-corners[i-1]>=14)
 }),'desktop choices keep each rank and suit visible')
 await p.setViewportSize({width:390,height:844})
 await p.click('#confirm .targetList button:nth-child(2)')
 assert(await p.locator('#confirm .outcome .receiptCard').count()>0)
 assert(await p.locator('#confirm .outcome .card').evaluateAll(cards=>
  cards.length>=3&&cards.every(card=>card.offsetWidth===cards[0].offsetWidth)))
 await p.click('#cancel')
 assert.deepEqual(await p.evaluate(()=>[state.discard.length,state.groups.length]),[4,0])
 await p.evaluate(()=>claim('K♥'))
 await p.click('#confirm .targetList button:nth-child(2)')
 await p.click('#ok')
 assert.equal(await p.evaluate(()=>state.groups.length),1)
 assert(await p.evaluate(()=>getComputedStyle(el('cards')).animationName==='none'&&
  el('who').textContent.includes('Bee')&&el('who').offsetWidth>=26&&el('hand').querySelector('.card').offsetWidth>=100))
 await p.evaluate(()=>{
  state.groups=[{cards:['5♥','6♥','7♥'],owners:[0,0,0],opener:0}]
  state.hands[0]=['8♥','9♥','3♦','4♠','5♠','6♠']
  aside=['8♥','9♥'];bundles=[];link={};clear();render()
  perform(waitingPlays('8♥')[0])
 })
 assert.equal(await p.locator('#confirm.publish .outcome .card').count(),5)
 await p.click('#cancel')
 assert.equal(await p.evaluate(()=>state.groups[0].cards.length),3)
 await p.evaluate(()=>{selected=['4♠','5♠','6♠'];render();perform(fanMove(selected))})
 assert.equal(await p.locator('#confirm.publish .single .card').count(),3)
 await p.click('#ok')
 assert.equal(await p.evaluate(()=>state.groups.length),2)
 await p.evaluate(()=>{
  clear();state=R.deal(R.deck);state.discard=['4♣','7♥','K♠','9♦']
  state.hands[0]=['4♥','5♥','6♥','8♥','9♥','10♥','3♣'];render();claim('7♥')
 })
 const straight=p.locator('#confirm .targetList button').filter({has:p.locator('.stackPreview>span:nth-child(7)')}).first()
 await straight.click()
 const outcome=p.locator('#confirm .outcome .stackPreview'),row=await outcome.boundingBox()
 await p.mouse.move(row.x+row.width-20,row.y+35);await p.mouse.down()
 await p.mouse.move(row.x+20,row.y+35,{steps:8});await p.mouse.up()
 assert(await outcome.evaluate(list=>list.scrollLeft>0))
 assert.equal(await straight.getAttribute('aria-pressed'),'true')
 await p.click('#cancel')
 await p.evaluate(()=>localStorage.clear())
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.setViewportSize({width:1280,height:720})
 await p.reload()
 await p.click('#clubSetup')
 assert(await p.isVisible('#opening'))
 await p.click('#rates [name=win] + .rateNumber')
 await p.fill('#rateEditor .exactRate','175')
 await p.click('#rateSave')
 for(const lang of ['en','th']){
  await p.click('#readGuide')
  assert(await p.evaluate(()=>Math.abs(el('bookTitle').getBoundingClientRect().top-el('closeBook').getBoundingClientRect().top)<15),'guide title and Back share a row')
  assert.equal(await p.innerText('#bookTitle'),lang==='en'?'Dummy guide':'คู่มือ Dummy')
  for(const [i,count] of [5,8,4].entries()){
   await p.locator('#manual nav button').nth(i).click()
   assert.equal(await p.locator('#manual details').count(),count)
   await p.locator('#manual summary').last().click()
   assert(await p.locator('#manual details').last().locator('p').isVisible())
  }
  if(lang==='en')await p.click('#closeBook')
  else await p.keyboard.press('Escape')
  assert.equal(await p.inputValue('#rates [name=win]'),'175')
  await p.click('#setupLang')
 }
 await p.reload()
 const start=async()=>{
  await p.click('#clubSetup')
  await p.click('#startTable')
  await p.click('#drawNow')
  while(await p.locator('#drawNow').innerText()==='Redraw')await p.click('#drawNow')
  await p.click('#drawNow')
 }
 await p.evaluate(()=>{
  const shuffle=Session.shuffle,draws=[['2♣','A♣','Q♠','A♦'],['5♠','K♠']]
  Session.shuffle=()=>{if(draws.length)return draws.shift();Session.shuffle=shuffle;return R.deck.slice()}
  window.dealSoundStarts=[];window.flightTimes=[];window.flights=[];window.dealt=0;window.starts=0;window.stops=0
  const proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop
  proto.start=function(...args){if(document.querySelector('.air')){starts++;dealSoundStarts.push(args[0])}return start.apply(this,args)}
  proto.stop=function(...args){stops++;return stop.apply(this,args)}
  const original=cue
  cue=(type,n)=>{if(type==='deal')dealt++;original(type,n)}
  new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.className==='air'&&n.isConnected){flights.push(+n.dataset.seat);flightTimes.push(n.getAnimations()[0].effect.getTiming().duration)}}))).observe(document.body,{childList:true})
 })
 await start()
 await p.waitForFunction(()=>!main.inert,null,{timeout:21000})
 assert.deepEqual(await p.evaluate(()=>flightTimes),Array(28).fill(225))
 assert.deepEqual(await p.evaluate(()=>flights),Array.from({length:28},(_,i)=>(3+i)%4))
 assert.deepEqual(await p.evaluate(()=>[dealt,state.dealer,state.seat,state.hands[3][0],state.stock.length,document.querySelectorAll('.fan img').length]),[28,3,3,'2♠',23,21])
 assert.equal(await p.evaluate(()=>starts),28*5,'five paper layers for each flight')
 assert(await p.evaluate(()=>dealSoundStarts.every((at,i)=>i%5!==4||Math.abs(at-dealSoundStarts[i-4]-.184)<.001)),'landing sound follows the opening flight')
 await p.evaluate(()=>{
  clearTimeout(timer);schedule=()=>{}
  starts=stops=dealt=0;beginDeal();el('skipDeal').click()
 })
 await p.waitForTimeout(550)
 assert.deepEqual(await p.evaluate(()=>[dealt,starts,stops>=5,main.inert]),[1,5,true,false])
 await p.emulateMedia({reducedMotion:'reduce'})
 assert.deepEqual(await p.evaluate(()=>{
  dealt=0;beginDeal()
  const n=dealt,old=ctx.createBuffer
  let buffers=0
  ctx.createBuffer=function(...a){buffers++;return old.apply(this,a)}
  voices.Play='Off';beginDeal()
  voices.Play='Paper';sound=false;beginDeal()
  sound=true;persist()
  return [n,buffers]
 }),[1,0])
 await p.reload()
 assert.equal(await p.evaluate(()=>state.seat),3)
 await p.emulateMedia({reducedMotion:'reduce'})
 const release=fs.readFileSync('src/version.txt','utf8').trim()
 assert.match(release,/^\d+\.\d+\.\d{3}$/)
 assert.equal(await p.title(),'Dummy 2 · '+release)
 await p.click('#menu')
 assert.equal(await p.innerText('#panel h2'),await p.title())
 await p.click('#close')
 assert.equal(await p.locator('#hand .card').count(),7)
 await p.evaluate(()=>localStorage.setItem('dummy.v2.solo.v1','invalid'))
 await p.reload()
 assert(await p.isVisible('#clubPlay'),'Unreadable save should still offer a new game')
 await start()
 assert.equal(await p.evaluate(()=>localStorage.getItem('dummy.v2.solo.v1')),'invalid')
 await p.reload()
 assert.equal(await p.evaluate(()=>state.round),1)
 assert.equal(await p.isVisible('#opening'),false)
 assert.equal(await p.evaluate(()=>localStorage.getItem('dummy.v2.solo.v1')),'invalid')
 await p.evaluate(()=>localStorage.clear())
 const click=async sel=>{
  const b=p.locator(sel).first()
  if(sel.startsWith('#hand ')){
   const r=await b.boundingBox()
   return b.click({position:{x:r.width*.18,y:r.height*.18}})
  }
  return b.click()
 }
 const fixture=async(hand,discard,phase='pick',groups=[])=>{
  const s=R.deal(R.deck)
  s.hands[0]=hand;s.phase=phase;s.discard=discard;s.groups=groups
  const rest=R.deck.filter(c=>![...hand,...discard,...groups.flatMap(g=>g.cards)].includes(c))
  for(let i=1;i<4;i++)s.hands[i]=rest.splice(0,6)
  s.stock=rest
  await p.evaluate(state=>localStorage.setItem('dummy.v2.solo.v1',JSON.stringify({state,locale:'en',version:1})),s)
  await p.reload()
 }
 const card=c=>'#hand [data-card="'+c+'"]'
 await fixture(['5♥','7♥','6♣','6♦','K♣'],['6♥','9♥'])
 await click('#cards .card');assert.equal(await p.locator('#confirm .targetList button').count(),2)
 await click('#cancel');assert.equal(await p.locator('#hand .card').count(),5)
 await click('#cards .card');await click('#confirm .targetList button');await click('#ok')
 assert.equal(await p.locator('#mine .pack').count(),1)
 assert.equal(await p.locator('#builder,#organize,dialog[open]').count(),0)
 await click('#lang');await p.reload();assert.equal(await p.getAttribute('html','lang'),'th')
 const rows=[['5♥','6♥','7♥'],['9♠','9♥','9♦'],['4♠','4♥','4♦','4♣']].map((cards,i)=>({cards,owners:cards.map(()=>[2,1,0][i])}))
 const touch=await p.context().newCDPSession(p)
 await touch.send('Emulation.setTouchEmulationEnabled',{enabled:true})
 async function drag(from,to,cancel=false){
  const xy=async sel=>{const b=p.locator(sel),r=await b.boundingBox()
   if(sel===from&&sel.startsWith('#hand '))return b.evaluate(card=>{
    // Grab the printed rank, since the bounding box includes empty rotated corners.
    const r=card.getBoundingClientRect(),a=(parseFloat(getComputedStyle(card).rotate)||0)*Math.PI/180
    const x=-.35*card.offsetWidth,y=-.31*card.offsetHeight
    return {x:r.left+r.width/2+x*Math.cos(a)-y*Math.sin(a),y:r.top+r.height/2+x*Math.sin(a)+y*Math.cos(a)}
   })
   if(sel.startsWith('#hand '))return b.evaluate(card=>{
    const r=card.getBoundingClientRect(),y=r.top+24
    const visible=[]
    for(let x=r.left;x<r.right;x++)if(card.contains(document.elementFromPoint(x,y)))visible.push(x)
    return {x:visible[Math.floor(visible.length*.75)],y}
   })
   return {x:r.x+r.width*.7,y:r.y+r.height*.5}}
  for(const [type,touchPoints] of [['touchStart',[await xy(from)]],['touchMove',[await xy(to)]],[cancel?'touchCancel':'touchEnd',[]]])
   await touch.send('Input.dispatchTouchEvent',{type,touchPoints})
 }
 await fixture(['10♠','8♥','K♣'],['J♦'],'play',[{cards:['5♦','6♦','7♦'],owners:[2,2,2]},...rows.slice(1),{cards:['2♠','2♦','2♣','2♥'],owners:[1,1,1,3],opener:1}])
 assert.equal(await p.locator('#rack3 [data-group="3"] .card').count(),1)
 assert.equal(await p.locator('#rack1 [data-group="3"] .card').count(),3)
 await click('#rack3 [data-group="3"]')
 assert.equal(await p.locator('#zoom .card').count(),4)
 await click('#zoom .buttons button:last-child')
 await click(card('8♥'));await click('#sideButton');await p.reload()
 await click('#shelf button');await click('#away');await click('#cancel')
 assert.equal(await p.locator('#shelf button').count(),1)
 await click('#shelf button');await click('#pull')
 assert.equal(await p.locator('#hand .card').count(),3)
 await click('#rack2 .pack')
 const heading=await p.innerText('#zoom h2')
 await click('#zoom .buttons button:last-child')
 await fixture(['A♠','8♦'],['Q♠','J♥','K♦','K♠'])
 await click('#hint')
 const hint=await p.innerText('#status')
 await p.setViewportSize({width:667,height:375})
 await fixture(R.deck.slice(0,9),['J♦'])
 await p.evaluate(()=>setAside(state.hands[0].slice(0,8)))
 console.log('legacy group, pickup, fitted shelf',heading,hint)
 assert.match(heading,/Nok/)
 assert.match(hint,/Keep J♥ K♦$/)
 assert(await p.evaluate(()=>{
  const shelf=el('shelf'),bounds=shelf.getBoundingClientRect()
  return shelf.children.length===8&&[...shelf.children].every(card=>{
   const r=card.getBoundingClientRect()
   return r.left>=bounds.left&&r.right<=bounds.right&&card.contains(document.elementFromPoint(r.left+6,r.top+14))
  })
 }),'all eight private cards fit and can be tapped without scrolling')
 await p.locator('#shelf button:last-child').click()
 await click('#pull')
 for(const [width,height] of [[667,375],[844,390],[932,430],[740,360],[915,412],[1133,666],[1133,744],[1366,1024],[390,844]]){
  await p.setViewportSize({width,height})
  await fixture(['8♥','9♣','K♥','K♦','K♠','2♦'],['3♦','J♣','6♠'],'play',rows)
  await drag(card('8♥'),card('9♣'),true)
  assert.equal(await p.locator('#hand .card').first().getAttribute('data-card'),'8♥')
  await drag(card('8♥'),card('9♣'));await p.reload()
  assert.equal(await p.locator('#hand .card').first().getAttribute('data-card'),'9♣')
  assert.deepEqual(await p.evaluate(()=>fans),[['9♣','8♥']])
  await drag(card('8♥'),'[data-group="0"]');await click('#ok')
  await click(card('9♣'));await click('[data-group="1"]');await click('#ok')
  for(const c of ['K♥','K♦','K♠'])await click(card(c))
  await click('#action');await click('#ok')
  assert.equal(await p.locator('.pack').count(),6)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await click('#action');await click('#ok');await p.reload()
  assert.match(await p.innerText('dialog[open]'),/110/)
  console.log(width,'passed')
 }
 await p.setViewportSize({width:915,height:412})
 await p.setViewportSize({width:390,height:844})
 await fixture(R.deck.slice(0,14),R.deck.slice(14,30))
 assert(await p.evaluate(()=>{const r=document.querySelector('#cards');return r.scrollWidth<=r.clientWidth||getComputedStyle(r.lastChild).touchAction.includes('pan-x')}),'long discard row can scroll by touch')
 await p.locator('.back').press('Enter');assert.equal(await p.locator('#hand .card').count(),15)
 assert.equal(await p.locator('#builder,#organize,dialog[open]').count(),0)
 assert.equal(await p.evaluate(()=>new Set([...el('hand').children].map(b=>b.dataset.row)).size),1)
 assert(await p.evaluate(()=>el('hand').scrollWidth<=el('hand').clientWidth&&document.documentElement.scrollWidth<=innerWidth))
 assert(await p.evaluate(()=>el('hand').lastChild.getBoundingClientRect().right<=innerWidth))
 await p.setViewportSize({width:915,height:412})
 await p.evaluate(()=>localStorage.clear());await p.reload()
 await start();await p.clock.install()
 let reload=false
 for(let step=0;step<700;step++){
  const data=await p.evaluate(()=>JSON.parse(localStorage.getItem('dummy.v2.solo.v1')))
  const s=data.state
  if(s.phase==='end'){
   await click('#toChart')
   if(s.round===4)break
   await click('#next')
  }else if(await p.locator('#ackPair:visible').count()){
   await click('#ackPair')
  }else if(s.phase==='pair'&&s.seat===0){
   await click('#confirm #ok')
  }else if(s.seat!==0||await p.evaluate(()=>!human())){
   if(!reload){await p.reload();reload=true}
   await p.clock.fastForward(3000)
  }else{
   await p.evaluate(()=>{document.querySelector('#hint').click();document.querySelector('#action').click();document.querySelector('#confirm[open] #ok')?.click()})
  }
 }
 assert(await p.locator('#results[open]').count())
 assert.match(await p.innerText('#results'),/Hand 4/)
 await click('#next');await p.reload();assert.equal(await p.evaluate(()=>state.round),5);assert.equal(await p.locator('#hand .card').count(),7)
 console.log('four hands, bot resume and restart passed')
 await p.context().setOffline(false)
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const url='http://127.0.0.1:'+server.address().port+'/dummy/'
 await p.goto(url);await start();await p.waitForSelector('[data-offline="ready"]')
 await p.context().setOffline(true);await p.reload()
 assert.equal(await p.locator('#hand .card').count(),7)
 assert.deepEqual(errors,[]);console.log('offline reload passed')
 }finally{await b.close();server.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
