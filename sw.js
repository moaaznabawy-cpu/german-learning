var CACHE = 'german-learning-v7';
var FILES = ['./', './index.html', './German-Learning-App-v7.html', './manifest.webmanifest', './German-Learning-App-Icon-192.png', './German-Learning-App-Icon-512.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }));
  self.skipWaiting();
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k.indexOf('german-learning-') === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(function(hit){
    return hit || fetch(e.request).then(function(resp){
      if (resp && resp.ok && new URL(e.request.url).origin === location.origin) {
        var copy = resp.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
      }
      return resp;
    }).catch(function(){ return caches.match('./index.html'); });
  }));
});
