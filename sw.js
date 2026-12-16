/* Aguid@Help — Service Worker (PWA): instalação offline */
const CACHE = "aguidhelp-v63";
const CACHE_STATIC = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/app.css?v=63",
  "./js/database.js?v=63",
  "./js/seed.js?v=63",
  "./js/ui.js?v=63",
  "./js/views-comuns.js?v=63",
  "./js/views-cliente.js?v=63",
  "./js/views-profissional.js?v=63",
  "./js/views-admin.js?v=63",
  "./js/equipe-demo.js?v=63",
  "./js/atendimento.js?v=63",
  "./js/app.js?v=63",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./assets/educacao-tecnicas-limpeza.mp4",
  "./assets/educacao-video-poster.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(CACHE_STATIC)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Nunca intercepta a API de dados (deve alcançar o servidor)
  if (url.pathname.includes("/api/")) return;

  if (e.request.method !== "GET") return;

  // HTML e o próprio service worker precisam consultar a rede para detectar versões novas.
  if (e.request.mode === "navigate" || url.pathname.endsWith("/sw.js")) {
    e.respondWith(
      fetch(e.request, { cache: "no-store" })
        .then((resp) => {
          if (resp && resp.ok && url.origin === location.origin) {
            const clone = resp.clone();
            caches.open(CACHE).then((c) => c.put(e.request, clone));
          }
          return resp;
        })
        .catch(() => caches.match(e.request).then((cached) => cached || caches.match("./index.html")))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then((cached) => {
      const rede = fetch(e.request)
        .then((resp) => {
          if (resp && resp.ok && url.origin === location.origin) {
            const clone = resp.clone();
            caches.open(CACHE).then((c) => c.put(e.request, clone));
          }
          return resp;
        })
        .catch(() => cached);
      return cached || rede;
    })
  );
});
