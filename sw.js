const CACHE_NAME='orbital-defense-v6-shell';
const PACKAGE_FILES=Array.from({length:7},(_,i)=>'./orbital-defense-v6-0-'+i+'.txt');
const CORE_FILES=['./','./index.html','./sw.js',...PACKAGE_FILES];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE_NAME);
    await cache.addAll(CORE_FILES);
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
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    const isNavigation=event.request.mode==='navigate';
    if(!isNavigation){
      const cached=await cache.match(event.request);
      if(cached)return cached;
    }
    try{
      const fresh=await fetch(event.request);
      if(fresh&&fresh.ok)await cache.put(event.request,fresh.clone());
      return fresh;
    }catch(error){
      const cached=await cache.match(event.request);
      if(cached)return cached;
      if(isNavigation){const shell=await cache.match('./index.html');if(shell)return shell;}
      return new Response('Offline resource unavailable',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
    }
  })());
});
