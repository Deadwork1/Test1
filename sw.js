// Offline support. When online, always fetch the newest files first (so updates show straight away);
// fall back to the saved copy only when there's no connection.
const VERSION = 'mini-rts-v180';
// Only our own old caches are removed (anything else on the same site is left alone; from Chin's PR #6).
const FILES = ['./', 'index.html', 'patchnotes.js', 'game.js', 'src/ui/game.css', 'src/ui/settings.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('mini-rts-') && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(r => { if (r.ok) caches.open(VERSION).then(c => c.put(e.request, r.clone())); return r; })
      .catch(() => caches.match(e.request))
  );
});
