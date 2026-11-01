// PurenetX service worker — offline support
// Pages: network first (always fresh when online), saved copy when offline,
// branded offline page if the page was never saved.
// Files (css/js/images/json): network first too, saved copy when offline.
const VERSION = 'purenetx-v1';
const OFFLINE = '/offline';
const CORE = [
  '/', '/why-context', '/technology', '/who-we-build-for', '/research',
  '/current-status', '/future-roadmap', '/company', '/blog', '/contact',
  OFFLINE, '/styles.css', '/main.js', '/favicon.svg', '/prototype-demo.jpg',
  '/content/status.json', '/content/posts.json'
];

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

// /index.html -> /, /page.html -> /page (matches Vercel cleanUrls)
function key(url) {
  let p = url.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
  if (p.length > 1) p = p.replace(/\/$/, '');
  return p || '/';
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // forms, fonts, CDNs go straight to the network

  if (req.mode === 'navigate') {
    const k = key(url);
    e.respondWith(
      fetch(req)
        .then((r) => {
          if (r.ok) {
            // store a clean copy (a "redirected" response can't be replayed for a page load)
            const save = r.redirected
              ? r.clone().blob().then((body) => new Response(body, { status: r.status, statusText: r.statusText, headers: r.headers }))
              : Promise.resolve(r.clone());
            save.then((copy) => caches.open(VERSION).then((c) => c.put(k, copy)));
          }
          return r;
        })
        .catch(() =>
          caches.open(VERSION).then((c) =>
            c.match(k).then((hit) => hit || c.match(OFFLINE))
          )
        )
    );
    return;
  }

  // Everything else: network first so updates show immediately; saved copy when offline
  e.respondWith(
    fetch(req)
      .then((r) => {
        if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return r;
      })
      .catch(() => caches.open(VERSION).then((c) => c.match(req, { ignoreSearch: true })))
  );
});
