// PurenetX service worker — offline experience
// Online: every page and file comes straight from the network (always the newest version).
// Offline: any page you open shows the PurenetX offline page ("Pixels or context?" game).
const VERSION = 'purenetx-v2';
const OFFLINE = '/offline';
const CORE = [OFFLINE, '/favicon.svg'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION).then((c) =>
      Promise.all(CORE.map((u) =>
        fetch(new Request(u, { cache: 'reload' }))
          .then((r) => { if (r.ok && !r.redirected) return c.put(u, r); })
          .catch(() => {})
      ))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('purenetx-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.mode !== 'navigate') return; // only page loads are handled
  if (new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).catch(() => caches.match(OFFLINE))
  );
});
