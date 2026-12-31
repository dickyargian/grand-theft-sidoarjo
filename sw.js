const CACHE_NAME = "gts-shell-v53";
const SHELL_ASSETS = [
  "./manifest.webmanifest",
  "./aset/ikon/logo-192.png",
  "./aset/logo/logo.png"
];
const SKIP_EXT = /\.(glb|hdr|mp3|wav|ogg|jpg|jpeg|webp)$/i;

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(SHELL_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k.startsWith("gts-shell-") && k !== CACHE_NAME)
            .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin")) return;
  if (SKIP_EXT.test(url.pathname)) return;

  // Network-first agar update kode/versi terbaru selalu langsung masuk saat online
  event.respondWith(
    fetch(req).then(res => {
      if (res && res.ok && res.type === "basic") {
        const clone = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(req, clone)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req))
  );
});
