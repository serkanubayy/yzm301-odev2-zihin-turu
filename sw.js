const C = 'zihin-turu-1', F = ['./', 'index.html', 'style.css', 'js/app.js', 'js/engine.js', 'manifest.webmanifest', 'icon.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('zihin-turu-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Önce ağ: güncelleme hemen gelsin. Ağ yoksa önbellek.
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
