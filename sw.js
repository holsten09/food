// Офлайн-работа как в «Финансах»: приложение открывается сразу из памяти телефона,
// а свежая версия тихо скачивается в фоне и появится при следующем открытии.
// При обновлении приложения меняется номер версии ниже.
const C='eda-v4';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  const update=fetch(req,{cache:'no-cache'}).then(r=>{if(r&&r.ok){const k=r.clone();caches.open(C).then(c=>c.put(req,k))}return r});
  e.waitUntil(update.catch(()=>{}));
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||(req.mode==='navigate'?caches.match('./index.html'):null)).then(hit=>hit||update).catch(()=>caches.match('./index.html')));
});
