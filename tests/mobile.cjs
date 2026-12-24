const assert=require('node:assert/strict')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))
async function test(){
 const b=await chromium.launch({channel:process.env.BROWSER||'msedge',headless:true})
 try{
 const p=await b.newPage({offline:true,hasTouch:true,reducedMotion:'reduce',viewport:{width:390,height:844}})
 p.setDefaultTimeout(3000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
 const tap=q=>p.locator(q).first().tap()
 async function sample(locale='en'){
  await p.evaluate(locale=>{
   el('opening').close();main.style.visibility='';clearTimeout(timer);clear();data.locale=locale
   state=R.deal(R.deck)
   const s=state
   s.groups=['J♣ J♦ J♥','5♥ 6♥ 7♥','10♣ 10♦ 10♥','K♣ K♦ K♠','4♣ 5♣ 6♣','Q♥ K♥ A♥'].map((x,i)=>({cards:x.split(' '),owners:Array(3).fill(i%4),opener:i%4}))
   s.discard='2♥ 8♣ A♠ 4♦ Q♣ 2♠ 8♦ 7♠ 3♦'.split(' ')
   s.hands[0]='4♠ 5♠ 6♠ 8♥ 9♠ 9♦ 9♣'.split(' ')
   const rest=R.deck.filter(c=>![...s.discard,...s.hands[0],...s.groups.flatMap(g=>g.cards),'3♠'].includes(c))
   for(let i=1;i<4;i++)s.hands[i]=rest.splice(0,3)
   s.stock=rest.concat('3♠');aside=s.hands[0].slice(-3);bundles=[aside.slice()];link={}
   persist();render()
  },locale)
 }
 await sample()
 await p.evaluate(()=>{
  state.groups.push({cards:['A♦','A♣','A♥']})
  for(const g of state.groups){g.owners=[0,0,0];g.opener=0}
  render()
 })
 const railWidth=()=>p.evaluate(()=>el('mine').querySelector('.card').offsetWidth)
 assert.equal(await railWidth(),46)
 await p.evaluate(()=>divideSets(40))
 assert.equal(await railWidth(),46)
 await p.locator('#mine').press('ArrowRight')
 assert(await p.evaluate(()=>el('mine').scrollLeft>0))
 const railRect=await p.locator('#mine').boundingBox()
 await p.mouse.move(railRect.x+100,railRect.y+22);await p.mouse.down()
 await p.mouse.move(railRect.x+12,railRect.y+22,{steps:6});await p.mouse.up()
 assert(await p.evaluate(()=>el('mine').scrollLeft>150))
 const touch=await p.context().newCDPSession(p)
 const beforeSwipe=await p.evaluate(()=>{el('mine').scrollLeft=0;return JSON.stringify([state,selected])})
 for(let i=0;i<=10;i++){
  await touch.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':i===10?'touchEnd':'touchMove',
   touchPoints:i===10?[]:[{x:railRect.x+railRect.width-15-i*10,y:railRect.y+24}]})
  await p.waitForTimeout(30)
 }
 assert(await p.evaluate(()=>el('mine').scrollLeft>40&&!document.querySelector('dialog[open]')))
 assert.equal(await p.evaluate(()=>JSON.stringify([state,selected])),beforeSwipe)
 // Simulate a suspended browser missing the resize back to its normal height.
 await p.setViewportSize({width:390,height:600})
 await p.waitForFunction(()=>el('hand').firstElementChild.offsetWidth===71)
 const priorHand=await p.evaluate(()=>{
  removeEventListener('resize',fit);removeEventListener('resize',sizeHand)
  return JSON.stringify([state,fans,aside])
 })
 await p.setViewportSize({width:390,height:844})
 await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
 await p.evaluate(()=>{
  addEventListener('resize',fit);addEventListener('resize',sizeHand)
  window.dispatchEvent(new Event('pageshow'))
 })
 await p.waitForFunction(()=>el('hand').firstElementChild.offsetWidth===96&&el('cards').firstElementChild.offsetWidth===105)
 assert.equal(await p.evaluate(()=>JSON.stringify([state,fans,aside])),priorHand)
 for(const [width,height,expected] of [[390,699,62],[390,700,62],[390,701,88],[375,812,101],[390,844,105],[430,830,104],[430,932,116],[640,800,105],[700,900,125],[744,960,137],[744,1133,164],[1133,666,104],[1133,744,116]]){
  await p.setViewportSize({width,height})
  await sample()
  const sizes=await p.evaluate(()=>{
   const result=[]
   for(const n of [3,8,14,15,21,22,25]){
    state.discard=R.deck.slice(0,n)
    if(n===15){state.groups=[];aside=[];bundles=[]}
    render()
    const box=id=>el(id).getBoundingClientRect()
    const bottom=Math.max(...Array.from(el('cards').children,c=>c.getBoundingClientRect().bottom))
    announce()
    if(box('announce').top<bottom)throw Error(innerWidth+' turn cue covers pile at '+n)
    if(bottom>box('openTitle').top-46)throw Error(innerWidth+' pile hits controls at '+n)
    result.push([el('cards').firstElementChild.offsetWidth,box('hand').top,box('zones').height])
   }
   return result
  })
  assert.equal(sizes[0][0],expected,'pile width '+width)
  for(const dims of sizes)assert.deepEqual(dims,sizes[0],'stable slots and pile '+width)
 }
 for(const [width,height] of [[744,1133],[768,1024],[1133,744],[1024,768]]){
  await p.setViewportSize({width,height})
  await sample()
  await p.evaluate(()=>{state.discard=R.deck.slice(0,20);render()})
  assert(await p.evaluate(()=>phone.matches&&el('cards').querySelector('.card').offsetWidth>=95),'mini '+width)
  await tap('#expandPile')
  assert.equal(await p.locator('.largeCards .card').count(),20)
  await p.keyboard.press('Escape')
 }
 await p.setViewportSize({width:390,height:844})
 await p.reload()
 await sample()
 assert(await p.evaluate(()=>getComputedStyle(el('menu')).backgroundImage.includes('data:image/png')),'embedded logo menu')
 assert.equal(await p.locator('header h1:visible,#menu svg:visible').count(),0)
 await tap('#menu');await tap('#close')
 await p.press('#menu','Enter');await tap('#close')
 const split=p.locator('#zones [role=separator]')
 assert.equal(await split.count(),1,'set boundary')
 const value=()=>split.getAttribute('aria-valuenow')
 assert.equal(await value(),'65')
 const steady=()=>p.evaluate(()=>[JSON.stringify(state),aside,selected,...[...el('hand').children].map(b=>b.getBoundingClientRect().toJSON())])
 const start=await steady()
 async function divide(percent,cancel=false){
  const r=await split.boundingBox(),z=await p.locator('#zones').boundingBox()
  await p.mouse.move(r.x+r.width/2,r.y+r.height/2)
  await p.mouse.down()
  await p.mouse.move(z.x+z.width*percent/100,r.y+r.height/2,{steps:4})
  assert.equal(await value(),String(percent))
  if(cancel)await split.dispatchEvent('pointercancel',{pointerId:1})
  await p.mouse.up()
  assert.deepEqual(await steady(),start)
  assert(await p.evaluate(()=>['publicArea','private'].every(id=>{
   const box=el(id).getBoundingClientRect()
   if(!el(id).hidden){
    const rail=el(id==='publicArea'?'mine':'shelf'),r=rail.getBoundingClientRect()
    return getComputedStyle(rail).overflowX==='auto'&&r.left>=box.left-1&&r.right<=box.right+1
   }
   return [...el(id).querySelectorAll('.card')].every(c=>{
    const b=c.getBoundingClientRect()
    return b.left>=box.left-1&&b.right<=box.right+1
   })
  })),'cards fit both panels')
 }
 await divide(40);await divide(0);assert(await p.isHidden('#publicArea'))
 await tap('#openTitle');await tap('#zoom .closeSets')
 await divide(60);await divide(100);assert(await p.isHidden('#private'))
 await tap('#privateTitle');await tap('#zoom .closeSets')
 await divide(80)
 assert(await p.evaluate(()=>{
  const cards=Array.from(el('shelf').children,c=>c.getBoundingClientRect())
  return cards[1].left-cards[0].left>=cards[0].width*.30
 }),'narrow private cards retain visible corners')
 await divide(55);await divide(75,true);assert.equal(await value(),'55')
 for(const [key,v] of [['Home',0],['End',100]]){await split.press(key);assert.equal(await value(),String(v))}
 await divide(55);await split.press('ArrowLeft');assert.equal(await value(),'50')
 await split.press('ArrowRight');assert.equal(await value(),'55')
 await p.setViewportSize({width:844,height:390});await p.waitForFunction(()=>el('zones').clientWidth>400)
 assert.equal(await value(),'55')
 await p.setViewportSize({width:390,height:844})
 await p.reload();await sample();assert.equal(await value(),'55')
 await split.press('ArrowRight');await split.press('ArrowRight');assert.equal(await value(),'65')
 assert(await p.isHidden('#score'),'points only at stock exhaustion')
 assert(await p.evaluate(()=>{
  const stock=document.querySelector('.back').getBoundingClientRect()
  return stock.x<20&&stock.width>=44&&stock.y<20&&stock.bottom+4<el('seat2').getBoundingClientRect().top
 }),'stock clears player name')
 await p.evaluate(()=>{state.groups.forEach(g=>{g.owners.fill(1);g.opener=1});render()})
 await p.waitForSelector('.east .moreSets')
 const pages=await p.locator('.east .rack').evaluate(r=>Math.ceil(r.scrollHeight/r.clientHeight))
 for(let i=1;i<pages&&await p.isVisible('.east .moreSets');i++)await tap('.east .moreSets')
 await p.waitForSelector('.east .moreSets',{state:'hidden'})
 await tap('#seat0');assert.equal(await p.locator('#zoom .fullSet').count(),6);await tap('#zoom .closeSets')
 for(let n=1;n<=25;n++){
  const miss=await p.evaluate(n=>{
   state.discard=R.deck.slice(0,n);render()
   return [...el('cards').children].filter((b,i)=>{
    const r=b.getBoundingClientRect(),a=parseFloat(b.style.rotate)*Math.PI/180
    return b.offsetWidth<44||!b.contains(document.elementFromPoint(r.x+10+Math.max(0,1.2*b.offsetWidth*Math.sin(a)),r.y+15+Math.max(0,-.84*b.offsetWidth*Math.sin(a))))||
     (i>=7&&b.offsetTop<=el('cards').firstChild.offsetTop)
   }).map(b=>b.dataset.card)
  },n)
  assert.deepEqual(miss,[],n+' discards')
 }
 for(const [width,height] of [[320,568],[375,667],[390,844],[430,932]]){
  await p.setViewportSize({width,height})
  for(const locale of ['en','th']){
   await sample(locale)
   for(let count=1;count<=25;count++){
    const bounds=await p.evaluate(count=>{
     const discard=state.discard
     if(count!==discard.length){state.discard=R.deck.slice(0,count);render()}
     const pile=()=>JSON.stringify([...el('cards').children].map(c=>c.getBoundingClientRect()))
     const before=pile(),deck=document.querySelector('.back').getBoundingClientRect()
     botLine={i:1,msg:'Bank discards',cards:['7']};showTurn()
     const stable=before===pile()&&deck.bottom+4<el('seat2').getBoundingClientRect().top
     const r=el('turn').getBoundingClientRect()
     const last=Math.max(...[...el('cards').children].map(c=>c.getBoundingClientRect().bottom))
     const controls=el('openTitle').getBoundingClientRect().top
     announceBills([],[{kind:'publicSpeto',from:[0,2,3],to:[1],amount:50}],name)
     const notice=el('bill').getBoundingClientRect()
     const clearNotice=notice.top>=last&&notice.bottom<=controls&&before===pile()&&
      getComputedStyle(el('turn')).visibility==='hidden'
     clearBills()
     const hand=el('hand').getBoundingClientRect().bottom
     botLine=null;state.discard=discard;render()
     return {last,top:r.top,bottom:r.bottom,controls,hand,stable,clearNotice,noticeTop:notice.top}
    },count)
    assert(bounds.stable&&bounds.clearNotice&&bounds.last<=bounds.top&&bounds.bottom<=bounds.controls&&bounds.hand<=height+1,
     width+' last play clears '+count+' cards '+JSON.stringify(bounds))
   }
   await p.evaluate(()=>{state.hands[1].push(...state.hands[3].splice(1));render()})
   assert.deepEqual(await p.locator('#seats .seat b').evaluateAll(bs=>bs.map(b=>b.dataset.left)),['5','3','1'])
   assert(await p.evaluate(()=>{
    const b=el('seat2').querySelector('b')
    return getComputedStyle(b,'::after').color==='rgb(255, 202, 87)'&&
     [...document.querySelectorAll('.seat b')].every(pill=>pill.clientWidth>=pill.scrollWidth-1)
   }),'visible count with amber last card')
   await tap('#seat2');assert.match(await p.innerText('#zoom h2'),/1/);await tap('#zoom .closeSets')
   await p.evaluate(()=>{state.hands[3].push(state.hands[1].pop());render()})
   assert.equal(await p.getAttribute('#seat2 b','data-left'),'2')
   assert(await p.isVisible('#expandPile'),'Missing enlarged pile')
   assert(await p.evaluate(()=>[...document.querySelectorAll('.seat,#shelf .card')].every(e=>e.offsetWidth>=44&&e.offsetHeight>=44)),width+' seat and private targets')
   assert(await p.evaluate(()=>{
    const box=id=>el(id).getBoundingClientRect()
    return box('seat2').bottom<=box('cards').top&&box('seat0').bottom<=box('cards').top&&
     box('seat1').bottom<box('cards').top&&box('hand').bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth&&
     [...el('cards').children].every(c=>c.offsetWidth>=44)&&box('expandPile').height>=44
   }),width+' '+locale)
   assert.deepEqual(await p.locator('#rack3 .indexMark').evaluateAll(a=>a.map(x=>getComputedStyle(x).color)),['rgb(0, 0, 0)','rgb(191, 12, 26)','rgb(0, 0, 0)'])
   await tap('#seat0');assert.equal(await p.locator('#zoom .fullSet').count(),2);await tap('#zoom .closeSets')
   await tap('#openTitle');assert.equal(await p.locator('#zoom .fullSet').count(),6);await tap('#zoom .closeSets')
   await tap('#expandPile');assert.equal(await p.locator('#zoom .card').count(),9)
   await tap('#zoom [data-card="2♥"]');assert(await p.isVisible('#zoom .invalidPick'))
   await tap('#zoom [data-card="7♠"]')
   assert.equal(await p.locator('#confirm .pickup .card').count(),2)
   await tap('#cancel');assert.equal(await p.evaluate(()=>state.discard.length),9)
   const handSize=()=>p.locator('#hand button').first().evaluate(c=>[c.offsetWidth,c.offsetHeight])
   const beforeDraw=await handSize()
   await tap('.back')
   assert.deepEqual(await handSize(),beforeDraw)
   assert(await p.evaluate(()=>{
    const controls=[el('openTitle'),el('organize'),el('win16')].map(e=>e.getBoundingClientRect())
    return controls.every(r=>r.width>=44&&r.height>=44&&Math.abs(r.top-controls[0].top)<=1)&&
     controls[0].bottom<=el('publicArea').getBoundingClientRect().top+1&&el('organize').querySelector('svg').clientWidth<=15&&
     parseFloat(getComputedStyle(el('win16')).fontSize)>=18
   }),'one compact row')
   assert(await p.evaluate(()=>el('hand').getBoundingClientRect().bottom<=innerHeight+1&&
    [...document.querySelectorAll('.seat b')].every(b=>b.scrollWidth<=b.clientWidth+1)),width+' post-draw fit')
   await p.evaluate(()=>{state.discard.push(...state.stock.splice(0,7));render()})
   assert(await p.evaluate(()=>el('hand').getBoundingClientRect().bottom<=innerHeight+1),width+' crowded post-draw fit')
  }
  await sample()
  await p.evaluate(()=>{state.stock.push(...state.hands[1].splice(1));render()})
  const faceWidth=await p.locator('#cards .card').first().evaluate(c=>c.offsetWidth)
  for(const n of [10,14,15,18,19]){
   await p.evaluate(n=>{state.discard.push(...state.stock.splice(0,n-state.discard.length));render()},n)
   assert.equal(await p.locator('#cards .card:visible').count(),n)
   assert(await p.evaluate(faceWidth=>{
    const items=[...el('cards').children]
    return items.every(c=>{
     const r=c.getBoundingClientRect()
     const a=parseFloat(c.style.rotate)*Math.PI/180
     return c.offsetWidth>=44&&c.offsetWidth<=faceWidth&&c.contains(document.elementFromPoint(r.x+9+Math.max(0,c.offsetWidth*1.2*Math.sin(a)),r.y+12+Math.max(0,-c.offsetWidth*.84*Math.sin(a))))
    })&&el('hand').getBoundingClientRect().bottom<=innerHeight+1
   },faceWidth),width+' dense pile corners and hand fit at '+n)
  }
  const seven=p.locator('#cards [data-card="7♠"]')
  const rank=await seven.evaluate(c=>{
   const r=c.getBoundingClientRect(),a=parseFloat(c.style.rotate)*Math.PI/180
   return [r.x+9,r.y+12-c.offsetWidth*.84*Math.sin(a)]
  })
  await p.touchscreen.tap(...rank)
  assert.equal(await p.locator('#confirm .pickup .card').count(),12)
  await tap('#cancel')
  await sample('th')
  await p.evaluate(()=>{
   state.phase='play'
   state.stock.push(...state.groups.pop().cards)
   for(const h of state.hands.slice(1))state.stock.push(...h.splice(1))
   state.discard.push(...state.stock.splice(0,15))
   render()
  })
  const hand=p.locator('#hand [data-card="4♠"]')
  const before=await p.evaluate(()=>JSON.stringify(state))
  const pile=await p.locator('#cards').boundingBox()
  await hand.dragTo(p.locator('#cards'),{sourcePosition:{x:10,y:24}})
  assert.equal(await p.locator('#confirm.discardOnly[open]').count(),1)
  assert.deepEqual(await p.locator('#cards').boundingBox(),pile)
  assert.equal(await p.locator('#confirm .card').getAttribute('aria-label'),'4♠')
  assert.equal(await p.locator('#cards .card:visible').count(),24)
  assert.deepEqual(await p.locator('#confirm button').allTextContents(),['ไม่ทิ้ง','ทิ้งไพ่'])
  assert.deepEqual(await p.evaluate(()=>['confirm','cancel','ok'].map(id=>getComputedStyle(el(id)).backgroundColor)),
   ['rgba(0, 0, 0, 0)','rgba(11, 51, 43, 0.96)','rgb(211, 241, 220)'])
  assert(await p.evaluate(()=>{
   const logo=getComputedStyle(document.querySelector('.felt'),'::after')
   const menu=el('menu').getBoundingClientRect(),stock=document.querySelector('.back'),count=stock.querySelector('strong')
   const center=b=>b.getBoundingClientRect().top+b.offsetHeight/2
   return logo.pointerEvents==='none'&&logo.opacity==='0.1'&&Math.abs(parseFloat(logo.width)-innerWidth*.82)<1&&
    logo.backgroundImage.includes('data:image/png')&&Math.abs(center(stock)-center(count))<1&&
    menu.width>=44&&menu.height>=44&&menu.bottom<=document.querySelector('.side b').getBoundingClientRect().top
  }),'watermark, centered count and menu clearance')
  const below=()=>p.evaluate(()=>{
   const d=el('confirm').getBoundingClientRect()
   return d.top>=el('cards').getBoundingClientRect().bottom&&d.bottom<=innerHeight&&d.left>=0&&d.right<=innerWidth
  })
  assert(await below())
  for(const id of ['#cancel','#ok']){
   const box=await p.locator(id).boundingBox()
   assert(box.width>=88&&box.height>=60)
  }
  await tap('#expandPile')
  assert.equal(await p.locator('#zoom .largeCards .card').count(),24)
  await tap('#zoom .closeSets')
  if(width===390){
   await p.setViewportSize({width:height,height:width})
   await p.waitForTimeout(150)
   assert(await below(),'landscape pile unobstructed')
   assert.equal(await p.locator('#status:visible,#turn:visible,#empty:visible,#openEmpty:visible').count(),0,'no table text behind discard')
   await p.setViewportSize({width,height})
   await p.waitForTimeout(150)
   assert(await below())
  }
  await tap('#cancel')
  assert.equal(await p.evaluate(()=>JSON.stringify(state)),before)
  await hand.press('Enter')
  const action=await p.locator('#action').boundingBox()
  assert.equal(await p.innerText('#action'),'ทิ้ง')
  assert(action.x<10&&action.width>=74&&action.height>=48,JSON.stringify(action))
  await p.press('#action','Enter')
  assert.equal(await p.evaluate(()=>document.activeElement.id),'cancel')
  assert(await p.isVisible('#confirm.discardOnly'))
  await p.keyboard.press('Escape')
  await p.waitForSelector('#confirm',{state:'hidden'})
  assert.equal(await p.evaluate(()=>JSON.stringify(state)),before)
  await p.press('#action','Enter')
  assert.deepEqual(await p.evaluate(()=>{
   const ok=el('ok');ok.click();ok.click();clearTimeout(timer)
   return [state.discard.length,state.discard.at(-1),state.seat]
  }),[25,'4♠',1])
  console.log(width,'portrait passed')
 }
 for(const locale of ['en','th']){
  await sample(locale)
  await p.evaluate(()=>{
   const h='2♣ Q♠ 6♥ 8♥ J♦ 3♣ 4♣'.split(' '),head='7♥'
   const rest=R.deck.filter(c=>!h.includes(c)&&c!==head)
   Session.start(data,h.flatMap(c=>[c,...rest.splice(0,3)]).concat(head,rest),0,R.scoring.sharedDefaults,tableSeats.map(name))
   state=data.state
   aside=[];bundles=[];render()
  })
  assert.equal(await p.locator('#cards .headCard').count(),1)
  assert(await p.isVisible('#confirm .pairAdvice'))
  assert.match(await p.innerText('#confirm'),/\+150 (points|คะแนน)/)
  await tap('#cancel')
  await p.reload()
  assert(!await p.isVisible('#confirm'))
  assert.equal(await p.locator('#shownPair').count(),0)
  await tap('#hint');assert.match(await p.innerText('#confirm'),/\+50 (points|คะแนน)/);await tap('#cancel')
  await tap('#reveal');await tap('#ok')
  assert.equal(await p.evaluate(()=>state.hands[0].length),7)
  assert(!await p.isVisible('#reveal'))
  await p.reload();assert(await p.isVisible('#shownPair'))
  assert.deepEqual(await p.locator('#shownPair .card').evaluateAll(cs=>cs.map(c=>c.ariaLabel)),['Q♠','2♣'])
  const original=await p.evaluate(()=>{
   const saved=structuredClone(state)
   for(let j=0;j<4;j++){
    const card=state.stock.at(-1)
    state=R.apply(state,{type:'draw'})
    if(j===3){render();if(!el('shownPair')?.offsetWidth)throw Error('early expiry')}
    state=R.apply(state,{type:'discard',card})
   }
   persist();render();return saved
  })
  assert(!await p.isVisible('#shownPair'),'hide at the next pick')
  await p.reload()
  assert(!await p.isVisible('#shownPair'))
  assert(!await p.isVisible('#reveal'))
  await p.evaluate(s=>{state=s;persist();render()},original)
  await p.setViewportSize({width:667,height:375})
  await p.waitForFunction(()=>!phone.matches&&el('expandPile').closest('nav')!==null)
  assert(await p.evaluate(()=>{
   const pair=el('shownPair').getBoundingClientRect(),title=document.querySelector('h1').getBoundingClientRect()
   return pair.top>=title.bottom&&pair.bottom<=el('cards').getBoundingClientRect().top+1
  }),'landscape pair sits below title and above pile')
  await p.setViewportSize({width:390,height:844})
  await p.evaluate(()=>{state.discard.push(...state.stock.splice(-18));render()})
  assert(await p.isVisible('#cards .headCard'))
  assert(!await p.isVisible('#expandPile .headReminder'))
  await p.evaluate(()=>{state.discard.push(state.stock.pop());render()})
  assert.equal(await p.locator('#cards .card:visible').count(),20)
  assert(!await p.isVisible('#expandPile .headReminder'))
  await tap('#expandPile');assert.equal(await p.locator('#zoom .card').count(),20);await tap('#zoom .closeSets')
  await p.evaluate(()=>{state.stock.push(...state.discard.splice(11));render()})
  await p.setViewportSize({width:667,height:375})
  await p.waitForFunction(()=>el('expandPile').hidden)
  await p.evaluate(()=>{state.discard.push(...state.stock.splice(0));render();el('cards').scrollLeft=el('cards').scrollWidth})
  await p.waitForFunction(()=>document.querySelector('#cards .headCard').getBoundingClientRect().right<=el('cards').getBoundingClientRect().left)
  await p.waitForSelector('#expandPile .headReminder')
  await tap('#expandPile');assert(await p.isVisible('#zoom .headCard'));await tap('#zoom .closeSets')
  await p.evaluate(()=>{el('cards').scrollLeft=0})
  await p.waitForFunction(()=>el('expandPile').hidden)
  await p.evaluate(()=>{state.stock.push(...state.discard.splice(11));render()})
  await p.setViewportSize({width:430,height:932})
  await tap('#expandPile');await tap('#zoom .headCard');await tap('#ok')
  await p.setViewportSize({width:667,height:375})
  await p.waitForFunction(()=>el('expandPile').hidden)
  await p.setViewportSize({width:430,height:932})
  await p.waitForFunction(()=>!el('expandPile').hidden)
  assert.equal(await p.locator('#expandPile .headReminder').count(),0)
  assert.equal(await p.locator('#mine .headCard').count(),1)
  await p.evaluate(()=>{state.groups[0].owners.fill(1);state.groups[0].opener=1;render()})
  assert.equal(await p.locator('#rack1 .indexMark.headCard').count(),1)
  await tap('#rack1 .pack');assert(await p.isVisible('#zoom .headCard'));await tap('#zoom .closeSets')
 }
 await p.evaluate(()=>{data.version=1})
 await sample()
 await p.evaluate(()=>{state.discard=state.discard.concat(state.stock.splice(0,7));render()})
 await tap('#expandPile');assert.equal(await p.locator('#zoom .card').count(),16)
 await p.setViewportSize({width:844,height:390})
 await p.waitForFunction(()=>el('expandPile').hidden)
 await tap('#zoom [data-card="7♠"]')
 assert(await p.isVisible('#confirm'),'rotation preserves pickup')
 assert.deepEqual(await p.locator('#confirm .pickup .card').evaluateAll(a=>a.map(c=>c.ariaLabel)),await p.evaluate(()=>state.discard.slice(7)))
 await tap('#cancel')
 await p.setViewportSize({width:430,height:932})
 await sample()
 await p.evaluate(()=>{state=R.deal(R.deck);aside=[];clear();render()})
 assert(await p.evaluate(()=>el('hand').firstChild.offsetWidth>=80),'use available height for seven cards')
 await sample()
 assert(await p.isHidden('#score'))
 await tap('.back')
 assert(await p.isVisible('#win16'),'missing guided finish')
 await tap('#shelf .card')
 await tap('#confirm .targetList .primary')
 await tap('#stage16')
 await tap('#confirm .targetList button')
 assert.equal(await p.locator('.option.on').count(),1)
 await tap('.option.on button')
 await tap('#cancel')
 assert.equal(await p.locator('#shelf .card').count(),3)
 assert.equal(await p.evaluate(()=>state.groups.length),6)
 await tap('#win16')
 assert(await p.locator('.finishChoice').count()>=2)
 await tap('.finishChoice:last-child')
 await tap('#cancel')
 await p.reload()
 assert.equal(await p.locator('#shelf .card').count(),3)
 await tap('#shelf .card');await tap('#pull')
 assert.equal(await p.locator('#shelf .card').count(),0)
 await p.locator('#hand [data-card="8♥"]').tap({position:{x:10,y:25}});await tap('#sideButton')
 await tap('#shelf .card');await tap('#unlink16')
 assert(await p.isVisible('#hand [data-card="8♥"]'))
 await tap('#win16')
 await tap('.option.on button')
 assert.equal(await p.innerText('#ok'),'End turn')
 await tap('#cancel')
 await tap('#win16')
 assert.equal(await p.innerText('#ok'),'Confirm WIN')
 await p.evaluate(()=>{const ok=el('ok');ok.click();ok.click()})
 assert(await p.evaluate(()=>state.phase==='end'&&state.winner===0&&state.totals[0]===R.score(state)[0]))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
