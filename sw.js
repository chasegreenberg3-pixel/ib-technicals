// Always takes the newest version when there is a connection. Falls back to the last copy when there is none.
const BOX = 'ib-technicals';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const box = await caches.open(BOX);
    try {
      const r = await fetch(e.request);
      if (r.ok || r.type === 'opaque') box.put(e.request, r.clone());
      return r;
    } catch (err) {
      const old = await box.match(e.request, { ignoreSearch: e.request.mode === 'navigate' });
      if (old) return old;
      throw err;
    }
  })());
});
