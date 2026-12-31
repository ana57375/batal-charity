// Batal Charity service worker. The build fills in the version and file list.
// It serves this app's own files from the device. It never sees financial data.
const PREFIX = 'batal-charity-';
const CACHE = PREFIX + 'ee3468d21beb';
const FILES = ["./","./assets/alexandria-arabic-wght-normal-Cm_icS1p.woff2","./assets/alexandria-latin-wght-normal-Tg-CVD3C.woff2","./assets/index-CN-W8lyM.css","./assets/index-CSiX1h0i.js","./assets/pdf-B81eDJYm.js","./icons/apple-touch-icon.png","./icons/icon-192.png","./icons/icon-512.png","./icons/icon.svg","./icons/maskable-512.png","./manifest.webmanifest"];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // Other apps can live on the same host. Only this app's old versions are removed.
      for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
      await self.clients.claim();
    })(),
  );
});

// A new version waits until the owner accepts it, so an entry in progress is never interrupted.
self.addEventListener('message', (event) => {
  if (event.data === 'activate-update') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = request.mode === 'navigate' ? await cache.match('./') : await cache.match(request, { ignoreSearch: true, ignoreVary: true });
      return hit ?? fetch(request);
    })(),
  );
});
