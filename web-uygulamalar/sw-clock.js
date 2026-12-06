/* Zaman Araçları — 1.1.0. Increase version when app files change. */
const PREFIX="say-app:clock:";
const CACHE=PREFIX+"1.1.0";
const START="/web-uygulamalar/saat.html";
const ASSETS=["/web-uygulamalar/saat.html","/web-uygulamalar/saat.webmanifest","/web-uygulamalar/clock-alarms.js?v=1.1.0","/web-uygulamalar/pwa-app.js?v=1","/web-uygulamalar/icons/clock-192.png","/web-uygulamalar/icons/clock-512.png"];
const abs=p=>new URL(p,self.location.origin).href;
const allowed=new Set(ASSETS.map(abs));
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(p=>new Request(abs(p),{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
 const r=event.request,u=new URL(r.url);
 if(r.method!=="GET"||u.origin!==self.location.origin)return;
 if(r.mode==="navigate"){
   if(u.pathname!==START)return;
   event.respondWith(fetch(r).then(res=>{if(!res.ok)throw Error("navigation");return res;}).catch(async()=>{const c=await caches.open(CACHE);return await c.match(abs(START))||Response.error();}));
 }else if(allowed.has(u.href)){
   event.respondWith(caches.open(CACHE).then(async c=>await c.match(r)||fetch(r)));
 }
});
