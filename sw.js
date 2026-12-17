const CACHE = "raspisanie-v1";
const FILES = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Сначала сеть (чтобы расписание обновлялось). Если она не ответила за 2,5 с или её нет, берём сохранённую копию
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== location.origin) return;
  const saved = () => caches.match(e.request).then(m => m || (e.request.mode === "navigate" ? caches.match("./index.html") : undefined));
  const net = fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(new Promise((resolve, reject) => {
    const timer = setTimeout(() => saved().then(m => m && resolve(m)), 2500);
    net.then(r => { clearTimeout(timer); resolve(r); })
       .catch(err => { clearTimeout(timer); saved().then(m => m ? resolve(m) : reject(err)); });
  }));
});
