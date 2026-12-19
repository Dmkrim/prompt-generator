/* Service worker – PWA App Idea to Prompt Builder
   Change VERSION on every release so phones get the update banner. */
const VERSION = "ip-v1.2.0";
const SHELL = [
  "./", "./index.html", "./css/styles.css", "./js/data.js", "./js/products.js", "./js/engine.js", "./js/app.js",
  "./manifest.json", "./privacy-policy.html", "./img/hiprogress-logo.jpg", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png"
];
const IMG_CACHE = "ip-img-v1";

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== IMG_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("message", e => { if (e.data === "skipWaiting") self.skipWaiting(); });

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  /* product pictures from Etsy: cache-first, keep last ~150 */
  if (url.hostname === "i.etsystatic.com") {
    e.respondWith(caches.open(IMG_CACHE).then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      try { const res = await fetch(req, { mode: "no-cors" }); c.put(req, res.clone()); trim(c, 150); return res; } catch (err) { return Response.error(); }
    }));
    return;
  }
  if (url.origin !== location.origin) return; /* APIs (Gemini, Wikipedia, LanguageTool) go straight to the network */
  /* app shell: cache-first, refresh in background */
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => {
    const net = fetch(req).then(res => { if (res && res.ok) caches.open(VERSION).then(c => c.put(req, res.clone())); return res; }).catch(() => hit || caches.match("./index.html"));
    return hit || net;
  }));
});
async function trim(cache, max) { const keys = await cache.keys(); if (keys.length > max) for (const k of keys.slice(0, keys.length - max)) await cache.delete(k); }
