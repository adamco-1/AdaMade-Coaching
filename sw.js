/* AdaMade app: open without a connection. The page comes from the network first, so updates show at once;
   the saved copy is used when there is no connection or the network is slow. */
const C = 'adamade-app-v3', PAGE = './?app=1';
const FILES = [PAGE, 'app.webmanifest', 'favicon.svg?v=2', 'favicon-32.png?v=2', 'icon-192.png?v=2', 'icon-512.png?v=2', 'icon-maskable-512.png?v=2', 'apple-touch-icon.png?v=2',
  'fonts/fraunces.woff2', 'fonts/fraunces-italic.woff2', 'fonts/onest.woff2'];

self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('adamade-app-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (r.mode === 'navigate') {
    if (!u.searchParams.has('app')) return; /* the normal website does not use the saved copy */
    const net = fetch(r).then(async x => { if (x.ok) await (await caches.open(C)).put(PAGE, x.clone()); return x; });
    e.waitUntil(net.catch(() => {}));
    const saved = () => caches.match(PAGE);
    e.respondWith(Promise.race([net, new Promise(ok => setTimeout(ok, 4000))])
      .then(async x => x || await saved() || net, async err => { const s = await saved(); if (s) return s; throw err; }));
    return;
  }
  if (u.origin === location.origin && u.pathname.endsWith('.woff2')) { /* the fonts do not change: use the saved copy at once */
    e.respondWith(caches.match(r, { ignoreVary: true }).then(x => x || fetch(r)));
    return;
  }
  if (u.origin === location.origin) e.respondWith(fetch(r).catch(async err => { const s = await caches.match(r); if (s) return s; throw err; }));
});
