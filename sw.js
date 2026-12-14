// Deixa o app instalável e abrindo mesmo sem internet.
// Sempre tenta a versão nova da internet primeiro; só usa a cópia guardada se estiver offline.
const CACHE="financeiro-v2";
const BASE=["./","index.html","style.css","app.js","firebase-config.js","manifest.webmanifest","icone-192.png","icone-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(BASE)).catch(()=>{}));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 const cdn=/cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com/.test(u.hostname);
 if(u.origin!==location.origin&&!cdn)return; // Firebase e outros: sem interferir
 e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):undefined))))});
