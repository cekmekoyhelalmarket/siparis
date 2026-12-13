// Çekmeköy Helal Market – basit çevrimdışı destek
// Sayfa ve ürün listesi her zaman önce internetten alınır (güncel fiyat için), internet yoksa son kayıtlı hali gösterilir.
const CACHE = "hm-v1";
const SHELL = ["./", "index.html", "logo.png", "bg.jpg", "icon-192.png", "icon-512.png", "manifest.json"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;  // ürün fotoğrafları vb. dokunma
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match("index.html")))
  );
});
