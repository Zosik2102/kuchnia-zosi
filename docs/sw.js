// Prosty tryb offline: najpierw cache, w tle odświeżanie.
const CACHE = 'kuchnia-1797953908656';
const FILES = ["./","manifest.webmanifest","assets/a5.css","assets/app.js","assets/favicon.svg","assets/fonts.css","assets/icon-192.png","assets/icon-512.png","assets/my.js","assets/style.css","dodaj/","img/chlebek-bananowy.jpg","img/cynamonki.jpg","img/wafelki-babci-danki.jpg","moj/","assets/fonts/dm-sans-latin-400-italic.woff2","assets/fonts/dm-sans-latin-400-normal.woff2","assets/fonts/dm-sans-latin-700-normal.woff2","assets/fonts/dm-sans-latin-ext-400-italic.woff2","assets/fonts/dm-sans-latin-ext-400-normal.woff2","assets/fonts/dm-sans-latin-ext-700-normal.woff2","assets/fonts/lora-latin-500-italic.woff2","assets/fonts/lora-latin-600-normal.woff2","assets/fonts/lora-latin-700-normal.woff2","assets/fonts/lora-latin-ext-500-italic.woff2","assets/fonts/lora-latin-ext-600-normal.woff2","assets/fonts/lora-latin-ext-700-normal.woff2","assets/fonts/vt323-latin-400-normal.woff2","assets/fonts/vt323-latin-ext-400-normal.woff2","przepis/chlebek-bananowy/","przepis/cynamonki/","przepis/wafelki-babci-danki/"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Najpierw sieć (zawsze świeża wersja), a bez internetu zapisana kopia.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
