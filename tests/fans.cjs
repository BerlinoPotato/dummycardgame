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
  const tap=c=>card(c).tap({position:{x:10,y:19}})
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
   const rect=await card(c).boundingBox()
   await p.mouse.move(rect.x+12,rect.y+19);await p.mouse.down()
   await p.mouse.move(rect.x+12,rect.y-65,{steps:8});await p.mouse.up()
  }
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
      return r.bottom>innerHeight+1||!c.contains(document.elementFromPoint(r.left+12,r.top+19))
     })
     return [new Set(cs.map(c=>c.dataset.row)).size,missed.map(c=>c.dataset.card),el('cards').querySelectorAll('.card').length]
    })
    assert.deepEqual(layout.slice(1),[[],19],width+'px '+n+' groups '+JSON.stringify(layout))
    if(width<=430)assert.equal(layout[0],[1,2,2,3][n-3])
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
