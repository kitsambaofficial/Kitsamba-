/* KITSAMBA AI is an independent origin and PWA.
   Only public UI files are cached. Auth sessions, chats, Gemini requests,
   Supabase data and /api/* responses are NEVER cached here. */
const CACHE="kitsamba-ai-shell-v1";
const CORE=["/","/assets/kitsamba-ai-mark.svg","/assets/kitsamba-ai-app-192.png","/assets/kitsamba-ai-app-512.png","/assets/kitsamba-ai.webmanifest"];
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(CACHE)
    .then(cache=>Promise.allSettled(CORE.map(file=>cache.add(file))))
    .then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys
    .filter(key=>key.startsWith("kitsamba-ai-shell-")&&key!==CACHE)
    .map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=="GET"||url.origin!==self.location.origin)return;
  if(url.pathname.startsWith("/api/")||url.pathname==="/ai-sw.js")return;
  if(request.mode==="navigate"){
    event.respondWith(fetch(request).catch(()=>caches.match("/")||Response.error()));
    return;
  }
  if(CORE.includes(url.pathname)){
    event.respondWith(fetch(request).then(response=>{
      if(response.ok){
        const copy=response.clone();
        event.waitUntil(caches.open(CACHE).then(cache=>cache.put(request,copy)));
      }
      return response;
    }).catch(()=>caches.match(request)));
  }
});
