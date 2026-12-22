/* AdaMade app: open without a connection. The page comes from the network first, so updates show at once;
   the saved copy is used when there is no connection or the network is slow. */
const C = 'adamade-app-v1', PAGE = './?app=1';
const FILES = [PAGE, 'app.webmanifest', 'favicon.svg', 'favicon-32.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
const FONT = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('adamade-app-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));

/* the page sends the font style sheet it uses: save it and the Latin font files it names */
self.addEventListener('message', e => {
  if (!Array.isArray(e.data)) return;
  e.waitUntil(caches.open(C).then(async c => {
    const add = async u => {
      const old = await c.match(u, { ignoreVary: true });
      if (old && old.type !== 'opaque') return old;
      const n = await fetch(u, { mode: 'cors' });
      if (n.ok) await c.put(u, n.clone());
      return n;
    };
    for (const u of e.data.filter(x => FONT.test(x))) {
      const x = await add(u);
      if (!u.includes('googleapis')) continue;
      const files = [...(await x.text()).matchAll(/\/\* latin \*\/[^}]*?url\((https:[^)]+)\)/g)].map(m => m[1]);
      await Promise.all([...new Set(files)].map(add));
    }
  }).catch(() => {}));
});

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
  if (FONT.test(r.url)) {
    e.respondWith(caches.match(r, { ignoreVary: true }).then(x => x || fetch(r).then(async n => {
      if (n.ok || n.type === 'opaque') await (await caches.open(C)).put(r, n.clone());
      return n;
    })));
    return;
  }
  if (u.origin === location.origin) e.respondWith(fetch(r).catch(async err => { const s = await caches.match(r); if (s) return s; throw err; }));
});
