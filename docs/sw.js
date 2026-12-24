// 인터넷이 되면 항상 최신 항목, 안 되면 마지막으로 받은 항목을 쓴다. 점주가 적은 금액은 여기서 다루지 않는다
const C='sonik-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','calc.js','items.json'])).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const key=e.request.url.split(/[?#]/)[0];
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(k=>k.put(key,c)))}return r}).catch(()=>caches.open(C).then(k=>k.match(key)).then(r=>r||Response.error())));
});
