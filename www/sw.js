/* Nido – service worker: funziona anche offline una volta installata */
const CACHE = 'nido-v4';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'css/app.css',
  'js/firebase-config.js', 'js/data.js', 'js/store.js', 'js/music.js', 'js/ui.js', 'js/decor.js', 'js/pets.js', 'js/house.js', 'js/screens.js', 'js/notify.js', 'js/app.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;            // Firebase e altri servizi passano diretti
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
