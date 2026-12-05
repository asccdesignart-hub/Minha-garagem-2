const CACHE='minha-garagem-v22-generic-silhouettes';
const LOGOS=['volkswagen','chevrolet','fiat','ford','honda','toyota','hyundai','jeep','nissan','renault','bmw','mercedes','audi','mitsubishi','peugeot','citroen','byd','kia','chery','suzuki'];
const CORE=['./','./index.html','./styles.css','./app.js','./manifest.json','./icons/icon-192.png','./icons/icon-512.png',...LOGOS.map(x=>`./logos/${x}.svg`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);if(u.origin===location.origin)e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return res}).catch(()=>caches.match('./index.html'))))});
