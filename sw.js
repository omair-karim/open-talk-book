// Works offline after the first visit. Change VERSION whenever files change.
const VERSION = 'otb-9';
const SHELL = ['./', 'index.html', 'style.css', 'words.js', 'common.js', 'app.js', 'cards.html', 'cards.css', 'cards.js', 'more.json', 'fonts/nastaliq-urdu.woff2', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable.png', 'manifest.webmanifest', 'books/starter.json'];
const fresh = u => new Request(u, {cache: 'reload'}); // skip the browser's own cache, which may still hold the last release
async function addPictures(c, pics) { // one failed picture must not stop the rest; the page asks again on each visit
  const have = new Set((await c.keys()).map(r => r.url));
  await Promise.allSettled(pics.filter(p => /^symbols\/[\w.\-]+\.svg$/.test(p) && !have.has(new URL(p, location).href)).map(p => c.add(fresh(p))));
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSION); await c.addAll(SHELL.map(fresh));
  const b = await (await c.match('books/starter.json')).json();
  await addPictures(c, [...new Set([b.core, ...b.tabs].flatMap(g => g.cells).filter(Boolean).map(x => x.img).filter(Boolean))]);
  self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(VERSION);
  for (const k of await caches.keys()) {
    if (k === VERSION || !k.startsWith('otb-')) continue; // other apps on the same address keep their caches
    const old = await caches.open(k); // carry over pictures only this family's book uses, in case the phone is offline next
    for (const r of await old.keys()) if (r.url.includes('/symbols/') && !await c.match(r)) await c.put(r, await old.match(r));
    await caches.delete(k);
  }
  await clients.claim();
})()));
self.addEventListener('message', e => {
  if (e.data && Array.isArray(e.data.pics)) e.waitUntil(caches.open(VERSION).then(c => addPictures(c, e.data.pics)));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const r = await c.match(e.request, {ignoreSearch: true}); if (r) return r;
    const n = await fetch(e.request);
    if (n.ok) e.waitUntil(c.put(e.request, n.clone()));
    return n;
  }));
});
