const CACHE='travel-wallet-v3';
const PDF_PARTS=['./wallet-pdf-00.part','./wallet-pdf-01.part','./wallet-pdf-02.part'];
const WORKER_PARTS=['./wallet-worker-00.part','./wallet-worker-01.part','./wallet-worker-02.part','./wallet-worker-03.part','./wallet-worker-04.part','./wallet-worker-05.part'];
const ASSETS=['./index.html','./wallet.html','./wallet.css','./wallet-v2.js','./zxing.min.js','./presets/island.jpg','./presets/flight.jpg','./presets/cruise.jpg','./presets/mountains.jpg','./presets/city.jpg','./presets/road.jpg',...PDF_PARTS,...WORKER_PARTS];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('travel-wallet-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
async function moduleResponse(parts){
 const cache=await caches.open(CACHE);
 const bytes=await Promise.all(parts.map(async p=>{const r=await cache.match(p)||await fetch(p);if(!r.ok)throw Error('Missing library part');return r.arrayBuffer();}));
 return new Response(new Blob(bytes,{type:'text/javascript'}),{headers:{'Content-Type':'text/javascript; charset=utf-8','X-Content-Type-Options':'nosniff'}});
}
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url),scope=new URL(self.registration.scope);
 if(u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const relative=u.pathname.slice(scope.pathname.length);
 if(relative==='pdf.min.mjs'||relative==='pdf.worker.min.mjs'){e.respondWith(moduleResponse(relative==='pdf.min.mjs'?PDF_PARTS:WORKER_PARTS));return;}
 if(!ASSETS.includes('./'+relative)&&relative!=='')return;
 if(e.request.mode==='navigate'){
 const key=relative===''?'./index.html':'./'+relative;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const clone=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(key,clone)));}return r;}).catch(()=>caches.match(key)));return;
 }
 e.respondWith(caches.match(e.request,{ignoreSearch:false}).then(r=>r||fetch(e.request)));
});
