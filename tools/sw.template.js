/* HumanSocial service worker: offline shell. Pages are network-first, static assets cache-first. */
const V = "hs-__V__";
const CORE = ["/", "/watch/", "/upload/", "/humanso/", "/stake/", "/about/", "/404.html",
  "/assets/site.css?v=__V__", "/assets/clips.js?v=__V__", "/assets/site.js?v=__V__", "/assets/watch.js?v=__V__", "/assets/upload.js?v=__V__", "/assets/localclips.js?v=__V__", "/assets/tokens.js?v=__V__", "/assets/stake-app.js?v=__V__",
  "/assets/fonts/fredoka.woff2", "/assets/fonts/inter.woff2", "/brand/mark.svg", "/brand/icon-192.png", "/favicon.ico"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).then((r) => { const copy = r.clone(); caches.open(V).then((c) => c.put(req, copy)); return r; })
      .catch(() => caches.match(req).then((m) => m || caches.match("/").then((h) => h || caches.match("/404.html")))));
    return;
  }
  e.respondWith(caches.match(req).then((m) => m || fetch(req).then((r) => { if (r.ok && (url.pathname.startsWith("/assets/") || url.pathname.startsWith("/brand/"))) { const copy = r.clone(); caches.open(V).then((c) => c.put(req, copy)); } return r; })));
});
