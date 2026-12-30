// Keeps the whole app on the device, so it opens without the internet. tools/build-web.js fills in
// every file with its checksum. A new version is fetched in the background, complete or not at all,
// and waits until the page says that it may take over (start.js). Saved games are kept elsewhere.
const FILES = {}, VERSION = '';
const NAME = 'blunder-lagoon ', CACHE = NAME + VERSION, scope = new URL('./', location);
const key = (f) => `${scope}${f}?v=${encodeURIComponent(FILES[f])}`; // the checksum in the address also gets past old copies on the way

addEventListener('install', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await Promise.all(Object.keys(FILES).map(async (f) => {
    const r = await caches.match(key(f)) || await fetch(key(f), { integrity: FILES[f], cache: 'no-store' }); // unchanged files are not fetched again
    if (!r.ok) throw new Error(`${f}: ${r.status}`);
    await cache.put(key(f), r);
  }));
})()));
addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith(NAME) && n !== CACHE) await caches.delete(n);
  await clients.claim();
})()));
addEventListener('message', (e) => { if (e.data === 'use') skipWaiting(); });
addEventListener('fetch', (e) => {
  const url = new URL(e.request.url); if (e.request.method !== 'GET' || !url.href.startsWith(scope.href)) return;
  const f = url.pathname.slice(scope.pathname.length) || 'index.html';
  if (Object.hasOwn(FILES, f)) e.respondWith(caches.open(CACHE).then((c) => c.match(key(f))).then((r) => r || fetch(e.request)));
});
