// Works offline after the first visit. Change VERSION whenever files change.
const VERSION = 'otb-2';
const SHELL = ['./', 'index.html', 'style.css', 'common.js', 'app.js', 'cards.html', 'cards.css', 'cards.js', 'more.json', 'icon.svg', 'manifest.webmanifest', 'books/starter.json'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSION); await c.addAll(SHELL);
  const b = await (await c.match('books/starter.json')).json();
  const pics = new Set([b.core, ...b.tabs].flatMap(g => g.cells).filter(Boolean).map(x => x.img).filter(Boolean));
  await c.addAll([...pics]); self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
  await clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request).then(n => {
    if (n.ok) { const copy = n.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return n;
  })));
});
