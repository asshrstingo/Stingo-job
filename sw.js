/* Ayoubi Timesheet PWA Service Worker (ES5) */
var CACHE_NAME = 'ayoubi-timesheet-cache-v3-1';
var ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './sw.js',
  './offline.html',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon-180.png'
];

self.addEventListener('install', function(event){
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){ return cache.addAll(ASSETS); }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ if(k !== CACHE_NAME){ return caches.delete(k); } }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(event){
  var req = event.request;
  event.respondWith(
    caches.match(req).then(function(res){
      if(res) return res;
      return fetch(req).then(function(netRes){
        var respClone = netRes.clone();
        caches.open(CACHE_NAME).then(function(cache){ cache.put(req, respClone); });
        return netRes;
      }).catch(function(){ return caches.match('./offline.html'); });
    })
  );
});
