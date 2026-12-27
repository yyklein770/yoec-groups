// Keeps the page shell on the device so it opens instantly; data always comes fresh from the API.
const V = 'yoec-v42';
const SHELL = ['./', './index.html', './staff.html', './logo.png', './logo-clear.png', './icon-192.png', './inter.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(x => new Request(x, {cache: 'reload'})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // network first for pages (so updates show), cache as fallback; cache first for images
  if (e.request.mode === 'navigate' || u.pathname.endsWith('.html') || u.pathname.endsWith('/')) {
    // newest page if the network answers quickly, otherwise the saved one at once
    e.respondWith((async () => {
      const saved = await caches.match(e.request, {ignoreSearch: true});
      const net = fetch(e.request.url, {cache: 'no-cache'}).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; });
      if (!saved) return net;
      net.catch(() => {});
      return Promise.race([net.catch(() => saved), new Promise(z => setTimeout(() => z(saved), 1200))]);
    })());
  } else {
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request)));
  }
});
