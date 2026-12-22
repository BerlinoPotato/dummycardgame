const root=new URL('./',self.registration.scope)
const files=['index.html',...["manifest.webmanifest","icons/icon-16.png","icons/icon-32.png","icons/icon-48.png","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png"]].map(path=>new URL(path,root))
const prefix='dummy-solo:'+root.pathname+':',name=prefix+'007417ee01a62a'
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(name)
 await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==name)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==root.origin)return
 const file=url.pathname===root.pathname?files[0]:files.find(f=>f.pathname===url.pathname)
 if(file){
  e.respondWith(caches.open(name).then(c=>c.match(file)).then(hit=>hit||fetch(e.request)))
 }
})
