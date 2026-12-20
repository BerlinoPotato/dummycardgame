const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),vm=require('node:vm')
const html=fs.readFileSync('index.html','utf8')
const sizes=[16,32,48,180,192,512]
const icon=size=>'icons/icon-'+size+'.png'

test('a standalone HTML copy carries the 32px favicon',()=>{
 const data=html.match(/data:image\/png;base64,([^"']+)/)
 assert.ok(data,'missing embedded PNG')
 assert.deepEqual(Buffer.from(data[1],'base64'),fs.readFileSync(icon(32)))
})

test('hosted icons resolve under the game directory and support alpha',()=>{
 assert.ok(html.includes('href="manifest.webmanifest"'))
 const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest'))
 for(const n of sizes){
  if(n<=180)assert.ok(html.includes('href="'+icon(n)+'"'))
  else assert.ok(manifest.icons.some(i=>i.src===icon(n)&&i.sizes===n+'x'+n&&i.type==='image/png'))
  const png=fs.readFileSync(icon(n))
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),png[25]],[n,n,6])
 }
})

test('installed worker serves icons and manifest offline within its scope',async()=>{
 const scope='https://example.org/dummy/',handlers={},files=new Map()
 const self={registration:{scope},addEventListener:(k,f)=>handlers[k]=f,skipWaiting(){}}
 const cache={addAll:async requests=>{
  for(const r of requests)files.set(r.url,fs.readFileSync(r.url.slice(scope.length)))
 },match:url=>files.get(String(url))}
 cache.add=r=>cache.addAll([r])
 vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{self,caches:{open:async()=>cache},URL,Request})
 let installed
 handlers.install({waitUntil:p=>installed=p})
 await installed
 for(const path of ['manifest.webmanifest',...sizes.map(icon),'index.html','']){
  let result
  handlers.fetch({request:new Request(scope+path),respondWith:p=>result=p})
  assert.ok(result,path+' bypasses cache')
  assert.deepEqual(await result,fs.readFileSync(path||'index.html'))
 }
})
