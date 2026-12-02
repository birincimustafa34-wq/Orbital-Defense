const CACHE_NAME='orbital-defense-v6-6';
const CORE=['./','./index.html','./sw.js','./orbital-defense-v6-6.html','./orbital-defense-v6-4.html'];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE_NAME);
    await cache.addAll(CORE);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith('orbital-defense-')&&key!==CACHE_NAME).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    if(request.mode!=='navigate'){
      const cached=await cache.match(request);
      if(cached)return cached;
    }
    try{
      const fresh=await fetch(request);
      if(fresh&&fresh.ok)await cache.put(request,fresh.clone());
      return fresh;
    }catch(error){
      const cached=await cache.match(request);
      if(cached)return cached;
      if(request.mode==='navigate'){
        const game=await cache.match('./orbital-defense-v6-6.html');
        if(game)return game;
        const shell=await cache.match('./index.html');
        if(shell)return shell;
      }
      return new Response('Offline resource unavailable',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
    }
  })());
});
