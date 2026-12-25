const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))
async function test(){
 const b=await chromium.launch({channel:process.env.BROWSER||'msedge',headless:true})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1133,height:744}})
 const assert=require('assert'),err=[];p.on('pageerror',e=>{err.push(e);console.log(e.message)});p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:'))err.push(r.url())});p.setDefaultTimeout(3000);await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);
 const sample=async demo=>p.evaluate(demo=>{
 clearTimeout(timer);clear();botLine=null
 if(el('opening').open)el('opening').close()
 main.style.visibility=''
 aside=[];link={};bundles=[]
 const group=(s,i)=>({cards:s.split(' '),owners:s.split(' ').map(()=>i),opener:i})
 let groups=[group('8♣ 9♣ 10♣',1),group('3♥ 3♠ 3♦',0)]
 let hand=['5♥','6♥','K♣','K♦','K♠','9♠','4♣'],discard=['Q♦','10♦','2♠']
 let others=[null,null,null],seat=0,phase='pick'
 if(demo===1){
  groups=['2♣ 2♥ 2♦','4♥ 5♥ 6♥','K♠ K♦ K♥','7♠ 8♠ 9♠','Q♣ Q♠ Q♥','3♠ 3♦ 3♣','6♠ 6♣ 6♦','7♣ 8♣ 9♣'].map((g,i)=>group(g,i<5?0:1))
  hand=['10♣','J♣','4♠','5♠','A♥','A♣','A♦','J♦','10♥','3♥','8♥','9♥']
  aside=hand.slice(0,7);bundles=[['A♥','A♣','A♦']]
 }
 if(demo===2)seat=1
 if(demo===3){seat=1;phase='play';discard=['9♦','Q♥'];others=[['Q♠','4♦','5♦','A♣'],['Q♣','J♠'],null]}
 if(demo===4){seat=1;discard=['9♦','7♥'];hand=['A♥','6♠','Q♠','J♦'];others=[['5♥','6♥','K♣'],null,null];}
 const used=[...groups.flatMap(g=>g.cards),...discard,...hand,...others.flat().filter(Boolean)]
 if(new Set(used).size!==used.length)throw Error('Repeated card')
 const stock=R.deck.filter(c=>!used.includes(c))
 if([0,5].includes(demo))stock.push(...stock.splice(stock.indexOf('7♥'),1))
 const hands=[hand,...others.map(h=>h||stock.splice(0,demo===1?2:5))]
 state={...R.deal(R.deck),groups,hands,stock,discard,phase,seat}

 if(demo===4)state.lastDiscard={i:0,card:'7♥'}
 persist();render()
 },demo)
 assert.deepEqual(await p.evaluate(()=>{
  const old=data.locale
  try{return ['en','th'].map(lang=>{data.locale=lang;return soundLabel('penalty')})}
  finally{data.locale=old}
 }),['Deduction','หักคะแนน'])
 await sample(1)
 await p.evaluate(()=>{document.dispatchEvent(new Event('visibilitychange'))})
 assert(await p.isVisible('#returnSound svg'))
 await p.click('#returnSound')
 await p.waitForFunction(()=>ctx?.state==='running'&&!el('returnSound'))
 await p.evaluate(async()=>{await ctx.close();window.dispatchEvent(new Event('pageshow'))})
 await p.waitForSelector('#returnSound')
 await p.waitForSelector('#returnSound',{state:'detached',timeout:5500})
 await p.click('#sound')
 await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
 assert(!await p.isVisible('#returnSound'))
 await p.click('#sound')

 assert.equal(await p.locator('#mine .card').count(),15)
 assert(await p.locator('#mine').evaluate(r=>{
  const b=r.getBoundingClientRect()
  return [...r.querySelectorAll('.card')].every(c=>{
   const a=c.getBoundingClientRect()
   return a.width>0&&a.left>=b.left-1&&a.right<=b.right+1
  })
 }),'all public cards fit')
 await p.click('#openTitle')
 assert.equal(await p.locator('#zoom .fullSet').count(),5)
 await p.locator('#zoom').getByRole('button',{name:'All sets',exact:true}).click()
 assert.equal(await p.locator('#zoom .fullSet').count(),8)
 await p.click('#zoom .closeSets')
 await p.click('#rack1More');await p.waitForSelector('#rack1Prev')
 await p.click('#menu');await p.click('#editNames')
 for(const [i,n] of ['Bee','พิม','Mali','Kit'].entries())await p.locator('#rename input').nth(i).fill(n)
 await p.click('#rename .primary');await p.reload()
 assert.deepEqual(await p.evaluate(()=>[0,1,2,3].map(name)),['Bee','พิม','Mali','Kit'])
 assert(await p.isVisible('#table16.inviteTurn #cards'))
 assert(!await p.isVisible('#announce'))
 await p.setViewportSize({width:667,height:375})
 assert(await p.evaluate(()=>el('announce').getBoundingClientRect().bottom<=document.querySelector('footer').getBoundingClientRect().top))
 await p.setViewportSize({width:1133,height:744})
 await p.waitForTimeout(2090);assert(!await p.isVisible('#announce'))
 assert(await p.isVisible('#table16.inviteTurn #cards'))
 await p.evaluate(()=>{window.sfx=[];const old=melody;melody=id=>{sfx.push(id);old(id)}})
 await sample(4)
 assert.equal(await p.locator('.inviteTurn').count(),0)
 assert(await p.isVisible('#seat0.glow12'))
 await p.click('#sound');await p.click('#sound')
 await p.evaluate(()=>{commitMove(R.legal(R.view(state,1)).find(m=>m.type==='take'));clearTimeout(timer)})
 await p.reload()
 await p.evaluate(()=>{clearTimeout(timer);window.sfx=[];const old=melody;melody=id=>{sfx.push(id);old(id)}})
 await p.click('#sound');await p.click('#sound')
 await p.evaluate(()=>commitMove({type:'knock'}))
 assert.equal(await p.locator('#results .discardCause').textContent(),'Bee discarded 7♥ for พิม to win.')
 assert((await p.innerText('#results')).includes('พิม · WIN'))
 assert(await p.evaluate(()=>sfx.includes('oops')))
 await p.evaluate(()=>{el('results').close();state.round=4;state.totals=[180,85,260,120];results()})
 assert.deepEqual(await p.locator('#steps12 li strong').allInnerTexts(),['Mali','Bee','Kit','พิม'])
 await p.click('#results .buttons button:first-child')
 assert(await p.isVisible('#results table'))
 assert.equal(await p.locator('#seeTable').count(),1)
 await p.click('#seeTable')
 await p.evaluate(()=>el('lang').click())
 await p.click('#seeResult')
 assert.equal(await p.innerText('#seeTable'),'ดูโต๊ะ')
 assert(await p.isVisible('#results table'))
 await p.click('#seeTable');await p.evaluate(()=>el('lang').click());await p.click('#seeResult')
 await p.evaluate(()=>{el('results').close();state.totals[0]=260;results()})
 assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#steps12 li')].map(b=>b.dataset.rank)),['1','1','3','4'])
 await p.evaluate(()=>{
  el('results').close();clearTimeout(timer)
  botLine=null;state=R.deal(R.deck);state.seat=3;state.phase='play'
  render();el('announce').hidden=true
  commitMove({type:'discard',card:state.hands[3][0]})
 })
 assert(await p.evaluate(()=>!human()&&el('announce').hidden&&el('seat2').classList.contains('glow12')),'Keep the discard visible until input is enabled')
 await p.waitForFunction(()=>human(),null,{timeout:4500})
 assert(await p.evaluate(()=>el('announce').hidden&&!el('action').hidden&&main.classList.contains('inviteTurn')))
 await p.setViewportSize({width:375,height:667})
 await p.evaluate(()=>{aliases=Array(4).fill('W'.repeat(16));render();el('menu').click()})
 assert(await p.evaluate(()=>el('panel').scrollWidth<=el('panel').clientWidth))
 await p.click('#restart');await p.click('#restart')
 assert(await p.evaluate(()=>el('opening').scrollWidth<=el('opening').clientWidth))
 assert.deepEqual(err,[])
 console.log('Set browsing, arrows, names, persistent turn cue, opponent glow, winning pickup, sound, results and ties passed')
 }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
