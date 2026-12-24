// Prima dalla cache (parte subito, anche offline), poi aggiorna in sottofondo: le novità si vedono alla riapertura.
const CACHE = 'delia-v2';
const FILES = ['./','index.html','manifest.webmanifest','js/comune.js','js/zip.js','js/popit.js','js/verdure.js','js/bebe.js','js/cucina.js','js/bagnetto.js','js/pannolino.js','js/passeggiata.js','js/nanna.js','js/avvio.js','icons/icon.svg','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('delia-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit = await c.match(e.request,{ignoreSearch:true});
    const net = fetch(e.request,{cache:'no-cache'}).then(r=>{ if(r.ok) c.put(e.request,r.clone()); return r; });
    if(hit){ e.waitUntil(net.catch(()=>{})); return hit; }
    return net;
  }));
});
