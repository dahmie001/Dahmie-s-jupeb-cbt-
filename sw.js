const V='dahmie-cbt-v7';
const SMALL=['./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SMALL).then(()=>c.add('./index.html')).then(()=>c.add('./study.js'))).catch(()=>{}).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(r.mode==='navigate'){
  /* open instantly from the saved copy, and quietly refresh it in the background so updates arrive on the next visit */
  e.respondWith(caches.open(V).then(c=>c.match('./index.html').then(hit=>{
   const net=fetch('./index.html',{cache:'no-cache'}).then(n=>{if(n&&n.ok)c.put('./index.html',n.clone());return n;}).catch(()=>null);
   if(hit){e.waitUntil(net);return hit;}
   return net.then(n=>n||fetch(r));
  })));return;
 }
 if(u.origin===location.origin&&/\/study\.js$/.test(u.pathname)){
  /* Study Centre file: saved copy first, refreshed quietly for next time */
  e.respondWith(caches.open(V).then(c=>c.match('./study.js').then(hit=>{
   const net=fetch('./study.js',{cache:'no-cache'}).then(n=>{if(n&&n.ok)c.put('./study.js',n.clone());return n;}).catch(()=>null);
   if(hit){e.waitUntil(net);return hit;}
   return net.then(n=>n||fetch(r));
  })));return;
 }
 if(u.origin===location.origin&&/\/y22pdfs\.js$/.test(u.pathname)){
  /* 2022 papers: downloaded only when first opened, then kept for offline use */
  e.respondWith(caches.open(V).then(c=>c.match('./y22pdfs.js').then(hit=>hit||fetch(r).then(n=>{if(n&&n.ok)c.put('./y22pdfs.js',n.clone());return n;}))));return;
 }
 if(u.origin===location.origin&&/\/theory-data\.js$/.test(u.pathname)){
  /* Theory and essay papers: newest copy when online, saved copy when offline */
  e.respondWith(caches.open(V).then(c=>fetch('./theory-data.js',{cache:'no-cache'}).then(n=>{if(n&&n.ok)c.put('./theory-data.js',n.clone());return n;}).catch(()=>c.match('./theory-data.js').then(h=>h||Response.error()))));return;
 }
 if(u.origin!==location.origin)return;
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(c=>c||fetch(r)));
});
