// Service Worker — Faz 6 PWA.
// Navigasyonlar: network-first (her zaman taze), offline'da önbellekten.
// Statik varlıklar: stale-while-revalidate (hızlı yükleme).
const CACHE = "ikinci-sinif-v1";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  // Sadece aynı kökten gelen istekleri önbelleğe al
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navigasyonlar: network-first
  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(() => caches.match("/")));
    return;
  }

  // Statik varlıklar: stale-while-revalidate
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(req);
      const network = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            cache.put(req, res.clone());
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })()
  );
});
