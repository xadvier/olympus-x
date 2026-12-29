// Cache the app shell on GitHub Pages only. Never cache other apps on the same domain.
const PREFIX='olympus-x-', CACHE=PREFIX+'v0.4.2';
const paths=['./recovery.html','./checkin.js?v=041','./recovery.js?v=041','./recovery.css?v=041','./','./index.html','./styles.css?v=040','./plans.js?v=040','./guides.js?v=040','./focus.js?v=040','./daily.css?v=042','./daily.js?v=042','./diary.js?v=042','./app.js?v=042','./olympus.webp','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const urls=paths.map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(req.mode==='navigate')url.search='';
  if(!urls.includes(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const res=await fetch(req);
      if(res.ok&&!res.redirected)await cache.put(url.href,res.clone()).catch(()=>{});
      return res;
    }catch{
      return await cache.match(url.href)||Response.error();
    }
  })());
});
self.addEventListener('notificationclick',event=>{
  if(event.notification.data?.page!=='daily')return;
  event.notification.close();
  event.waitUntil((async()=>{
    const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const tab=tabs.find(t=>{
      const url=new URL(t.url);
      return url.origin+url.pathname===self.registration.scope||url.origin+url.pathname===self.registration.scope+'index.html';
    });
    if(tab){
      await tab.focus();
      tab.postMessage({open:'calisthenics'});
    }else await self.clients.openWindow(new URL('./#calisthenics',self.registration.scope).href);
  })());
});
