const CACHE = "bela-v2";
const PAGES = ["./", "model1.html", "model2.html", "model3.html", "exit-exam.html", "fundamental-1-note.html", "viewer.html", "manifest.json", "photo.jpg"];
const CDN = ["https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js", "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"];

// Save the main pages on first visit; a missing file is skipped
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(PAGES.concat(CDN).map(u => c.add(u)))));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

// Online: take the newest copy and save it. Offline: use the saved copy.
self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  const ok = url.origin === location.origin || url.host === "cdnjs.cloudflare.com" || url.host === "www.gstatic.com";
  if (req.method !== "GET" || !ok) return;
  const isPdf = url.pathname.endsWith(".pdf");
  const key = url.pathname.endsWith("viewer.html") ? url.origin + url.pathname : req.url;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(key);
    if (isPdf && saved) return saved;
    try {
      const res = await fetch(isPdf ? req.url : req);
      if (res.status === 200) cache.put(key, res.clone()).catch(() => {});
      return res;
    } catch (err) {
      return saved || Response.error();
    }
  })());
});
