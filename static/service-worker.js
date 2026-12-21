// Retire the first edition's offline cache for returning visitors.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await caches.delete('parth-v1');
  await self.registration.unregister();
})()));
