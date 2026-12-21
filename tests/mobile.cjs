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
 for(const [width,height] of [[320,568],[375,667],[390,844],[430,932]]){
  await p.setViewportSize({width,height})
  for(const locale of ['en','th']){
   await sample(locale)
   assert(await p.isVisible('#expandPile'),'Missing enlarged pile')
   assert(await p.evaluate(()=>{
    const box=id=>el(id).getBoundingClientRect()
    return box('seat2').right<=box('cards').left+2&&box('seat0').left>=box('cards').right-2&&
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
   await tap('.back')
   assert(await p.evaluate(()=>el('hand').getBoundingClientRect().bottom<=innerHeight+1&&
    [...document.querySelectorAll('.seat b')].every(b=>b.scrollWidth<=b.clientWidth+1)),width+' post-draw fit')
  }
  console.log(width,'portrait passed')
 }
 await sample()
 await p.evaluate(()=>{state.discard=state.discard.concat(state.stock.splice(0,7));render()})
 await tap('#expandPile');assert.equal(await p.locator('#zoom .card').count(),16)
 await tap('#zoom .closeSets')
 await sample()
 await p.evaluate(()=>{state=R.deal(R.deck);aside=[];clear();render()})
 assert(await p.evaluate(()=>el('hand').firstChild.offsetWidth>=80),'use available height for seven cards')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
