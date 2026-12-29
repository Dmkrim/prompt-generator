/* Service worker – PWA App Idea to Prompt Builder
   Change VERSION on every release so phones get the update banner. */
const VERSION = "ip-v2.1.0";
const SHELL = [
  "./", "./index.html", "./css/styles.css", "./js/know.js", "./js/bank.js", "./js/bank2.js", "./js/vendor/qrcode.js", "./share.html", "./img/app-icon.webp", "./icons/maskable-192.png", "./js/products.js", "./js/engine.js", "./js/interview.js", "./js/writer.js", "./js/app.js",
  "./icons3d/art.webp", "./icons3d/back.webp", "./icons3d/bags.webp", "./icons3d/bell.webp", "./icons3d/books.webp", "./icons3d/brain.webp", "./icons3d/bricks.webp", "./icons3d/briefcase.webp", "./icons3d/bulb.webp", "./icons3d/calendar.webp", "./icons3d/chart.webp", "./icons3d/chat.webp", "./icons3d/check.webp", "./icons3d/clipboard.webp", "./icons3d/cloud.webp", "./icons3d/dice.webp", "./icons3d/dividers.webp", "./icons3d/eye.webp", "./icons3d/game.webp", "./icons3d/gear.webp", "./icons3d/globe.webp", "./icons3d/grad.webp", "./icons3d/grid.webp", "./icons3d/hammer.webp", "./icons3d/herb.webp", "./icons3d/home.webp", "./icons3d/inbox.webp", "./icons3d/info.webp", "./icons3d/key.webp", "./icons3d/link.webp", "./icons3d/list.webp", "./icons3d/lock.webp", "./icons3d/magic.webp", "./icons3d/memo.webp", "./icons3d/money.webp", "./icons3d/outbox.webp", "./icons3d/palette.webp", "./icons3d/party.webp", "./icons3d/pencil.webp", "./icons3d/phone.webp", "./icons3d/pin.webp", "./icons3d/plant.webp", "./icons3d/puzzle.webp", "./icons3d/robot.webp", "./icons3d/rocket.webp", "./icons3d/ruler.webp", "./icons3d/saved.webp", "./icons3d/scroll.webp", "./icons3d/search.webp", "./icons3d/shield.webp", "./icons3d/sparkles.webp", "./icons3d/speak.webp", "./icons3d/star.webp", "./icons3d/target.webp", "./icons3d/toolbox.webp", "./icons3d/trash.webp", "./icons3d/trophy.webp", "./icons3d/warning.webp",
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
