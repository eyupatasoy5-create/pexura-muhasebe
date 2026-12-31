const CACHE_NAME = 'pexura-v48-9';
const ASSETS = [
  './',
  './index.html',
  './calculator.html?v=48.9',
  './style.css?v=48.9',
  './core.js',
  './stock-math.js?v=34',
  './app.js?v=48.9',
  './pwa.js?v=28',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if(e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  const url = new URL(e.request.url);
  const versionedAsset = e.request.mode !== 'navigate' && url.searchParams.has('v');
  const fromNetwork = async () => {
    const response = await fetch(e.request);
    if(response.ok) {
      const copy = response.clone();
      e.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(e.request, copy)).catch(() => {}));
    }
    return response;
  };
  e.respondWith((async () => {
    if(versionedAsset) {
      const cached = await caches.match(e.request, {cacheName:CACHE_NAME});
      if(cached) return cached;
    }
    try {
      return await fromNetwork();
    } catch(error) {
      return (await caches.match(e.request)) ||
        (e.request.mode === 'navigate' ? await caches.match('./index.html') : undefined) ||
        Response.error();
    }
  })());
});
