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
  async function corner(c){
   const r=await card(c).boundingBox()
   const a=await card(c).evaluate(b=>parseFloat(b.style.rotate)*Math.PI/180)
   // Rotate the center of the printed rank around the card center.
   const [w,h]=await card(c).evaluate(b=>[b.offsetWidth,b.offsetHeight])
   const dx=-.39*w,dy=-.40*h
   return [r.x+r.width/2+dx*Math.cos(a)-dy*Math.sin(a),r.y+r.height/2+dx*Math.sin(a)+dy*Math.cos(a)]
  }
  const tap=async c=>p.touchscreen.tap(...await corner(c))
  async function sample(n){
   await p.evaluate(hand=>{
    el('opening').close();clearTimeout(timer);clear();main.style.visibility=''
    state=R.deal(R.deck,null,0,R.scoring.sharedDefaults)
    state.phase='play';state.turn=9
    state.groups=['K♣ K♥ K♦','5♥ 6♥ 7♥','10♣ 10♦ 10♥'].map((x,i)=>({cards:x.split(' '),owners:Array(3).fill(i+1),opener:i+1}))
    state.discard='4♠ 2♥ J♥ 2♦ A♠ 8♦ 3♦ A♣ 8♣ 7♦ A♥ 6♠ 9♣ 3♠ 10♠ 9♦ 2♣ 5♠ 6♦'.split(' ')
    state.head=state.discard[0];state.hands[0]=hand
    const rest=R.deck.filter(c=>![...hand,...state.discard,...state.groups.flatMap(g=>g.cards)].includes(c))
    for(let i=1;i<4;i++)state.hands[i]=rest.splice(0,2)
    state.stock=rest;aside=[];bundles=[];link={}
    data.history=[];data.archives=[];data.version=2
    persist();render()
   },groups.slice(0,n).flat())
  }
  async function push(c){
   const [x,y]=await corner(c)
   await p.mouse.move(x,y);await p.mouse.down()
   await p.mouse.move(x,(await p.locator('#hand').boundingBox()).y-65,{steps:8});await p.mouse.up()
  }
  await sample(6)
  const twelve=groups.flat().slice(0,12).reverse()
  for(const c of twelve)await tap(c)
  assert.deepEqual(await p.evaluate(()=>selected),twelve)
  await p.tap('#groupHand')
  const longRow=()=>p.evaluate(cs=>{
   const nodes=[...el('hand').children].filter(b=>cs.includes(b.dataset.card))
   return [...new Set(nodes.map(b=>b.dataset.row+','+b.dataset.col))]
  },twelve)
  assert.equal((await longRow()).length,1,'one continuous fan')
  for(const width of [320,390,430]){
   await p.setViewportSize({width,height:width===320?568:844});await p.waitForTimeout(220)
   for(const c of twelve)await tap(c)
   assert.deepEqual(await p.evaluate(()=>selected),twelve)
   assert.equal(await p.locator('#hand [data-order]').count(),0)
   assert.equal(await p.evaluate(()=>new Set([...el('hand').children].map(b=>b.offsetWidth)).size),1)
   await p.tap('#groupHand')
   assert.deepEqual(await p.evaluate(()=>fans[0]),twelve)
  }
  const [sx,sy]=await corner(twelve[0]),[dx,dy]=await corner(groups.flat()[12])
  await p.mouse.move(sx,sy);await p.mouse.down();await p.mouse.move(dx,dy,{steps:8});await p.mouse.up()
  assert.match((await longRow())[0],/^1,/)
  await p.reload()
  assert.deepEqual(await p.evaluate(()=>fans[0]),twelve)
  assert.match((await longRow())[0],/^1,/)
  await card(twelve[0]).press('Alt+ArrowUp')
  assert.match((await longRow())[0],/^0,/)
  await tap(twelve[0]);await p.tap('#groupHand')
  assert.deepEqual(await p.evaluate(()=>fans),[])
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(220)
  await sample(6)
  const hand=groups.flat()
  for(const part of [hand.slice(0,4),hand.slice(4,6),hand.slice(6,8)]){
   for(const c of part)await tap(c)
   await p.tap('#groupHand')
  }
  const pair=card(hand[6])
  assert.equal(await pair.getAttribute('data-col'),'1')
  await pair.press('Alt+ArrowUp')
  assert.equal(await pair.getAttribute('data-row'),'0','short fan crosses a full row in any column')
  await p.reload()
  assert.equal(await card(hand[0]).getAttribute('data-row'),'1')
  await pair.press('Alt+ArrowDown')
  assert.equal(await pair.getAttribute('data-row'),'1')
  await p.tap('#splitAll')
  await sample(6)
  await p.evaluate(()=>{state.hands[0].push(state.stock.pop());persist();render()})
  hand.push(await p.evaluate(()=>state.hands[0].at(-1)))
  for(const part of [hand.slice(0,4),hand.slice(4,9),hand.slice(9)]){
   for(const c of part)await tap(c)
   await p.tap('#groupHand')
  }
  await p.reload()
  assert.deepEqual(await p.evaluate(()=>fans.map(g=>g.length)),[4,5,7])
  for(const c of hand){
   const xy=await corner(c)
   assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('[data-card]')?.dataset.card,xy),c)
  }
  await p.tap('#splitAll')
  await sample(4)
  for(const c of groups[3])await tap(c)
  const [jx,jy]=await corner('J♠'),top=(await p.locator('#hand').boundingBox()).y
  assert(jy>top+52)
  await p.mouse.move(jx,jy);await p.mouse.down();await p.mouse.move(jx,top+8,{steps:8});await p.mouse.up()
  assert(!await p.isVisible('#confirm'),'upward movement within hand must remain private')
  assert.deepEqual(await p.evaluate(()=>selected),groups[3])
  await sample(4)
  for(const g of groups.slice(0,4)){
   for(const c of [...g].reverse())await tap(c)
   await p.tap('#groupHand')
  }
  assert.deepEqual(await p.evaluate(()=>fans[0]),['9♠','8♠','7♠'])
  await p.click('#menu')
  await p.selectOption('#panel [data-columns]','4')
  await p.click('#close')
  assert.equal(await p.locator('#hand [data-row="0"]').count(),11)
  const [x,y]=await corner('9♠'),[tx,ty]=await corner('Q♣')
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(tx,ty,{steps:8});await p.mouse.up()
  assert.equal(await card('9♠').getAttribute('data-col'),'1')
  await p.reload()
  assert.equal(await card('9♠').getAttribute('data-col'),'1')
  await card('9♠').press('Alt+ArrowLeft')
  assert.equal(await card('9♠').getAttribute('data-col'),'0')
  assert(!await p.isVisible('#confirm'))
  await tap('9♠');await p.tap('#groupHand')
  await p.tap('#splitAll')
  await p.click('#menu');await p.selectOption('#panel [data-columns]','3');await p.click('#close')
  for(const n of [3,4,5,6]){
   await sample(n)
   for(const group of groups.slice(0,n)){
    for(const c of group)await tap(c)
    assert(await p.isVisible('#groupHand'),'group selected cards')
    await p.tap('#groupHand')
   }
   await p.reload()
   assert(await p.isVisible('#hint')||await p.isVisible('#win16'),'grouping preserves suggestions or a win')
   for(const [width,height] of [[320,568],[390,844],[430,932],[844,390],[1280,720],[390,844]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(180)
    const layout=await p.evaluate(()=>{
     const cs=[...el('hand').querySelectorAll('.card')]
     const missed=cs.filter(c=>{
      const r=c.getBoundingClientRect()
      const a=parseFloat(c.style.rotate)*Math.PI/180
      return r.bottom>innerHeight+1||!c.contains(document.elementFromPoint(r.left+10+Math.max(0,r.height*.81*Math.sin(a)),r.top+14+Math.max(0,-r.width*.7*Math.sin(a))))
     })
     return [new Set(cs.map(c=>c.dataset.row)).size,missed.map(c=>c.dataset.card),el('cards').querySelectorAll('.card').length]
    })
    assert.deepEqual(layout.slice(1),[[],19],width+'px '+n+' groups '+JSON.stringify(layout))
    if(width<=430)assert.equal(layout[0],Math.ceil(n/3))
    if(width===390)assert(await p.evaluate(()=>[...el('hand').children].every(c=>c.offsetWidth===96)))
   }
   await push('4♣');assert(!await p.isVisible('#confirm'))
   await push('8♠');await p.tap('#cancel')
   assert.equal(await p.locator('#mine .card').count(),0)
   await push(n>3?'J♦':'8♠');await p.tap('#ok')
   await tap('Q♦');await p.tap('#action');await p.tap('#ok')
   assert.equal(await p.locator('#mine .card').count(),6)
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
