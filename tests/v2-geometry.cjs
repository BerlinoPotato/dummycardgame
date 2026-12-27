const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path')
const assert=require('node:assert/strict'),fs=require('node:fs')
const bounds=(el)=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)}
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await browser.newPage({offline:true,viewport:{width:390,height:844}})
 const url=file=>pathToFileURL(path.resolve(file)).href
 const filename='docs/superpowers/specs/2026-12-25-mobile-redesign.html'
 const review=process.argv[2]||[filename,path.join('../..',filename)].find(fs.existsSync)
 assert(review,'Pass the path to the approved offline redesign HTML')
 await p.goto(url(review))
 await p.locator('#frameAfter').evaluate(e=>{e.style.setProperty('width','390px','important');e.style.setProperty('height','844px','important');e.style.setProperty('max-width','none','important')})
 const f=await p.locator('#frameAfter').contentFrame()
 const approved={}
 const read=async(scope,selectors)=>{const out={};for(const s of selectors){const e=scope.locator(s).first();if(await e.count())out[s]=await e.evaluate(bounds)}return out}
 for(const [scene,selectors] of Object.entries({draw:['.tableHud','.oppCard','.drawPlaceholder','.drawTableDeck','.drawMyZone','.actionDock'],summary:['.winHeroCard','.netChartCard','.softCard','.bottomActions','.circAct'],history:['.topBar','.softCard','.tabBar','.bottomActions'],replay:['.tableHud','.opponentsRow','.handArea','.actionDock']})){
 await p.evaluate(s=>{state.lang='en';state.winType='points';state.scene=s;syncFrames()},scene);await f.locator(selectors.find(s=>s!=='.tableHud'||scene==='draw')).first().waitFor()
 approved[scene]=await read(f,selectors);console.log('approved '+scene,approved[scene])
 }
 await p.goto(url('index.html'))
 await p.evaluate(()=>openingDraw(R.scoring.sharedDefaults,true))
 const draw=await read(p,['#opening header','#drawSeats section','.drawFace','#drawStock','#drawMine','#opening footer'])
 console.log('built draw',draw)
 assert.deepEqual(draw['#opening header'],approved.draw['.tableHud'])
 assert.deepEqual(draw['#drawMine'],approved.draw['.drawMyZone'])
 assert.deepEqual(draw['#opening footer'],approved.draw['.actionDock'])
 assert.deepEqual(draw['.drawFace'].slice(1),approved.draw['.drawPlaceholder'].slice(1))
 assert.deepEqual(draw['#drawStock'].slice(2),approved.draw['.drawTableDeck'].slice(2))
 assert(Math.abs(draw['#drawStock'][1]-approved.draw['.drawTableDeck'][1])<=5)
 await p.evaluate(()=>{el('opening').close();leaveClub();Session.start(data,R.deck,0,R.scoring.sharedDefaults,tableSeats.map(name));state=data.state
 while(state.phase!=='end'){const prior=state,move=choose(R.view(prior,prior.seat));state=data.state=R.apply(prior,move);Replay.record(data,prior,move,state)}
 Session.save(store,data);tableResults()})
 const summary=await read(p,['#results>h2','.resultHero','.resultWinner','#netChart','#netChart .netTrack','.balance','#results>.buttons'])
 console.log('built summary',summary)
 assert.deepEqual(summary['.resultHero'].slice(0,3),approved.summary['.winHeroCard'].slice(0,3))
 assert.equal(summary['#netChart'][2],approved.summary['.netChartCard'][2])
 assert.equal(summary['#results>.buttons'][1],approved.draw['.actionDock'][1])
 await p.locator('#history').click()
 const history=await read(p,['#results>h2','.historyTabs','.standingsReview','.historyHand']);console.log('built history',history)
 assert.deepEqual(history['#results>h2'],approved.history['.topBar'])
 await p.locator('#hand1').click();await p.locator('#replay').click()
 console.log('built replay',await read(p,['.playbackTitle','#replaySeats','#replayHand','.playbackBar']))
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
