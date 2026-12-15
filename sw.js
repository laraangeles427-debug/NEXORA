const CACHE_NAME = "nexora-shell-v71";
const APP_SHELL = [
  "./",
  "./index.html",
  "./nexora-juega.css",\n  "./nexora-360-professional-tools.css",
  "./nexora-juega.js",\n  "./nexora-360-professional-tools.js",
  "./curriculum-2026.js",
  "./curriculum-profesional-2026.js",
  "./manifest.webmanifest",
  "./voice-conversation.js",
  "./nexora-i18n.js",
  "./nexora-accessibility.js",
  "./Logotipo%20tecnol%C3%B3gico%20azul%20y%20blanco.png",
  "./nexora-app-icon.svg",
  "./nexora-icon-192.png",
  "./nexora-icon-512.png",
  "./aula.html",
  "./clase-finanzas.html",
  "./verificar.html"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => { /* La app espera a que la persona pulse «Actualizar». */ })
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  // Always check the network first for pages so an installed iPhone app
  // does not keep showing an old cached version of NEXORA.
  if (request.mode === "navigate" || request.destination === "document" || /.html?$/i.test(new URL(request.url).pathname)) {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => (await caches.match(request)) || (await caches.match("./index.html")))
    );
    return;
  }

  // Cache-first for same-origin static resources; save successful responses for offline use.
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(response => {
        if (response && response.ok && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      }).catch(() => {
        if (request.destination === "image") return caches.match("./nexora-app-icon.svg");
        if (request.destination === "style" || request.destination === "script" || request.destination === "font") return Response.error();
        return Response.error();
      });
    })
  );
});


self.addEventListener("message", event => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});
