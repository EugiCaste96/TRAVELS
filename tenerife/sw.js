// Cambia il numero di versione a ogni aggiornamento dei file.
const CACHE = 'tenerife-app-7', PHOTOS = 'tenerife-foto-1';
const FILES = ['./', 'index.html', 'data.js', 'presentazione.html', 'app.js', 'manifest.webmanifest', 'syne.woff2', 'figtree.woff2', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('tenerife-app-') && k !== CACHE).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const host = new URL(e.request.url).host;
  if (host === location.host)
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
  else if (host === 'upload.wikimedia.org')   // le foto gia viste restano disponibili offline
    e.respondWith(caches.open(PHOTOS).then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(e.request, n.clone()); return n; }))));
});
