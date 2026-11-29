/* Sangeet Corner service worker: app shell cache.
   HTML is network-first (updates show whenever online), other shell files cache-first.
   YouTube, Google Fonts and every other cross-origin request are never touched. */
const VERSION='sc-shell-v1';
const SHELL=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(VERSION).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('sc-shell-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  let url;try{url=new URL(req.url)}catch(err){return}
  if(url.origin!==self.location.origin)return; /* YouTube, fonts, anything external: straight to network */
  const isHTML=req.mode==='navigate'||(req.headers.get('accept')||'').includes('text/html');
  if(isHTML){
    e.respondWith(fetch(req).then(res=>{
      if(res&&res.ok){const copy=res.clone();caches.open(VERSION).then(c=>c.put(req,copy)).catch(()=>{})}
      return res;
    }).catch(()=>caches.match(req).then(r=>r||caches.match('index.html')).then(r=>r||caches.match('./'))));
    return;
  }
  const inShell=SHELL.some(s=>s!=='./'&&url.pathname.endsWith('/'+s));
  if(!inShell)return; /* scripts and data stay network-only so feature updates are never stale */
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{
    if(res&&res.ok){const copy=res.clone();caches.open(VERSION).then(c=>c.put(req,copy)).catch(()=>{})}
    return res;
  })));
});
