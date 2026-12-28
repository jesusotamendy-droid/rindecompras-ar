const CACHE_NAME = 'rc-ar-v1';
const ASSETS = [
  './',
  './index.html',
  './app.js',
  './security.js',
  './logic.js',
  './ui.js',
  './styles.css',
  './manifest.json',
  'https://cdn-icons-png.flaticon.com/512/2830/2830284.png'
];

// Install: Cache local assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
});

// Activate: Cleanup old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
});

// Fetch: Strategy - Cache First, then Network (for local assets)
// For API calls (dolarapi), we use Network First or Fallback to Cache
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Handle DolarApi specifically: Network First, fallback to cached rates if possible
  if (url.hostname === 'dolarapi.com') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const clonedRes = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clonedRes));
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Default: Cache First for assets
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
