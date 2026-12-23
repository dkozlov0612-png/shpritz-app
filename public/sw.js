// Сначала сеть, без интернета последняя сохранённая версия
const C='shpritz-4';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','app.js','parse.js','advisor.js','i18n.js','store.js','auth.js','privacy.js','data/catalog.json','data/settings.json','data/lockers-lv.json','data/notes.json'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const net=()=>fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r});
 e.respondWith(/^\/(photos|thumbs)\//.test(u.pathname)?caches.match(e.request).then(m=>m||net()):net().catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||Response.error())))});
