const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(__dirname,'../../../../yahtzee')]}))
async function run(){
 const review=fs.readFileSync(process.argv[2],'utf8')
 const source=JSON.parse(review.match(/^const AFTER_DOC = (.*);$/m)[1])
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
  for(const locale of ['en','th']){
   const ctx=await browser.newContext({locale,offline:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
   const reference=await ctx.newPage(),app=await ctx.newPage()
   await reference.setContent(source)
   await reference.evaluate(locale=>postMessage({scene:'home',locale},'*'),locale)
   await reference.getByRole('heading',{name:'Dummy Club',exact:true}).waitFor()
   await reference.getByText(locale==='en'?'Play Together':'เล่นด้วยกัน (ห้องส่วนตัว)',{exact:false}).first().waitFor()
   await app.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href)
   const selectors=['.topBar','.heroLogoRow','.heroPlayerBar','.heroStats','.modeGrid','.modeCard:nth-child(1)','.modeCard:nth-child(2)','.modeCard:nth-child(3)','.quickRow']
   const measure=(page,prefix)=>page.evaluate(async({selectors,prefix})=>{
    await document.fonts.ready
    return selectors.map(s=>{
     const r=document.querySelector(prefix+s).getBoundingClientRect()
     return [r.x,r.y,r.width,r.height].map(Math.round)
    })
   },{selectors,prefix})
   const before=await measure(reference,''),after=await measure(app,'#clubHome ')
   for(const [i,rect] of after.entries()){
    assert(rect.every((v,j)=>Math.abs(v-before[i][j])<=1),locale+' '+selectors[i]+': '+rect+' vs '+before[i])
   }
   await app.click('#clubShop')
   const missing=await app.locator('#clubHome img').evaluateAll(async imgs=>{
    await Promise.all(imgs.map(img=>img.decode().catch(()=>{})))
    return imgs.filter(i=>!i.naturalWidth).map(i=>i.src.slice(-65))
   })
   assert.deepEqual(missing,[])
   console.log(locale+' 390×844: nine Home rectangles within 1px; Shop images decoded')
   await ctx.close()
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
