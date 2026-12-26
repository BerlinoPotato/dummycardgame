const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER||'msedge',headless:true,args:['--mute-audio']})
 try{
  const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:390,height:844}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(3500)
  await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
  await p.click('#clubSetup')
  await p.evaluate(()=>{
   sound=true;unlock()
  })
  await p.evaluate(async()=>{
   await ctx.suspend()
   window.dispatchEvent(new Event('pageshow'))
  })
  await p.waitForFunction(()=>ctx.state==='running')
  await p.evaluate(async()=>{
   await ctx.suspend()
   document.dispatchEvent(new Event('visibilitychange'))
  })
  await p.waitForFunction(()=>ctx.state==='running')
  await p.evaluate(async()=>{await ctx.close();document.dispatchEvent(new Event('pointerdown'))})
  await p.waitForFunction(()=>ctx.state==='running')
  assert.deepEqual(await p.evaluate(async()=>{
   const original=ctx,settings=JSON.stringify(voices)
   let calls=0,queued=0
   const play=playSound;playSound=()=>queued++
   ctx={state:'interrupted',resume(){calls++;return Promise.reject(Error('gesture needed'))}}
   window.dispatchEvent(new Event('pageshow'))
   document.dispatchEvent(new Event('pointerdown'))
   cue('draw');playSound=play
   sound=false
   document.dispatchEvent(new Event('visibilitychange'))
   document.dispatchEvent(new Event('pointerdown'))
   ctx=original
   return [calls,settings===JSON.stringify(voices),queued]
  }),[2,true,0])
  console.log('Audio suspend, return, closed, blocked and mute passed')
  await p.evaluate(()=>{
   clearTimeout(timer);el('opening').close();leaveClub();data.locale='th'
   Session.start(data,R.deck,0,R.scoring.sharedDefaults,[],false)
   const s=data.state
   Object.assign(s,{phase:'play',turn:4,seat:3,head:'J♦',discard:['J♦'],hands:[['4♥','5♥','8♣'],['2♦'],['3♣'],['6♥','7♠']],stock:[]})
   s.hands[2].push(...R.deck.filter(c=>![...s.hands.flat(),...s.discard].includes(c)))
   state=data.state=R.apply(s,{type:'discard',card:'6♥'})
   render();persist()
  })
  await p.reload()
  await p.evaluate(()=>{if(!state.lastChance)throw Error('last chance missing')})
  assert(await p.isDisabled('.felt>.back'))
  await p.waitForFunction(()=>el('announce').hidden)
  assert.match(await p.innerText('#status'),/น็อค/)
  await p.tap('#cards [data-card="6♥"]')
  assert(!await p.isVisible('#ok'))
  await p.tap('#pickupWin')
  await p.tap('#ok')
  await p.waitForFunction(()=>state.phase==='end')
  assert.deepEqual(await p.evaluate(()=>[state.winner,state.down,state.winningPickup.i]),[0,'8♣',3])
  assert.deepEqual(errors,[])
  console.log('Phone final pickup, reload, WIN review and knock passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
