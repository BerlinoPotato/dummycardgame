const assert=require('node:assert/strict')
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),process.cwd()+'/../yahtzee']}))
async function check(){
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
  const live=process.argv.includes('--live')
  const ctx=await browser.newContext({offline:!live,viewport:{width:390,height:844}})
  const p=await ctx.newPage()
  await p.goto(live?'https://berlinopotato.github.io/dummycardgame/':require('node:url').pathToFileURL(process.cwd()+'/index.html').href)
  if(live){await p.waitForFunction(()=>navigator.serviceWorker.controller);await ctx.setOffline(true);await p.reload()}
  const simulate=async winning=>p.evaluate(function(winning){
 for(const d of document.querySelectorAll('dialog[open]'))d.close();
 schedule=()=>{};persist=()=>{};sound=false;clearTimeout(timer);clear();main.style.visibility='';data.locale='th';aliases=['Beee','สาลี่','วานร','ลั่นทม'];
 let s=R.deal(R.deck,null,3,R.scoring.sharedDefaults);
 s.seat=3;s.phase='play';s.turn=12;
 s.hands=[['4♣','5♣','10♠','9♠','7♣'],['3♦','K♥'],['8♥','9♥'],['3♣','5♦']];
 s.groups=[['9♣','10♣','J♣'],['J♠','Q♠','K♠']].map(cards=>({opener:0,owners:cards.map(()=>0),cards}));
 s.discard=['4♠'];s.head=s.discard[0];
 const used=[...s.hands.flat(),...s.groups.flatMap(g=>g.cards),...s.discard];
 s.stock=R.deck.filter(c=>!used.includes(c)&&c!=='6♣');s.stock.push('6♣');
 data.recording={round:s.round,dealer:s.dealer,order:s.order||[0,1,2,3],remaining:s.stock.length,hands:structuredClone(s.hands),discard:[...s.discard],steps:[]};
 function play(move){const next=R.apply(s,move);Replay.record(data,s,move,next);s=next}
 play({type:'discard',card:'3♣'});
 if(winning)play({type:'take',index:1,cards:['3♣','4♣','5♣']});
 else{play({type:'draw'});play({type:'meld',cards:['4♣','5♣','6♣']})}
 play({type:'add',card:'10♠',index:1});play({type:'add',card:'9♠',index:1});play({type:'knock'});
 state=s;data.state=state;data.history=[];render();
 document.getElementById('endReview')?.remove();winningTable();
 },winning)
  await simulate(true)
  const expected=['3♣','4♣','5♣','10♠','9♠','7♣']
  assert.deepEqual(await p.locator('#winningPlay .exposed img').evaluateAll(images=>images.map(img=>img.alt)),expected)
  assert.deepEqual(await p.locator('#winningPlay .discardCause').allTextContents(),['ลั่นทม ทิ้งโง่ 3♣'])
  const parkDeck=id=>p.evaluate(id=>{
   const r=el(id).getBoundingClientRect(),table=main.getBoundingClientRect(),deck=document.querySelector('.back')
   stockPosition=[(r.left+r.width/2-deck.offsetWidth/2-table.left)/(table.width-deck.offsetWidth-2),
    (r.top+r.height/2-deck.offsetHeight/2-table.top)/(table.height-deck.offsetHeight-5)]
   restoreStockPosition()
  },id)
  const reaches=id=>p.locator('#'+id).evaluate(button=>{
   const r=button.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
   const deck=document.querySelector('.back').getBoundingClientRect()
   return x>=deck.left&&x<=deck.right&&y>=deck.top&&y<=deck.bottom&&button.contains(document.elementFromPoint(x,y))
  })
  await parkDeck('toChart')
  assert(await reaches('toChart'),'Summary receives taps even when the deck moves after the popup opens')
  await p.evaluate(()=>{el('endReview').remove();restoreStockPosition();winningTable()})
  assert(await reaches('toChart'),'Summary receives taps when the deck was already floating')
  await p.click('#inspect');await p.click('#inspect')
  await p.click('#toChart')
  assert.equal(await p.locator('#results .discardCause').textContent(),'ลั่นทม ทิ้งโง่ 3♣ ให้Beeeเก็บไปน็อค')
  await simulate(false)
  assert.equal(await p.locator('#winningPlay .discardCause').count(),0)
  await parkDeck('goNext')
  assert(await reaches('goNext'))
  await p.click('#goNext')
  assert.equal(await p.locator('#endReview').count(),0)
  console.log('First win notice, all six cards, full summary and ordinary win passed')
 }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
