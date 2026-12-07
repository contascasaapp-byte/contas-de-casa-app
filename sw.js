const CACHE_NAME = 'contas-de-casa-v5';
const urlsToCache = [
  '/contas-de-casa-app/',
  '/contas-de-casa-app/index.html',
  '/contas-de-casa-app/manifest.json',
  '/contas-de-casa-app/icons/icon-192.png',
  '/contas-de-casa-app/icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(urlsToCache))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});

// Push notifications
self.addEventListener('push', event => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || 'Contas de Casa';
  const options = {
    body: data.body || 'Você tem contas pendentes!',
    icon: '/contas-de-casa-app/icons/icon-512.png',
    badge: '/contas-de-casa-app/icons/icon-192.png',
    vibrate: [200, 100, 200],
    data: { url: '/contas-de-casa-app/' }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data.url || '/contas-de-casa-app/')
  );
});
