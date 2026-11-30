const CACHE_NAME = 'hn-digests-2efb655e';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './favicon.ico',
  './sw.js',
  './2026-11-30.html',
  './2026-11-30.epub',
  './2026-11-30.md',
  './2026-11-30.txt',
  './2026-11-30.rsvp',
  './2026-11-29.html',
  './2026-11-29.epub',
  './2026-11-29.md',
  './2026-11-29.txt',
  './2026-11-29.rsvp',
  './2026-11-28.html',
  './2026-11-28.epub',
  './2026-11-28.md',
  './2026-11-28.txt',
  './2026-11-28.rsvp',
  './2026-11-27.html',
  './2026-11-27.epub',
  './2026-11-27.md',
  './2026-11-27.txt',
  './2026-11-27.rsvp',
  './2026-11-26.html',
  './2026-11-26.epub',
  './2026-11-26.md',
  './2026-11-26.txt',
  './2026-11-26.rsvp',
  './2026-11-25.html',
  './2026-11-25.epub',
  './2026-11-25.md',
  './2026-11-25.txt',
  './2026-11-25.rsvp',
  './2026-11-24.html',
  './2026-11-24.epub',
  './2026-11-24.md',
  './2026-11-24.txt',
  './2026-11-24.rsvp',
  './2026-11-23.html',
  './2026-11-23.epub',
  './2026-11-23.md',
  './2026-11-23.txt',
  './2026-11-23.rsvp'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Add each asset individually so one missing/slow file doesn't abort install.
    await Promise.all(ASSETS.map(a => cache.add(a).catch(err => {
      console.warn('sw: precache skipped', a, err);
    })));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cached = await caches.match(req, {ignoreSearch: true});
    if (cached) return cached;
    try {
      const resp = await fetch(req);
      if (resp && resp.ok && resp.type === 'basic') {
        const cache = await caches.open(CACHE_NAME);
        cache.put(req, resp.clone());
      }
      return resp;
    } catch (err) {
      // Offline and not cached — fall back to the index for HTML navigations.
      if (req.mode === 'navigate' || req.destination === 'document') {
        const fallback = await caches.match('./index.html');
        if (fallback) return fallback;
      }
      throw err;
    }
  })());
});
