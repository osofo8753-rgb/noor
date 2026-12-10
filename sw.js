const SHELL = 'noor-shell-2839676073';
const CORE = ['./', './index.html', './manifest.webmanifest', './adhan.mp3', './icon-192.png', './icon-512.png'];
self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(SHELL).then(function(c){
    return c.addAll(CORE).then(function(){
      return c.add(new Request('./quran.json', {cache:'reload'})).catch(function(){});
    });
  }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ return (k===SHELL || k==='noor-quran-v1') ? null : caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var u = new URL(e.request.url);
  if(u.origin !== location.origin) return;
  if(e.request.method !== 'GET') return;
  if(e.request.mode === 'navigate'){
    e.respondWith(fetch(e.request).then(function(r){
      var cp = r.clone();
      caches.open(SHELL).then(function(c){ c.put('./index.html', cp); });
      return r;
    }).catch(function(){ return caches.match('./index.html'); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(hit){
    if(hit) return hit;
    return fetch(e.request).then(function(r){
      var cp = r.clone();
      caches.open(SHELL).then(function(c){ c.put(e.request, cp); });
      return r;
    });
  }));
});
