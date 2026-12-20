/* Aguid@Help — Service Worker (PWA): instalação offline */
const CACHE = "aguidhelp-v86";
const CACHE_STATIC = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/app.css?v=86",
  "./js/database.js?v=86",
  "./js/seed.js?v=86",
  "./js/ui.js?v=86",
  "./js/recuperacao.js?v=86",
  "./js/cloud.js?v=86",
  "./js/views-comuns.js?v=86",
  "./js/views-cliente.js?v=86",
  "./js/views-profissional.js?v=86",
  "./js/views-admin.js?v=86",
  "./js/equipe-demo.js?v=86",
  "./js/atendimento.js?v=86",
  "./js/gestao-usuarios.js?v=86",
  "./js/comunicacao-equipe.js?v=86",
  "./js/operacoes-servicos.js?v=86",
  "./js/diarias-servico.js?v=86",
  "./js/app.js?v=86",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/suporte-operador.png",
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
  if (url.origin !== location.origin) return;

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

  // Arquivos locais consultam a rede primeiro. O cache serve somente quando offline.
  e.respondWith(fetch(e.request, { cache: "no-store" }).then((resp) => {
    if (resp.ok) {
      const clone = resp.clone();
      e.waitUntil(caches.open(CACHE).then((cache) => cache.put(e.request, clone)));
    }
    return resp;
  }).catch(async () => (await caches.match(e.request)) || Response.error()));
});
