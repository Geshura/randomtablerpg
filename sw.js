const CACHE_NAME = 'kosc-i-los-v14';
const APP_FILES = [
  './', './index.html', './warhammer4ed.html', './cthulhu7ed.html', './podglad.html', './preview.js', './theme.js', './style.css', './app.js', './manifest.webmanifest',
  './icons/icon.svg', './icons/brand.svg', './icons/warhammer.svg', './icons/cthulhu.svg',
  './data/warhammer.json', './data/cthulhu.json',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  const requestUrl = new URL(event.request.url);
  const cachedResponse = () => caches.match(event.request);
  if (/(?:^|\/)api\//.test(requestUrl.pathname)) {
    event.respondWith(fetch(event.request).then(response => {
      if (response.ok) caches.open(CACHE_NAME).then(cache => cache.put(event.request, response.clone()));
      return response;
    }).catch(() => cachedResponse()));
    return;
  }
  event.respondWith(cachedResponse().then(cached => cached || fetch(event.request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    }
    return response;
  })));
});
