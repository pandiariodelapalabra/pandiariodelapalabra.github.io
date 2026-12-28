const CACHE_NAME = "pan-diario-v4";
const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./datos-mes.js",
  "./app.js",
  "./enerportada.jpg",
  "./enercontraport.jpg",
  "./febreportada.jpg",
  "./febrecontraport.jpg"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
});

self.addEventListener("fetch", e => {
  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request))
  );
});
