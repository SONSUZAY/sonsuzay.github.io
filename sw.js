const CACHE_NAME = 'sonsuzay-v5.5-audio-gps-file';
const urlsToCache = [
  './',
  './index.html',
  './site_simge.png',
  './manifest.json',
  './guncellemeler.html',
  './play-uygulamalar/index.html',
  './hikayeler/index.html',
  './web-uygulamalar/index.html',
  './web-uygulamalar/',
  './web-uygulamalar/icons/player-192.png',
  './web-uygulamalar/icons/clock-192.png',
  './web-uygulamalar/icons/yildizay-192.png',
  './web-uygulamalar/icons/calculator-192.png',
  './web-uygulamalar/icons/notes-192.png',
  './web-uygulamalar/icons/colors-192.png',
  './web-uygulamalar/icons/device-192.png',
  './web-uygulamalar/icons/torch-192.png',
  './web-uygulamalar/icons/level-192.png',
  './web-uygulamalar/icons/compass-192.png',
  './web-uygulamalar/icons/qr-192.png',
  './web-uygulamalar/icons/gps-192.png',
  './web-uygulamalar/icons/recorder-192.png',
  './web-uygulamalar/icons/meter-192.png',
  './web-uygulamalar/icons/converter-192.png',
  './oyunlar-web/index.html'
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
    event.respondWith(fetch(event.request).catch(() => caches.open(CACHE_NAME).then(cache => cache.match(event.request)).then(response => response || Response.error())));
    return;
  }
  event.respondWith(caches.open(CACHE_NAME).then(cache => cache.match(event.request)).then(response => response || fetch(event.request)));
});
