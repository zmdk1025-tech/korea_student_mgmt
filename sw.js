/* 수강생 관리 시스템 Service Worker */
var CACHE_NAME = 'sgs-v1';
var STATIC_ASSETS = [
  './',
  './student_mgmt.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(STATIC_ASSETS).catch(function(err) {
        console.warn('cache addAll failed:', err);
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(k) { return k !== CACHE_NAME; })
            .map(function(k) { return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function(event) {
  var url = event.request.url;
  // Supabase API, CDN 등은 캐싱하지 않고 네트워크로
  if (url.indexOf('supabase.co') !== -1 ||
      url.indexOf('cdn.jsdelivr.net') !== -1 ||
      url.indexOf('cdnjs.cloudflare.com') !== -1) {
    return;
  }
  // 정적 파일: 네트워크 우선, 실패 시 캐시 (Network-First)
  event.respondWith(
    fetch(event.request)
      .then(function(res) {
        if (res && res.status === 200 && event.request.method === 'GET') {
          var clone = res.clone();
          caches.open(CACHE_NAME).then(function(c) { c.put(event.request, clone); });
        }
        return res;
      })
      .catch(function() {
        return caches.match(event.request);
      })
  );
});
