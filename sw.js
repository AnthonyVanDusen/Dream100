/* Keeps the app itself available with no signal. Network first, so updates arrive as soon as there is a connection. */
const V = 'dream100-24', FILES = ['./', 'index.html', 'app.css', 'config.js', 'engine.js', 'store.js', 'services.js', 'map.js', 'cloud.js', 'repair.js', 'track.js', 'pics.js', 'sample.js', 'app.js', 'vendor/firebase/firebase-app-compat.js', 'vendor/firebase/firebase-auth-compat.js', 'vendor/firebase/firebase-firestore-compat.js', 'vendor/maplibre-gl.js', 'vendor/maplibre-gl.css', 'vendor/roboto-latin-wght-normal.woff2', 'vendor/roboto-slab-latin-wght-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
