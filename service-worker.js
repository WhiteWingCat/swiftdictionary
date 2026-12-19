'use strict';

const CACHE_NAME = 'swiftdictionary-pwa-shell-v11';
const PRECACHE_URLS = [
  '/offline.html',
  '/js/core/standalone-language-preference.js?v=3.10.0-ja1',
  '/js/core/ui-localization-loader.js?v=3.10.0-ja55',
  '/js/core/ui-localization.js?v=3.10.0-ja55',
  '/manifest.webmanifest',
  '/pwa.css?v=3.9.0-p1',
  '/pwa.js?v=3.9.0-p3',
  '/icons/swiftdictionary-192.svg?v=3.9.0-p2',
  '/icons/swiftdictionary-512.svg?v=3.9.0-p2',
  '/icons/swiftdictionary-maskable.svg?v=3.9.0-p2'
];
const ALLOWED_ASSETS = new Set(PRECACHE_URLS.map((path) => {
  const url = new URL(path, self.location.origin);
  return url.pathname + url.search;
}));

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith('swiftdictionary-pwa-shell-') && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const offlineFallback = async () => {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match('/offline.html')) || Response.error();
      };
      // WorkerNavigator.onLine lets us avoid returning a stale browser-cached
      // HTML document when the browser is already known to be offline.
      if (self.navigator?.onLine === false) return offlineFallback();
      try {
        return await fetch(request, { cache: 'no-store' });
      } catch {
        return offlineFallback();
      }
    })());
    return;
  }

  const requestKey = url.pathname + url.search;
  if (!ALLOWED_ASSETS.has(requestKey)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;

    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') {
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      return Response.error();
    }
  })());
});
