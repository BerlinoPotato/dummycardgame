const assert=require('node:assert/strict')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../../../yahtzee']}))
async function measure(page,selectors){
 return page.evaluate(selectors=>Object.fromEntries(Object.entries(selectors).map(([k,s])=>{
  const e=document.querySelector(s)
  if(!e)return [k,null]
  const r=e.getBoundingClientRect()
  return [k,[r.x,r.y,e.offsetWidth,e.offsetHeight].map(Math.round)]
 })),selectors)
}
async function test(){
 const html=fs.readFileSync(process.argv[2],'utf8')
 const source=JSON.parse(html.match(/^const AFTER_DOC = (.*);$/m)[1]).replace(' render()\n})()\n</script>',' window.fixture=()=>structuredClone({state:app.table,aside:app.aside,fans:app.fans,positions:app.positions}); render()\n})()\n</script>')
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce',offline:true})
 const ref=await context.newPage(),live=await context.newPage()
 await ref.setContent(source)
 await live.goto(pathToFileURL(process.cwd()+'/index.html').href)
 const reference={hud:'.tableHud',seats:'.opponentsRow',pile:'.discardFan',card:'.discardFan [data-card],.discardFan button',stock:'.stockRow button',split:'.splitZones',hand:'.fanRows',dock:'.actionDock'}
 const current={hud:'main>header',seats:'#seats',pile:'#cards',card:'#cards>.card',stock:'.felt>.back',split:'#zones',hand:'#hand',dock:'.moves'}
 const deltas=[],overlays=[]
 for(const count of [1,3,5,7,15,24]){
  await ref.evaluate(n=>postMessage({scene:'table',handCount:n,locale:'en'},'*'),count)
  await ref.waitForFunction(count=>document.querySelectorAll('#handBoard [data-card]').length===count||window.fixture().state.hands[0].length===count+(count===7?1:0),count)
  const sample=await ref.evaluate(()=>fixture())
  await live.evaluate(sample=>{
   leaveClub();clear();clearTimeout(timer);el('confirm').close()
   state={...R.deal(R.deck,null,0,R.scoring.sharedDefaults),...sample.state};aside=sample.aside;fans=sample.fans;positions=sample.positions;render()
  },sample)
  const before=await measure(ref,reference),after=await measure(live,current)
  assert.equal(await live.locator('#hand .card').count(),count)
  if(count===7){console.log('Reference',JSON.stringify(before));console.log('Production',JSON.stringify(after))}
  for(const key of ['hud','seats','pile','card','stock','split','hand','dock']){
   if(!before[key]||!after[key])throw Error('Missing '+key)
   deltas.push([count,key,Math.abs(before[key][1]-after[key][1])])
   if(key==='card')assert.deepEqual(after.card.slice(2),before.card.slice(2))
  }
 }
 for(const scene of ['pickup','speto-pair','review-turn']){
  await ref.evaluate(scene=>postMessage({scene,winType:'dark',locale:'en'},'*'),scene)
  await ref.waitForFunction(()=>document.querySelector('.smokeBackdrop'))
  const sample=await ref.evaluate(()=>fixture())
  await live.evaluate(({sample,scene})=>{
   el('confirm').close();clear();state={...R.deal(R.deck,null,0,R.scoring.sharedDefaults),...sample.state}
   aside=sample.aside;fans=sample.fans;positions=sample.positions
   if(scene==='speto-pair'){state.phase='pair';state.hands[0]=['Q♠','2♣','4♥','5♥','6♥','7♦','8♦'];state.events=[]}
   render()
   if(scene==='pickup')ask(moves().find(a=>a.type==='take'&&a.index===2))
   else if(scene==='speto-pair')ask({type:'reveal'})
   else{const paths=finishPlans(R.view(state,0));reviewFinish(paths,paths[0])}
  },{sample,scene})
  const hero=await measure(live,{card:scene==='pickup'?'#confirm .outcome .card':'#confirm .card'});overlays.push([scene,hero.card[2],hero.card[3]])
  console.log(scene,'reference',JSON.stringify(await measure(ref,{title:'.smokeTitle',hero:scene==='pickup'?'#pickupHeroFan .smokeCard':'.smokeCard',actions:'.smokeBtns',stage:'.smokeBackdrop'})))
  console.log(scene,'production',JSON.stringify(await measure(live,{title:'#confirm #prompt',hero:scene==='pickup'?'#confirm .outcome .card':'#confirm .card',actions:'#confirm .buttons',stage:'#confirm'})))
 }
 assert.deepEqual(overlays,[['pickup',116,162],['speto-pair',98,137],['review-turn',74,104]])
 assert(deltas.every(x=>x[2]<=12),JSON.stringify(deltas.filter(x=>x[2]>12)))
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
