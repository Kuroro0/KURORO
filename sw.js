// Fait marcher l'appli hors ligne. La page est d'abord chargée depuis internet (mises à jour visibles tout de suite), la copie sert seulement sans réseau.
const CACHE = "kuroro-v4";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./apple-touch-icon.png", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const net = () => fetch(e.request).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)).catch(()=>{}); return res; });
  if (e.request.mode === "navigate") { e.respondWith(net().catch(() => caches.match(e.request).then(h => h || caches.match("./index.html")))); return; }
  e.respondWith(caches.match(e.request).then(hit => hit || net()).catch(() => caches.match("./index.html")));
});
