const CACHE_NAME = 'sonsuzay-v5.1-yildizay-v19';
const urlsToCache = [
  './',
  './index.html',
  './site_simge.png',
  './manifest.json',
  './guncellemeler.html',
  './play-uygulamalar/index.html',
  './hikayeler/index.html',
  './web-uygulamalar/index.html',
  './oyunlar-web/index.html',
  './yildizay-web/index.html',
  './yildizay-web/',
  './yildizay-web/style.css?v=19',
  './yildizay-web/zeka.js?v=19',
  './yildizay-web/motor.js?v=19'
];

// Servis işçisi yüklendiğinde
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('Yeni Sistem Önbelleğe Alınıyor...');
      return cache.addAll(urlsToCache.map(url => new Request(url, {cache: 'reload'})));
    }).then(() => self.skipWaiting())
  );
});

// Yeni versiyon aktif edildiğinde eski önbelleği temizle
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName.startsWith('sonsuzay-') && cacheName !== CACHE_NAME) {
            console.log('Eski önbellek temizleniyor:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// İstekleri karşıla (Önce önbellek, yoksa ağ)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match(event.request).then(response => response || Response.error())));
    return;
  }
  event.respondWith(caches.match(event.request).then(response => response || fetch(event.request)));
});
