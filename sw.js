const root=new URL('./',self.registration.scope)
const prefix='dummy-solo:'+root.pathname+':',name=prefix+'6b4f584460424f'
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(name)
 await cache.add(new Request(new URL('index.html',root),{cache:'reload'}))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==name)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method==='GET'&&url.origin===root.origin&&[root.pathname,root.pathname+'index.html'].includes(url.pathname)){
  e.respondWith(caches.open(name).then(c=>c.match(new URL('index.html',root))).then(hit=>hit||fetch(e.request)))
 }
})
