const CACHE = "carlomartello-5062a32671";
const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./manifest.webmanifest",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "./js/app.js",
  "./js/generator.js",
  "./js/i18n.js",
  "./js/store.js",
  "./js/svgs.js",
  "./js/timer.js",
  "./programs/index.json",
  "./programs/densita-12w.json",
  "./programs/home-kb-trx-2d.json",
  "./programs/gym-running-3d.json",
  "./programs/armor-building-8w.json",
  "./programs/easy-strength-8w.json",
  "./programs/simple-sinister-8w.json",
  "./programs/marathon-strength-8w.json",
  "./programs/scheda-elena-12w.json",
  "./programs/fr/densita-12w.json",
  "./programs/fr/home-kb-trx-2d.json",
  "./programs/fr/gym-running-3d.json",
  "./programs/fr/armor-building-8w.json",
  "./programs/fr/easy-strength-8w.json",
  "./programs/fr/simple-sinister-8w.json",
  "./programs/fr/marathon-strength-8w.json",
  "./programs/fr/scheda-elena-12w.json"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
