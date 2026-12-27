const assert=require('node:assert/strict')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))
async function test(){
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
  const p=await browser.newPage({offline:true,hasTouch:true,reducedMotion:'reduce',viewport:{width:390,height:844}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(3000)
  await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
  const groups=['7♠ 8♠ 9♠','Q♥ Q♦ Q♣','4♣ 5♣','J♣ J♦ J♠','3♥ 4♥','8♥ 9♥'].map(g=>g.split(' '))
  const card=c=>p.locator('#hand [data-card="'+c+'"]')
  // Rotate the printed index with its card, independent of the layout algorithm.
  const corner=c=>card(c).evaluate(b=>{
   const r=b.getBoundingClientRect(),a=(parseFloat(getComputedStyle(b).rotate)||0)*Math.PI/180
   const x=-.35*b.offsetWidth,y=-.31*b.offsetHeight
   return [r.left+r.width/2+x*Math.cos(a)-y*Math.sin(a),r.top+r.height/2+x*Math.sin(a)+y*Math.cos(a)]
  })
  async function checkHand(rows){
   const cards=await order()
   const points=await Promise.all(cards.map(corner))
   const result=await p.evaluate(points=>{
    const h=el('hand'),r=h.getBoundingClientRect(),cs=[...h.children]
    const missed=cs.filter((b,i)=>{
     const box=b.getBoundingClientRect()
     return box.left<r.left-1||box.right>r.right+1||box.bottom>innerHeight+1||
      !b.contains(document.elementFromPoint(...points[i]))
    })
    return [new Set(cs.map(b=>b.dataset.row)).size,missed.map(b=>b.dataset.card),
     cs.some(b=>parseFloat(getComputedStyle(b).rotate)),h.scrollWidth<=h.clientWidth+1]
   },points)
   assert.deepEqual(result,[rows,[],true,true],JSON.stringify([p.viewportSize(),cards,result]))
  }
  const tap=async c=>p.touchscreen.tap(...await corner(c))
  async function resize(width,height){
   await p.setViewportSize({width,height})
   await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  }
  async function sample(n,opened=false,count=15){
   await p.evaluate(({hand,opened})=>{
    el('opening').close();clearTimeout(timer);clear();leaveClub()
    state=R.deal(R.deck,null,0,R.scoring.sharedDefaults)
    state.phase='play';state.turn=9
    state.groups=['K♣ K♥ K♦','5♥ 6♥ 7♥','10♣ 10♦ 10♥'].map((x,i)=>({cards:x.split(' '),owners:Array(3).fill(i+1),opener:i+1}))
    state.discard='4♠ 2♥ J♥ 2♦ A♠ 8♦ 3♦ A♣ 8♣ 7♦ A♥ 6♠ 9♣ 3♠ 10♠ 9♦ 2♣ 5♠ 6♦'.split(' ')
    state.head=state.discard[0];state.hands[0]=hand
    const rest=R.deck.filter(c=>![...hand,...state.discard,...state.groups.flatMap(g=>g.cards)].includes(c))
    for(let i=1;i<4;i++)state.hands[i]=rest.splice(0,2)
    state.stock=rest;aside=[];bundles=[];link={}
    data.history=[];data.archives=[];data.version=2
    if(opened)state.groups[0].owners[2]=0
    restoreFans({});persist();render()
   },{hand:groups.slice(0,n).flat().slice(0,count),opened})
  }
  async function drag(c,to){
   const [x,y]=await corner(c)
   await p.mouse.move(x,y);await p.mouse.down()
   await p.mouse.move(...await to(x,y),{steps:8});await p.mouse.up()
  }
  const push=c=>drag(c,async()=>{
   const box=await p.locator('#publicArea').boundingBox()
   return [box.x+10,box.y+box.height/2]
  })
  const order=()=>p.locator('#hand button').evaluateAll(bs=>bs.map(b=>b.dataset.card))
  const group=async cards=>{
   for(const c of cards)await tap(c)
   await p.tap('#groupHand')
  }
  const at=(c,dx)=>async()=>{
   const b=await card(c).boundingBox()
   return [b.x+dx,b.y+28]
  }
  const dimensions=()=>p.evaluate(()=>{
   const h=el('hand'),first=h.firstElementChild
   return [first.offsetWidth,first.offsetHeight,...['cards','zones','hand'].map(id=>el(id).getBoundingClientRect().top)]
  })
  await sample(1,false,1)
  const single=card('7♠'),row=()=>single.getAttribute('data-row')
  const left=()=>single.evaluate(b=>b.offsetLeft)
  const moveBy=(dx,dy)=>drag('7♠',async(x,y)=>[x+dx,y+dy])
  const rowHeight=await p.evaluate(()=>metrics.step)
  await moveBy(-rowHeight,rowHeight)
  assert.equal(await row(),'1','a single card can stay on the second row')
  await moveBy(0,rowHeight)
  assert.equal(await row(),'2')
  const savedLeft=await left()
  await p.reload()
  assert.equal(await row(),'2')
  assert.equal(await left(),savedLeft)
  await moveBy(37,0)
  assert.ok(Math.abs((await left())-savedLeft-37)<=1,'restored card follows the drag within one CSS pixel')
  await single.press('Alt+ArrowUp')
  assert.equal(await row(),'1')
  await single.press('Alt+ArrowUp')
  const box=await single.boundingBox()
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2)
  await p.mouse.down()
  await p.mouse.move(box.x+box.width/2+30,box.y+box.height/2,{steps:5})
  await p.mouse.up()
  assert.equal(await row(),'0','center grab stays on its row')
  assert.equal(await left()-savedLeft,67)
  await sample(1,false,2)
  const tilted=await single.boundingBox()
  const cx=tilted.x+tilted.width/2,cy=tilted.y+tilted.height/2
  await p.mouse.move(cx,cy);await p.mouse.down()
  await p.mouse.move(cx-20,cy,{steps:5});await p.mouse.up()
  const shift=(await single.boundingBox()).x-tilted.x
  assert(Math.abs(shift+20)<1,'20 px left drag of tilted card moved '+shift+' px')
  await sample(2)
  await group(groups[0]);await group(groups[1])
  await p.mouse.move(...await corner('8♠'));await p.mouse.down()
  await p.waitForTimeout(410)
  await p.mouse.move(...await corner('Q♥'),{steps:6});await p.mouse.up()
  assert.deepEqual(await p.evaluate(()=>fans.map(g=>g.length)),[6])
  const originalSizes=new Map()
  for(const n of [4,7,9,12,13,15]){
   await sample(6,false,n)
   for(const [width,height] of [[744,1133],[1133,744],[320,568],[375,667],[390,844],[430,932],[1280,800]]){
    await resize(width,height)
    await checkHand(1)
    const size=(await dimensions()).slice(0,2)
    if(width===744||width===1133)assert.equal(await p.locator('#hand .card').first().evaluate(c=>c.offsetWidth),width===744?164:116)
    if(n===4)originalSizes.set(width,size)
    assert.deepEqual(size,originalSizes.get(width),width+' fixed dimensions with '+n+' cards')
    if(n===13){
     await p.evaluate(()=>{
      const cards='A♠ A♦ J♠ 7♣ 5♣ 8♣ 9♥ 8♥ K♣ 4♥ 4♦ 4♣ 2♦'.split(' ')
      state=data.state=R.deal(R.deck,null,2,R.scoring.sharedDefaults)
      state.groups=['5♦ 6♦ 7♦','J♦ Q♦ K♦'].map((x,i)=>({cards:x.split(' '),owners:Array(3).fill(i*2),opener:i*2}))
      state.discard='9♠ A♣ 2♠ 5♠ K♥ 3♠ 7♥'.split(' ')
      state.head=state.discard[0]
      state.hands[0]=cards
      const used=new Set([...cards,...state.discard,...state.groups.flatMap(g=>g.cards)])
      state.stock=R.deck.filter(c=>!used.has(c))
      for(let i=1;i<=3;i++)state.hands[i]=state.stock.splice(0,i===2?4:7)
      restoreFans({fans:[cards.slice(0,3),cards.slice(3,5),cards.slice(5,8),cards.slice(9,12)]})
      render()
     })
     await checkHand(1)
     const before=await dimensions()
     await drag('A♦',async()=>{
      const r=await p.locator('#hand').boundingBox()
      return [r.x+120,r.y+r.height-9]
     })
     await checkHand(2)
     assert.deepEqual(await dimensions(),before,'pile, sets and cards remain steady on split')
     await drag('A♦',()=>corner('J♠'))
     await checkHand(1)
     assert.deepEqual(await dimensions(),before,'steady on collapse')
     assert(await p.evaluate(()=>fanOf('J♠').includes('A♦')))
    }
   }
  }
  await p.setViewportSize({width:390,height:844})
  await sample(6,false,12)
  await group(groups[0])
  await p.setViewportSize({width:320,height:568})
  await p.tap('#splitAll')
  await checkHand(1)
  await group(groups[0])
  const bottom=async()=>{
   const r=await p.locator('#hand').boundingBox()
   return [r.x+r.width*.7,r.y+r.height-9]
  }
  for(const cancel of [true,false]){
   await p.mouse.move(...await corner('8♠'));await p.mouse.down()
   await p.waitForTimeout(405)
   await p.mouse.move(...await bottom())
   if(cancel)await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
   await p.mouse.up()
   await checkHand(cancel?1:2)
   assert.deepEqual((await order()).sort(),groups.flat().slice(0,12).sort())
   assert.deepEqual(await p.evaluate(()=>fans),[groups[0]])
   assert.equal(await p.locator('.ghost,.heldFan,.newRow').count(),0)
  }
  await p.reload()
  await checkHand(2)
  assert.deepEqual(await p.locator('#hand [data-row="2"]').evaluateAll(bs=>bs.map(b=>b.dataset.card)),groups[0])
  for(const c of groups[0])await tap(c)
  await card('7♠').press('Alt+ArrowUp')
  assert.equal(await card('7♠').getAttribute('data-row'),'1')
  for(const c of groups[0])await tap(c)
  await card('7♠').press('Alt+ArrowUp')
  await checkHand(1)
  await p.setViewportSize({width:390,height:844})
  await sample(1)
  await group(groups[0])
  const edges=[]
  for(const [c,key] of [['7♠','Alt+ArrowLeft'],['9♠','Alt+ArrowRight']]){
   await card(c).focus()
   const focused=await card(c).elementHandle()
   await p.keyboard.press(key)
   edges.push([await order(),await p.evaluate(()=>fans),await focused.evaluate(b=>document.activeElement===b)])
  }
  assert.deepEqual(edges,[[groups[0],[groups[0]],true],[groups[0],[groups[0]],true]],'outward shortcuts preserve order, group and focus')
  await sample(2,false,4)
  await group(groups[0])
  await drag('7♠',async()=>{
   const r=await p.locator('#hand').boundingBox()
   return [r.x+5,r.y+4]
  })
  assert.deepEqual(await order(),[...groups[0],'Q♥'],'splitting left keeps the leader before its fan')
  assert.deepEqual(await p.evaluate(()=>fans),[['8♠','9♠']])
  await sample(2)
  await group(groups[0])
  await tap('8♠')
  await drag('Q♥',async()=>{
   const raised=await card('8♠').boundingBox(),next=await card('9♠').boundingBox()
   const point=[next.x+12,(raised.y+next.y)/2]
   assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('button')?.dataset.card,point),'8♠')
   return point
  })
  assert.deepEqual(await p.evaluate(()=>fans),[['7♠','8♠','Q♥','9♠']],'join the visible raised card')
  await sample(6)
  const hand=groups.flat()
  await checkHand(1)
  await group(groups[0])
  await push('8♠')
  assert(!await p.isVisible('#confirm'),'unopened player cannot expose a private group')
  assert.equal(await p.locator('#mine .card').count(),0)
  const separate=async()=>{
   const r=await p.locator('#hand').boundingBox()
   return [(await corner('Q♥'))[0],r.y+4]
  }
  await drag('8♠',separate)
  assert.deepEqual(await p.evaluate(()=>fans),[['7♠','9♠']])
  assert.deepEqual((await order()).slice(0,3),['7♠','9♠','8♠'])
  await drag('8♠',()=>corner('9♠'))
  assert.deepEqual(await p.evaluate(()=>fans),[groups[0]])
  await card('8♠').press('Alt+s')
  assert.deepEqual(await p.evaluate(()=>fans),[['7♠','9♠']])
  await card('8♠').press('Alt+ArrowLeft')
  assert.deepEqual(await order(),hand)
  await card('8♠').press('Alt+ArrowLeft')
  assert.deepEqual((await order()).slice(0,2),['8♠','7♠'])
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.card),'8♠')
  await p.keyboard.press('Alt+ArrowRight')
  await tap('7♠');await tap('8♠')
  await drag('7♠',()=>corner('9♠'))
  assert.deepEqual(await p.evaluate(()=>fans),[groups[0]])
  await tap('8♠');await tap('9♠')
  await drag('8♠',separate)
  assert.deepEqual(await p.evaluate(()=>fans),[['8♠','9♠']])
  assert.deepEqual(await order(),hand)
  await p.reload()
  assert.deepEqual(await p.evaluate(()=>fans),[['8♠','9♠']])
  await p.tap('#splitAll')
  const twelve=hand.slice(0,12).reverse()
  await group(twelve)
  for(const width of [320,390,430]){
   await resize(width,width===320?568:844)
   for(const c of twelve)await tap(c)
   assert.deepEqual(await p.evaluate(()=>selected),twelve)
   assert.equal(await p.locator('#hand [data-order]').count(),0)
   await p.tap('#groupHand')
   assert.deepEqual(await p.evaluate(()=>fans[0]),twelve)
  }
  await p.reload()
  assert.deepEqual(await p.evaluate(()=>fans[0]),twelve)
  await checkHand(1)
  assert.deepEqual((await order()).sort(),hand.slice().sort())
  assert(!await p.isVisible('#confirm'))
  await sample(4)
  await p.evaluate(gs=>{
   const save=JSON.parse(localStorage.getItem(Session.key))
   save.side.fans=gs;save.side.docks=[['Q♥','J♣'],['7♠'],['4♣']]
   localStorage.setItem(Session.key,JSON.stringify(save))
  },groups.slice(0,4))
  await p.reload()
  assert.deepEqual(await order(),[groups[1],groups[0],groups[2],groups[3]].flat())
  await p.reload()
  assert.deepEqual(await order(),[groups[1],groups[0],groups[2],groups[3]].flat())
  for(const n of [3,4,5,6]){
   await sample(n,true)
   for(const cards of groups.slice(0,n))await group(cards)
   await p.reload()
   assert(await p.isVisible('#splitAll'),'grouped hands retain their split control')
   assert(!(await p.isVisible('#hint')),'the unselected hand omits the suggestion lamp')
   for(const [width,height] of [[320,568],[390,844],[430,932],[844,390],[1280,720],[390,844]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(180)
    await checkHand(1)
    assert.equal(await p.locator('#cards .card').count(),19)
    assert.deepEqual(await order(),groups.slice(0,n).flat())
   }
   await push('4♣');assert(!await p.isVisible('#confirm'))
   assert.deepEqual(await p.evaluate(()=>aside),[])
   await push('8♠');await p.tap('#cancel')
   assert.equal(await p.locator('#mine .card').count(),1)
   await push(n>3?'J♦':'8♠');await p.tap('#ok')
   await tap('Q♦');await p.tap('#action');await p.tap('#ok')
   assert.equal(await p.locator('#mine .card').count(),7)
   const clipped=await p.evaluate(()=>{
    const rack=el('mine'),box=rack.getBoundingClientRect(),missed=[]
    for(const c of rack.querySelectorAll('.card')){
     const r=c.getBoundingClientRect(),s=c.parentElement.getBoundingClientRect()
     if(r.left<s.left-1||r.right>s.right+1||r.top<box.top-1||r.bottom>box.bottom+1)missed.push(c.ariaLabel)
    }
    return missed
   })
   assert.deepEqual(clipped,[],'exposed card corners must fit inside the strip and rack')
   assert.deepEqual(await p.evaluate(()=>[state.seat,state.phase,state.discard.length]),[0,'play',19])
   await p.setViewportSize({width:320,height:568})
   await p.evaluate(()=>{data.locale='en';render()})
   await tap('4♣')
   assert(await p.evaluate(()=>el('action').clientWidth>=el('action').scrollWidth),'Discard fits beside Split')
   await p.tap('#groupHand')
   await p.setViewportSize({width:390,height:844})
   if(await p.isVisible('#splitAll'))await p.tap('#splitAll')
   console.log(n,'groups passed')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
