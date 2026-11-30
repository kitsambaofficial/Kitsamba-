/* KITSAMBA Official PWA - cache only public static files. No user/private/AI data. */
const SHELL="kitsamba-official-shell-v2";
const CORE=["/","/index.html","/favicon.png","/assets/site.css","/assets/site.js","/assets/kitsamba-app-192.png","/assets/kitsamba-app-512.png"];
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(SHELL).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("kitsamba-official-shell-")&&k!==SHELL).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
  const req=event.request;
  if(req.method!=="GET"||req.mode==="no-cors"||!req.url.startsWith(self.location.origin+"/"))return;
  const url=new URL(req.url);
  if(url.pathname.startsWith("/api/")||url.pathname==="/ai.html"||url.pathname==="/sw.js")return;
  if(req.mode==="navigate"){
    event.respondWith(fetch(req).catch(()=>caches.match(req).then(hit=>hit||caches.match("/"))));
    return;
  }
  if(CORE.includes(url.pathname)){
    // Network first keeps live website updates visible after installation;
    // cached public files remain available when the connection drops.
    event.respondWith(fetch(req).then(response=>{
      if(response.ok){const copy=response.clone();event.waitUntil(caches.open(SHELL).then(cache=>cache.put(req,copy)));}
      return response;
    }).catch(()=>caches.match(req)));
  }
});
