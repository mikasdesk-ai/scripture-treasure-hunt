// Keeps a copy of the game on the device so it opens without internet.
const NAME = 'hunt-v2';
const FILES = ["./", "index.html", "lessons.js", "answers/", "fonts/lilita-one-0.woff2", "fonts/nunito-sans-1.woff2"];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('hunt-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
// Newest copy when the internet answers within 3 seconds, saved copy when it does not.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const saved = () => caches.match(e.request, {ignoreSearch: true});
  const live = fetch(e.request, {cache: 'no-cache'}).then(async r => {
    if (r.ok) await (await caches.open(NAME)).put(e.request, r.clone());
    return r;
  });
  const wait = new Promise(done => setTimeout(done, 3000)).then(saved);
  e.waitUntil(live.catch(() => {}));
  e.respondWith(Promise.race([live.catch(saved), wait]).then(r => r || live));
});
