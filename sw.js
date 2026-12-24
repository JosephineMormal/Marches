/* Service worker : rend l'outil installable et l'ouvre même hors connexion.
   Les fichiers de l'outil sont servis depuis le réseau quand c'est possible, sinon depuis le cache.
   Les données passent par Firebase, qui gère son propre cache hors ligne. */
const CACHE = 'marches-v5';
const FILES = ['./', 'index.html', 'core.js', 'app.js', 'firebase-config.js', 'seed-data.js', 'manifest.json',
  'lib/firebase-app-compat.js', 'lib/firebase-auth-compat.js', 'lib/firebase-firestore-compat.js',
  'icons/icon-192.png', 'icons/icon-512.png',
  'fonts/manrope-latin-wght-normal.woff2', 'fonts/manrope-latin-ext-wght-normal.woff2'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
