/* النت أولاً عشان التحديثات توصل على طول، والكاش بس لو مفيش نت */
const CACHE='cup-v1';
const FILES=['./','manifest.json','icon-192.png','icon-512.png'];
const LIB='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.0/dist/umd/supabase.js';

self.addEventListener('install',e=>{
 self.skipWaiting();
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));
});
self.addEventListener('activate',e=>{
 /* بنمسح كاش الكأس القديم بس، عشان منلمسش أي موقع تاني على نفس الدومين */
 e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('cup-')&&k!=CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const r=e.request;
 /* بيانات Supabase والفانتازي مش بتتخزن خالص */
 if(r.method!='GET'||(!r.url.startsWith(self.registration.scope)&&r.url!=LIB))return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  try{
   const res=await fetch(r,r.url==LIB?{}:{cache:'no-cache'});
   if(res.ok||res.type=='opaque')await c.put(r,res.clone());
   return res;
  }catch(err){
   const hit=await c.match(r,{ignoreSearch:r.mode=='navigate'});
   if(hit)return hit;
   throw err;
  }
 })());
});
