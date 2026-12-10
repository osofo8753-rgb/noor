const SHELL = 'noor-shell-0e746da4b0';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-512-maskable.png'];
self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(SHELL).then(function(c){
    return c.addAll(CORE).then(function(){
      return c.add(new Request('./quran.json', {cache:'reload'})).catch(function(){});
    }).then(function(){
      return c.add(new Request('./stories.json', {cache:'reload'})).catch(function(){});
    }).then(function(){
      return c.add(new Request('./audio/manifest.json', {cache:'reload'})).catch(function(){});
    });
  }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.map(function(k){ return (k===SHELL || k.indexOf('noor-dl-')===0) ? null : caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var u = new URL(e.request.url);
  if(u.origin !== location.origin) return;
  if(e.request.method !== 'GET') return;
  if(/\.m4a$/i.test(u.pathname)) return;   // narration audio is kept in IndexedDB, not the cache
  if(e.request.mode === 'navigate'){
    e.respondWith(fetch(e.request, {cache:'reload'}).then(function(r){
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
