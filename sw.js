// Сеть ждём не дольше 2,5 секунды: если интернет слабый или подвисает —
// сразу открываем сохранённую копию, а свежая версия тихо сохраняется в фоне.
const C='eda-v3';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
const WAIT=2500;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  const net=fetch(req).then(r=>{if(r&&r.ok){const k=r.clone();caches.open(C).then(c=>c.put(req,k))}return r});
  const saved=caches.match(req,{ignoreSearch:true}).then(r=>r||(req.mode==='navigate'?caches.match('./index.html'):undefined));
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(new Promise(resolve=>{
    let done=false;
    const give=r=>{if(!done&&r){done=true;resolve(r)}};
    const t=setTimeout(()=>saved.then(give),WAIT);
    net.then(r=>{clearTimeout(t);give(r)}).catch(()=>{clearTimeout(t);saved.then(r=>{if(!done){done=true;resolve(r||Response.error())}})});
  }));
});
