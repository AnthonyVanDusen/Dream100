/* Keeps the app itself available with no signal. Network first, so updates arrive as soon as there is a connection. */
const V = 'dream100-26', BIG = 'dream100-atlas', FILES = ['./', 'index.html', 'app.css', 'config.js', 'engine.js', 'store.js', 'atlas.js', 'services.js', 'talk.js', 'map.js', 'cloud.js', 'repair.js', 'track.js', 'pics.js', 'sample.js', 'app.js', 'vendor/firebase/firebase-app-compat.js', 'vendor/firebase/firebase-auth-compat.js', 'vendor/firebase/firebase-firestore-compat.js', 'vendor/maplibre-gl.js', 'vendor/maplibre-gl.css', 'vendor/roboto-latin-wght-normal.woff2', 'vendor/roboto-slab-latin-wght-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x !== BIG).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // The map's own data is large and never changes within a version: kept on the device, older versions cleared
  if (u.pathname.includes('/atlas/')) { e.respondWith(caches.open(BIG).then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) { const k = n.clone(); c.keys().then(o => Promise.all(o.filter(x => new URL(x.url).pathname === u.pathname).map(x => c.delete(x)))).then(() => c.put(e.request, k)).catch(() => {}); } return n; })))); return; }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
