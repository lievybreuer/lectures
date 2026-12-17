/* Keeps the player itself on the device so it opens without internet */
const NAME = 'lecture-player-1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(NAME).then(c => c.addAll(['./', 'icon.png']))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || !q.url.startsWith('http')) return;
  const save = r => { if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(NAME).then(c => c.put(q.mode === 'navigate' ? './' : q, copy)); } return r; };
  if (q.mode === 'navigate') {
    const late = new Promise((ok, no) => setTimeout(no, 3000));
    e.respondWith(Promise.race([fetch(q).then(save), late]).catch(() => caches.match('./')).then(r => r || fetch(q)));
  } else e.respondWith(caches.match(q).then(r => r || fetch(q).then(save)));
});
