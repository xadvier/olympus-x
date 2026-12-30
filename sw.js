// Cache the app shell on GitHub Pages only. Never cache other apps on the same domain.
const PREFIX='olympus-x-', CACHE=PREFIX+'v0.4.3';
const paths=['./recovery.html','./checkin.js?v=041','./recovery.js?v=041','./recovery.css?v=041','./','./index.html','./styles.css?v=040','./plans.js?v=040','./guides.js?v=040','./focus.js?v=040','./daily.css?v=043','./daily.js?v=042','./diary.js?v=043','./notifications.js?v=043','./app.js?v=043','./olympus.webp','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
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
  url.hash='';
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
const messages=[
  ...[1,2,3,4].map(i=>['Calisthenics · Round '+i,'Time for push-ups and squats. Tap to log this round.','calisthenics']),
  ['Workout','Open today’s workout in Olympus X.','home'],
  ...['Breakfast','Lunch','Dinner'].map(name=>[name,'Tap to add your meal to the Food Log.','food']),
  ['Hydration','Take a moment for a water break.','home'],
  ['Recovery & sleep','Time to check in and wind down.','recovery'],
  ['Weekly review','See your progress and plan the week ahead.','progress'],
  ['Olympus X · Test','Lock Screen alerts are ready. Semper Melior.','calisthenics']
];
const targets={calisthenics:'./#calisthenics',home:'./',food:'./#food',recovery:'./recovery.html',progress:'./#progress'};
self.addEventListener('push',event=>{
  let slot;
  try{slot=event.data.json().slot}catch{}
  const [title,body,page]=Number.isInteger(slot)&&messages[slot]?messages[slot]:['Olympus X','Open Olympus X.','home'];
  event.waitUntil(self.registration.showNotification(title,{body,icon:'./icon-192.png',tag:'olympus-'+(Number.isInteger(slot)?slot:'alert'),data:{page}}));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const dest=event.notification.data?.page;
  const page=dest==='daily'?'calisthenics':Object.hasOwn(targets,dest)?dest:'home';
  event.waitUntil((async()=>{
    const scope=self.registration.scope;
    const url=new URL(targets[page],scope);
    const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const tab=tabs.find(t=>{
      const location=new URL(t.url),path=location.origin+location.pathname;
      return page==='recovery'?path===scope+'recovery.html':path===scope||path===scope+'index.html';
    });
    if(tab){
      await tab.focus();
      if(page!=='recovery')tab.postMessage({open:page});
    }else await self.clients.openWindow(url.href);
  })());
});
