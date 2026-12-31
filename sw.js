const CACHE = "rindecompras-ar-v4";
const ASSETS = ['./', 'index.html', 'app.js', 'security.js', 'sw.js', 'ESTADO_PROYECTO.md', 'styles.css', 'manifest.json', 'icon-192.png', 'logic.js', 'ui.js', 'icon-512.png', 'favicon.ico', 'wrangler.jsonc', 'apple-touch-icon.png'];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => { if (e.request.method !== "GET") return; e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).catch(() => caches.match("./index.html")))); });