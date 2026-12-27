const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {createHash}=require('node:crypto')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../../../yahtzee']}))
const {listen}=require('../server/http')
const {openRooms}=require('../server/rooms')
const game=require('../server/game'),R=require('../src/rules')
// Keep normal commands, projections and settlement. Give seat 2 a reproducible first turn.
function applyCommand(room,me,cmd,now){
 const previous=room.state
 const result=game.applyCommand(room,me,cmd,now)
 if(cmd.action.type==='start'&&room.state.round===1){
  const n=room.seats.length
  const hand='2♠ 3♠ 4♠ 5♠ 6♠ 7♠ 8♠ 9♠ 10♠'.split(' ').slice(0,n===3?9:7)
  const head=n===3?'J♠':'9♠'
  const rest=R.deck.filter(c=>!hand.includes(c)&&c!==head)
  const deck=hand.flatMap(c=>[c,...rest.splice(0,n-1)]).concat(head,rest)
  room.state=R.deal(deck,null,1,room.prices,n,room.randomSeats)
 }
 if(cmd.action.type==='start'&&room.state.round===2&&room.seats.length===4){
  const deck=['2♣',...R.deck.slice(0,3),'Q♠',...R.deck.slice(3).filter(c=>!R.scoring.special(c))]
  room.state=R.startDeal(deck,previous,1,room.prices,4,room.randomSeats,max=>max-1)
 }
 if(cmd.action.type==='start'&&room.state.round===2&&room.seats.length===3){
  // Advance only the absence clock. The real server still controls every move.
  room.turnStart=room.seats[2].seen=now-61000
  if(room.seats[2].onScreen===false)room.seats[2].hiddenSince=now-61000
  // Round 2 starts at seat 3. Avoid a random immediate WIN by the substitute.
  room.state=R.deal(R.deck,previous,1,room.prices,3,room.randomSeats,max=>max-1)
 }
 return result
}
async function readyAll(pages){
 for(const [i,p] of pages.entries()){
  await p.waitForFunction(i=>Room.current.seats.every((s,j)=>j<i?s.ready:s.kind!=='open'),i)
  await p.click('#ready')
  await p.waitForSelector('#ready[aria-pressed=true]')
 }
}
const soloRecord=p=>p.evaluate(()=>localStorage.getItem('dummy.v2.solo.v1'))
async function checkSolo(p,before){
 assert.equal(await soloRecord(p),before,'Room must preserve the Solo save')
 await p.click('#menu')
 await p.click('#solo')
 await p.click('#clubPlay')
 await p.waitForFunction(()=>!Room.active&&human())
 await p.context().setOffline(true)
 const response=await p.reload()
 assert.ok(response.fromServiceWorker())
 assert.equal(await soloRecord(p),before,'Offline Solo must retain the same save')
 assert.deepEqual(await p.locator('#hand button').evaluateAll(cards=>cards.map(c=>c.dataset.card)),JSON.parse(before).state.hands[0])
 assert.equal(await p.locator('#together').count(),0)
}
async function checkCache(p,url){
 const entries=await p.evaluate(async()=>{
  const entries=[]
  for(const name of await caches.keys()){
   const cache=await caches.open(name)
   for(const request of await cache.keys()){
    const bytes=await (await cache.match(request)).arrayBuffer()
    entries.push([request.url,Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)))])
   }
  }
  return entries
 })
 const files=['index.html','manifest.webmanifest',...[16,32,48,180,192,512].map(n=>'icons/icon-'+n+'.png')]
 assert.deepEqual(entries.map(([uri])=>uri).sort(),files.map(f=>url+f).sort())
 for(const [uri,hash] of entries)
  assert.deepEqual(hash,[...createHash('sha256').update(readFileSync(uri.slice(url.length))).digest()])
}
async function test(){
 const key=require('node:crypto').randomUUID()
 const rooms=openRooms({key,game:{...game,applyCommand}})
 const server=await listen(rooms,0)
 const url='http://127.0.0.1:'+server.address().port+'/'
 const b=await chromium.launch({channel:'msedge',headless:true})
 const errors=[]
 try{
 for(const n of [3,4]){
  const pages=await Promise.all([[1200,540],[390,844],[768,1024]].map(async ([width,height])=>{
   const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'})
   p.setDefaultTimeout(4500)
   p.on('pageerror',e=>{console.log(e.name,e.message.slice(0,75));errors.push(e.message)})
   await p.goto(url)
   return p
  }))
  const [h,g,o]=pages
  await g.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await g.evaluate(state=>localStorage.setItem('dummy.v2.solo.v1',JSON.stringify({state,locale:'en',version:1,aliases:['Dao','','','']})),R.deal(R.deck))
  await g.reload({waitUntil:'domcontentloaded'})
  await g.waitForFunction(()=>human())
  const before=await soloRecord(g)
  assert.equal(JSON.parse(before).aliases[0],'Dao')
  await h.click('#together')
  await h.fill('#adminKey',key)
  await h.click('#authorize')
  await h.fill('#hostName','Bee')
  await h.check('#count [value="'+n+'"]')
  await h.click('#create')
  await h.waitForSelector('#rates [name=publicSpeto]',{state:'attached'})
  const choice='#room [name=foolAll]'
  assert.equal(await h.locator(choice+'[type=radio]').count(),2)
  await h.click('#room details:has(#rates) summary')
  assert(await h.isChecked('#room #randomSeats'))
  const roomWin=h.locator('#room [name=win] + .rateNumber')
  await roomWin.click()
  await h.locator('#rateEditor .exactRate').fill('375')
  await h.click('#rateSave')
  assert.equal(await roomWin.innerText(),'375')
  await roomWin.click()
  await h.locator('#rateEditor .exactRate').fill('100')
  await h.click('#rateSave')
  assert.equal(await h.locator('#rates [data-common]').count(),1)
  const scope='#room [name=darkBonuses]'
  assert.equal(await h.locator(scope+'[type=radio]').count(),2)
  await h.check(scope+'[value=all]')
  await h.check(choice+'[value=all]')
  await h.click('#saveRules')
  await h.waitForFunction(()=>Room.current.prices.foolAll===true)
  assert.equal(await h.evaluate(()=>Room.current.prices.darkBonuses),true)
  if(n===4){
   await h.click('#edit3')
   await h.check('#kind [value=robot]')
   await h.click('#saveSeat')
  }
  await h.click('#edit1')
  await h.check('#kind [value=reserved]')
  await h.fill('#reserved','Som')
  await h.click('#saveSeat')
  await h.click('#invite1')
  await h.waitForSelector('#qr svg')
  await g.goto(await h.inputValue('#inviteLink'))
  await g.click('#join')
  await g.waitForSelector(choice,{state:'attached'})
  assert.equal(await g.inputValue(choice+':checked'),'all')
  assert(await g.locator(choice).evaluateAll(options=>options.length===2&&options.every(x=>x.matches(':disabled'))))
  assert.equal(await g.locator('#room .rateNumber').count(),0)
  assert(await g.isChecked('#room #randomSeats')&&await g.isDisabled('#room #randomSeats'))
  await g.click('#ready')
  await h.waitForFunction(()=>Room.current.seats[1].ready)
  await h.click('#roomBack')
  await h.click('#invite2')
  await o.click('#together')
  await o.click('#roomTabjoin')
  for(const id of ['code','pin'])await o.fill('#'+id,await h.inputValue('#'+id))
  await o.click('#preview')
  await o.fill('#guestName','Mint')
  if(n===4){
   await h.click('#roomBack')
   await h.click('#edit2')
   await h.check('#kind [value=robot]')
  }
  await o.click('#join')
  await g.waitForSelector('#ready[aria-pressed=false]')
  if(n===4){
   await h.waitForFunction(()=>Room.current.seats[2].name==='Mint')
   await h.click('#saveSeat')
   await h.waitForFunction(()=>el('roomError').textContent||!el('saveSeat'))
   assert.equal(await h.inputValue('#reserved'),'Mint')
   assert.match(await h.textContent('#room'),/Saving removes this player/)
   assert.equal(await h.evaluate(()=>Room.current.seats[2].kind),'human')
  }
  await h.click('#roomBack')
  await readyAll(pages)
  await h.click('#dealRoom')
  await Promise.all(pages.map(p=>p.locator('#roomOpening [data-command=draw]').first().click()))
  await h.click('#roomDealCards')
  for(const p of pages){
   await p.waitForSelector('#hand button')
   assert.equal(await p.locator('#hand button').count(),n===3?9:7)
   assert.equal(await p.locator('.station').count(),n-1)
   assert.equal(await p.textContent('.back strong'),n===3?'24':'23')
   assert.equal(await p.evaluate(()=>{
    announceBills([],[{kind:'publicSpeto',from:state.hands.slice(1).map((_,i)=>i+1),to:[0],amount:50}],name)
    const text=el('bill').querySelector('strong').textContent
    clearBills();return text.endsWith('+'+50*(state.hands.length-1)+' points from everyone')
   }),true)
   assert.equal(await p.locator('#private').isVisible(),await p.evaluate(()=>phone.matches))
   await p.locator('#seat0').click()
   await p.click('.closeSets')
  }
  // Temporarily extend only the local projection and rotate with the full pile.
  await g.setViewportSize({width:390,height:844})
  await g.evaluate(()=>{
   state.discard.push(...R.deck.filter(c=>c!==state.head&&!state.hands[0].includes(c)).slice(0,23))
   render()
  })
  assert.deepEqual(await g.locator('#cards .card:visible').evaluateAll(cs=>cs.map(c=>c.dataset.card)),await g.evaluate(()=>state.discard))
  assert(await g.isVisible('#cards .headCard'))
  await g.setViewportSize({width:844,height:390})
  await g.waitForFunction(()=>!phone.matches&&el('cards').scrollWidth>el('cards').clientWidth)
  await g.evaluate(()=>{el('cards').scrollLeft=el('cards').scrollWidth})
  await g.waitForFunction(()=>document.querySelector('#cards .headCard').getBoundingClientRect().right<=el('cards').getBoundingClientRect().left)
  await g.waitForSelector('#expandPile .headReminder')
  await g.setViewportSize({width:667,height:375})
  await g.waitForSelector('#expandPile .headReminder')
  await g.evaluate(()=>{el('cards').scrollLeft=0})
  await g.waitForFunction(()=>!el('expandPile').querySelector('.headReminder'))
  await g.evaluate(()=>{el('cards').scrollLeft=el('cards').scrollWidth})
  await g.waitForSelector('#expandPile .headReminder')
  assert(await g.evaluate(()=>{
   const before=state
   try{
    before.discard.splice(1)
    state=R.apply(before,moves().find(x=>x.type==='take'))
    render()
    return !!el('mine').querySelector('.headCard')&&!el('expandPile').querySelector('.headReminder')
   }finally{state=before;render()}
  }),'the original Head moves from the room pile to the set')

  for(const [width,height] of [[844,390],[768,1024],[1024,768],[1024,1366],[1366,1024],[390,844]]){
   await g.setViewportSize({width,height})
   await g.waitForFunction(()=>{
    const a=el('action')
    const canDraw=human()&&moves().some(m=>m.type==='draw')&&!a.disabled&&a.textContent===t('Draw','จั่ว')
    return (!a.offsetWidth||canDraw)&&el('expandPile').offsetWidth>=44
   }).catch(async error=>{
    const sizes=await g.evaluate(()=>[el('action').offsetWidth,el('expandPile').offsetWidth])
    throw Error('Room controls at '+width+'x'+height+': action width '+sizes[0]+', inspect width '+sizes[1],{cause:error})
   })
   assert.equal(await g.evaluate(()=>{
    const a=el('expandPile').getBoundingClientRect(),b=el('menu').getBoundingClientRect()
    return a.left<b.right&&a.top<b.bottom&&a.right>b.left&&a.bottom>b.top
   }),false)
  }
  assert(await g.evaluate(()=>el('menu').querySelector('svg')?.getBoundingClientRect().width>0&&el('menu').getAttribute('aria-label')))
  await g.click('#menu')
  await g.click('#roomLang')
  await g.click('#resumeTable')
  assert.equal(await g.getAttribute('#hint','aria-label'),'แนะนำ')
  await g.click('#menu')
  await g.click('#roomLang')
  await g.click('#resumeTable')
  await g.evaluate(()=>{for(let i=1;i<=5;i++)el('hand').children[i].click()})
  await g.click('#groupHand')
  const grouped=await g.evaluate(()=>fans)
  assert.equal(grouped[0].length,5)
  const visibleOrder=()=>g.locator('#hand button').evaluateAll(bs=>bs.map(b=>b.dataset.card))
  const first=await visibleOrder()
  const longFan=g.locator('#hand [data-card="'+grouped[0][0]+'"]')
  await longFan.press('Alt+ArrowLeft')
  const layout=[first[1],first[0],...first.slice(2)]
  assert.deepEqual(await visibleOrder(),layout)
  const guestSize=()=>g.locator('#hand button').first().evaluate(c=>[c.offsetWidth,c.offsetHeight])
  const beforeSplit=await guestSize()
  await g.locator('#hand button').last().press('Alt+ArrowDown')
  assert.deepEqual(await guestSize(),beforeSplit)
  await g.locator('#cut').press('ArrowLeft')
  assert.equal(await g.getAttribute('#cut','aria-valuenow'),'60')
  await g.reload({waitUntil:'domcontentloaded'})
  await g.waitForSelector('#splitAll')
  assert.equal(await g.getAttribute('#cut','aria-valuenow'),'60')
  assert.equal(await h.getAttribute('#cut','aria-valuenow'),'65')
  assert.deepEqual(await visibleOrder(),layout)
  assert.deepEqual(await g.evaluate(()=>fans),[layout.slice(0,2),grouped[0].slice(1)])
  assert.equal(await g.locator('#hand [data-row="1"]').getAttribute('data-card'),layout.at(-1))
  assert.equal(await h.evaluate(()=>'positions' in Room.current.game),false)
  assert.equal(await h.evaluate(()=>'docks' in Room.current.game),false)
  assert.deepEqual(await h.evaluate(()=>[fans,'fans' in Room.current.game]),[[],false])
  await g.locator('#hand button').last().press('Alt+ArrowUp')
  await longFan.press('Alt+ArrowRight')
  await g.click('#splitAll')
  await g.locator('#hand button').first().click({position:{x:11,y:25}})
  await g.click('#sideButton')
  const privateCard=await g.getAttribute('#shelf button','data-card')
  await g.click('#cards [data-card]')
  if(n===3){
   await h.click('#menu')
   await o.goto('about:blank')
   await h.waitForFunction(()=>Room.current.game.away[2],null,{timeout:9000})
   assert.equal(await h.textContent('#presence2'),'Off-screen')
   await o.goto(url+'#together')
   await h.waitForFunction(()=>!Room.current.game.away[2])
   assert.equal(await h.textContent('#presence2'),'On screen')
   await h.click('#resumeTable')
  }
  await g.click('#cancel')
  assert.equal(await h.locator('#cards .card').count(),1)
  await g.click('.back')
  await g.waitForSelector('#win16')
  await g.locator('#hand button').first().dragTo(g.locator('#cards'),{sourcePosition:{x:11,y:25}})
  assert.equal(await g.locator('#confirm.discardOnly[open]').count(),1)
  await g.click('#discardReviewPile')
  assert.equal(await g.locator('#zoom .largeCards .card').count(),1)
  await g.click('#zoom .closeSets')
  await g.click('#cancel')
  assert.equal(await h.locator('#cards .card').count(),1)
  await g.reload({waitUntil:'domcontentloaded'})
  await g.waitForSelector('#shelf button')
  assert.equal(await g.getAttribute('#shelf button','data-card'),privateCard)
  const pending=await g.evaluate(()=>({cards:state.hands[0],discard:state.discard}))
  await g.locator('#hand button').first().dragTo(g.locator('#cards'),{sourcePosition:{x:11,y:25}})
  await g.waitForSelector('#confirm.discardOnly[open]')
  await g.context().setOffline(true)
  await g.waitForFunction(()=>!human()&&el('status').textContent.includes('Reconnecting'))
  assert.equal(await g.isVisible('#confirm'),false)
  assert.equal(await g.locator('footer').evaluate(f=>f.inert),false)
  await g.context().setOffline(false)
  await g.waitForFunction(()=>human())
  assert.deepEqual(await g.evaluate(()=>({cards:state.hands[0],discard:state.discard})),pending)
  assert.equal(await g.isVisible('#room'),false)
  const run=(n===3?'8♠ 9♠ 10♠':'6♠ 7♠ 8♠').split(' ')
  await g.evaluate(cards=>{
   for(const c of cards)el('hand').querySelector('[data-card="'+c+'"]').click()
  },run)
  await g.click('#groupHand')
  await g.locator('#hand [data-card="'+run[1]+'"]').scrollIntoViewIfNeeded()
  const r=await g.locator('#hand [data-card="'+run[1]+'"]').boundingBox()
  await g.mouse.click(r.x+12,r.y+19)
  assert(await g.isVisible('#win16')&&await g.isVisible('#groupHand'),'WIN stays reachable with a group selected')
  assert(await g.evaluate(()=>['groupHand','action','win16'].every(id=>{
   const b=el(id),r=b.getBoundingClientRect()
   return parseFloat(getComputedStyle(b).fontSize)>=13&&r.height>=44&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  })),'large group, discard and WIN actions remain accessible')
  assert(await g.evaluate(()=>['publicArea','private'].every(id=>{
   const b=el(id),r=b.getBoundingClientRect()
   return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  })),'public and private controls remain reachable beside discard')
  await g.mouse.move(r.x+12,r.y+19);await g.mouse.down()
  const publicArea=await g.locator('#publicArea').boundingBox()
  await g.mouse.move(publicArea.x+10,publicArea.y+publicArea.height/2,{steps:8});await g.mouse.up()
  // A first set after drawing stays private until the entire finish is accepted.
  assert.equal(await g.isVisible('#confirm'),false)
  assert.deepEqual(await g.evaluate(()=>state.hands[0].slice().sort()),pending.cards.slice().sort())
  assert.deepEqual(await g.evaluate(()=>aside),[privateCard])
  assert.equal(await h.evaluate(()=>state.groups.length),0)
  await g.click('#win16')
  await g.waitForSelector('#confirm[open]:not(.discardOnly)')
  assert.equal(await h.evaluate(()=>state.groups.length),0)
  await g.click('#ok')
  for(const p of pages){
   await p.waitForSelector('.settlement')
   assert.equal(await p.locator('#bill').count(),0)
   for(const group of [choice,scope]){
    assert.equal(await p.inputValue(group+':checked'),'all')
    assert(await p.locator(group).evaluateAll(options=>options.length===2&&options.every(x=>x.matches(':disabled'))))
   }
   assert.equal(await p.locator('.settlement').count(),1)
   const summary=await p.innerText('.settlement')
   assert.doesNotMatch(summary,/pts ·/)
   const net=await p.locator('.settlement .netTrack b').allTextContents()
   assert(net.some(x=>x.includes('-'))&&net.some(x=>x.includes('+')))
   assert.match(summary,/Score breakdown/)
   await p.locator('.settlement .netCol').first().click()
   for(const row of await p.locator('.settlement .payment').all())await row.locator('summary').click()
   assert.match(await p.innerText('.settlement'),/Bee -\d+ · Som \+/)
  }
  assert.equal(await g.locator('#room #seeTable').count(),1)
  await g.click('#seeTable')
  assert(await g.isVisible('#seeResult'))
  if(n===3){
   await g.context().setOffline(true)
   await g.waitForFunction(()=>el('status').textContent.includes('Reconnecting'))
   await g.context().setOffline(false)
   await g.waitForFunction(()=>Room.canPlay())
   assert.doesNotMatch(await g.textContent('#status'),/Reconnecting/)
   assert(await g.isVisible('#seeResult'))
  }
  assert(await h.isVisible('.settlement'))
  assert(!await g.evaluate(()=>Room.current.seats[1].ready))
  await g.click('#expandPile')
  assert.equal(await g.locator('#zoom .largeCards .card').count(),1)
  await h.click('#ready')
  await g.waitForFunction(()=>Room.current.seats[0].ready)
  assert(await g.isVisible('#zoom'))
  await g.click('#zoom .closeSets')
  await g.click('#seeResult')
  assert(await g.isVisible('.settlement'))
  await g.click('#seeTable')
  assert(await g.isHidden('#score'))
  await g.click('#seeResult')
  assert(await g.isVisible('.settlement'))
  assert.equal(await g.locator('#seeResult').count(),0)
  await h.click('#ready')
  await g.waitForFunction(()=>!Room.current.seats[0].ready)
  // Render the minimal room projection alongside a historical pickup assist.
  if(n===3)for(const locale of ['en','th']){
   const {rows,roster}=await g.evaluate(lang=>{
    const transfers=Room.current.game.receipts.at(-1).transfers
    const old=data.locale
    const award={kind:'publicSpeto',from:0,to:1,amount:100,factor:2,waived:false}
    transfers.push({...award,source:'add',cover:'3♣',card:'2♣'},award,{...award,card:'Q♠',cover:null},
     {kind:'fool',from:0,to:2,amount:100,factor:1,waived:false})
    try{
     data.locale=lang;Lobby.home()
     document.querySelector('.settlement .netCol').click()
     document.querySelectorAll('.settlement .payment').forEach(row=>row.open=true)
     return {
      rows:[...document.querySelectorAll('.settlement .payment')].slice(-4).map(x=>x.innerText),
      roster:Room.current.seats.map((_,i)=>el('presence'+i).parentElement.innerText)
     }
    }finally{
     transfers.splice(-4);data.locale=old;Lobby.home()
    }
   },locale)
   for(const label of roster)assert.match(label,locale==='en'?/Card points [+-]?\d+/:/คะแนนไพ่ [+-]?\d+/)
   assert.match(rows[0],locale==='en'?/Bee enabled Som to link 2♣ · -100 points\s*Bee -100 · Som \+100/:/Bee ถูกฝากสเปโต สองใหญ่ 2♣ · -100 คะแนน\s*Bee -100 · Som \+100/)
   assert.match(rows[0],locale==='en'?/\+50 points × 2 = \+100 points/:/\+50 คะแนน × 2 = \+100 คะแนน/)
   assert.match(rows[1],locale==='en'?/Bee · Speto assist/:/Bee ตีปี้สเปโต/)
   assert.match(rows[2],locale==='en'?/Som · Public Speto Q♠/:/Som เกิด แหม่มใหญ่ Q♠/)
   assert.match(rows[3],locale==='en'?/Winning discard · -100 points\s*Bee -100 · Mint \+100/:/ตีโง่ · -100 คะแนน\s*Bee -100 · Mint \+100/)
  }
  const positions=p=>p.evaluate(()=>[...document.querySelectorAll('.station')].map(node=>[
   node.querySelector('.seat b').textContent,node.querySelector('.seat img').src]))
  const beforeSeats=await Promise.all(pages.map(positions))
  const beforeTotals=await g.evaluate(()=>state.totals)
  await readyAll(pages)
  await g.click('#seeTable')
  if(n===3)await o.goto('about:blank')
  await h.click('#dealRoom')
  await g.waitForFunction(()=>state.round===2)
  for(const [i,p] of pages.entries()){
   if(i===2&&n===3)continue
   await p.waitForFunction(()=>state.round===2)
   assert.deepEqual(await positions(p),[...beforeSeats[i]].reverse(),'portrait and name move together')
   assert.equal(await p.evaluate(()=>name(0)),['Bee','Som','Mint'][i])
  }
  assert.deepEqual(await g.evaluate(()=>state.totals),beforeTotals)
  assert(!await g.isVisible('#seeResult'))
  if(n===3){
   await h.waitForSelector('#robot')
   const deadline=await h.evaluate(()=>Room.current.game.deadline)
   await o.goto(url)
   await o.waitForSelector('#together')
   const after=await h.evaluate(async()=> (await (await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:'poll'})})).json()).room.game.deadline)
   assert.ok(deadline)
   assert.equal(after,deadline,'Solo must not refresh an absent seat')
   await h.click('#robot')
   await h.waitForFunction(()=>Room.current.game.covered[2])
   await o.click('#together')
   await o.waitForFunction(()=>Room.current?.game?.round===2)
   assert.deepEqual(await positions(o),beforeSeats[2].reverse())
   for(const p of [g,h]){
    if(await p.isVisible('#resumeTable'))await p.click('#resumeTable')
    await p.click('.back',{timeout:12000})
    await p.waitForFunction(()=>state.phase==='play')
    const discard=p.locator('#hand button').first()
    const card=await discard.getAttribute('data-card')
    await discard.dragTo(p.locator('#cards'),{sourcePosition:{x:10,y:25}})
    assert.equal(await p.locator('#confirm.discardOnly .card').getAttribute('aria-label'),card)
    await p.click('#ok')
    await p.waitForFunction(c=>state.discard.at(-1)===c,card)
   }
   await o.waitForFunction(()=>human()&&state.phase==='pick'&&!Room.current.game.covered[2])
  }
  if(n===4){
   await o.waitForSelector('#confirm.askPair')
   assert.equal(await h.locator('#shownPair,#confirm.askPair[open]').count(),0)
   for(const p of pages){
    await p.waitForFunction(()=>state.phase==='pair')
    assert.equal(await p.locator('#cards .card').count(),0)
    assert.equal(await p.evaluate(()=>Room.current.game.head),undefined)
    assert(await p.evaluate(()=>el('hand').children.length===7))
   }
   await o.click('#ok')
   for(const [i,p] of pages.entries()){
    await p.waitForSelector('#ackPair')
    assert.equal(await p.locator('#confirm .card').count(),2)
    assert.equal(await p.evaluate(()=>state.revealed.seat),2-i)
    assert.match(await p.innerText('#confirm'),/Mint/)
    assert.equal(await p.locator('#cards .card').count(),0)
   }
   for(const p of pages){
    await p.click('#ackPair')
    await p.waitForFunction(()=>!Room.current.game.pendingAck)
    if(p!==pages.at(-1))assert.equal(await p.locator('#cards .card').count(),0)
   }
   for(const p of pages){
    await p.waitForSelector('#cards .headCard')
    assert.equal(await p.locator('#shownPair,#ackPair').count(),0)
   }
  }
  await checkSolo(g,before)
  await checkCache(g,url)
  await checkCache(h,url)
  for(const p of pages)await p.close()
 }
 assert.deepEqual(errors,[])
 console.log('Three and four seats, badge and manual joins, readiness, review, resume, WIN and next hand passed')
 }finally{await b.close();server.close();rooms.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
