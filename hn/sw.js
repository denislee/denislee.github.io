const CACHE_NAME = 'hn-digests-ceb32b1b';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './favicon.ico',
  './sw.js',
  './2026-12-25.html',
  './2026-12-25.epub',
  './2026-12-25.md',
  './2026-12-25.txt',
  './2026-12-25.rsvp',
  './2026-12-24.html',
  './2026-12-24.epub',
  './2026-12-24.md',
  './2026-12-24.txt',
  './2026-12-24.rsvp',
  './2026-12-23.html',
  './2026-12-23.epub',
  './2026-12-23.md',
  './2026-12-23.txt',
  './2026-12-23.rsvp',
  './2026-12-22.html',
  './2026-12-22.epub',
  './2026-12-22.md',
  './2026-12-22.txt',
  './2026-12-22.rsvp',
  './2026-12-21.html',
  './2026-12-21.epub',
  './2026-12-21.md',
  './2026-12-21.txt',
  './2026-12-21.rsvp',
  './2026-12-20.html',
  './2026-12-20.epub',
  './2026-12-20.md',
  './2026-12-20.txt',
  './2026-12-20.rsvp',
  './2026-12-19.html',
  './2026-12-19.epub',
  './2026-12-19.md',
  './2026-12-19.txt',
  './2026-12-19.rsvp',
  './2026-12-18.html',
  './2026-12-18.epub',
  './2026-12-18.md',
  './2026-12-18.txt',
  './2026-12-18.rsvp'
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
