const CACHE='sultan-v1';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
const CDN=['https://www.gstatic.com/firebasejs/10.13.0/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.13.0/firebase-auth-compat.js','https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore-compat.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{
  await c.addAll(CORE);
  await Promise.allSettled(CDN.map(u=>c.add(u)));
  await self.skipWaiting();
})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sultan-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  const own=u.origin===location.origin;
  if(!own&&!/(^|\.)(gstatic\.com|fonts\.googleapis\.com)$/.test(u.hostname))return;
  e.respondWith(fetch(r).then(res=>{
    if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy));}
    return res;
  }).catch(()=>caches.match(r,{ignoreSearch:own}).then(m=>m||(r.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
