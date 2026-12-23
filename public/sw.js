// Retire the old coaching site's service worker without touching other caches.
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",event=>event.waitUntil((async()=>{await caches.delete("bpsc365-v1");await self.registration.unregister();await self.clients.claim();})()));
