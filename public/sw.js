/* Resibook service worker.
   - Arquivos estáticos do Next (com hash) e ícones: cache-first.
   - Páginas de referência sem dados pessoais (ACLS, calculadoras,
     fluxogramas): network-first, guardadas para abrir sem internet.
   - O Plantão de porta inteiro é guardado de uma vez quando a página pede
     (mensagem "resibook:precache"), com os arquivos estáticos de que precisa.
   - Demais páginas: sempre da rede; sem internet, mostra /offline.html.
   Nunca guarda respostas de API, nem páginas de pacientes ou de conta. */
const VERSION = "resibook-v2";
const STATIC_CACHE = `${VERSION}-static`;
const PAGES_CACHE = `${VERSION}-pages`;
const OFFLINE_URL = "/offline.html";
const OFFLINE_PAGES = ["/acls", "/calculadoras", "/ecg-guiado", "/fluxos"];
const PRECACHE_LIMIT = 60;
const PRECACHE_PATH = /^\/fluxos\/[a-z0-9-]+(?:\/[a-z0-9-]+)?$/;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll([OFFLINE_URL, "/resibook-icon.svg"]))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => !key.startsWith(VERSION)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "resibook:clear-pages") {
    event.waitUntil(caches.delete(PAGES_CACHE));
    return;
  }
  if (event.data && event.data.type === "resibook:precache" && Array.isArray(event.data.urls)) {
    const paths = event.data.urls.filter((path) => typeof path === "string" && PRECACHE_PATH.test(path)).slice(0, PRECACHE_LIMIT);
    const source = event.source;
    event.waitUntil(
      precachePages(paths).then((result) => {
        if (source) source.postMessage({ type: "resibook:precache-done", ...result });
      })
    );
  }
});

/* Guarda as páginas pedidas e os arquivos /_next/static que elas carregam.
   Só guarda resposta 200 sem redirecionamento (sem login, nada é guardado). */
async function precachePages(paths) {
  const pages = await caches.open(PAGES_CACHE);
  const statics = await caches.open(STATIC_CACHE);
  const assets = new Set();
  let ok = 0;
  for (const path of paths) {
    try {
      const response = await fetch(path, { credentials: "same-origin" });
      if (!response.ok || response.redirected) continue;
      const html = await response.clone().text();
      await pages.put(path, response);
      ok += 1;
      for (const match of html.matchAll(/\/_next\/static\/[^"'\s\\)]+/g)) assets.add(match[0]);
    } catch {
      /* sem rede para esta página: tenta as outras */
    }
  }
  for (const asset of assets) {
    try {
      if (await statics.match(asset)) continue;
      const response = await fetch(asset);
      if (response.ok) await statics.put(asset, response);
    } catch {
      /* arquivo indisponível: a página ainda abre com o HTML guardado */
    }
  }
  return { ok, total: paths.length };
}

function isOfflinePage(pathname) {
  return OFFLINE_PAGES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

function isStaticAsset(url) {
  return (
    url.pathname.startsWith("/_next/static/") ||
    /\.(?:svg|png|webp|jpg|jpeg|ico|woff2?)$/.test(url.pathname)
  );
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  if (isStaticAsset(url)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
      )
    );
    return;
  }

  if (request.mode !== "navigate") return;

  if (isOfflinePage(url.pathname)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && !response.redirected) {
            const copy = response.clone();
            caches.open(PAGES_CACHE).then((cache) => cache.put(url.pathname, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(url.pathname).then((cached) => cached || caches.match(OFFLINE_URL))
        )
    );
    return;
  }

  event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_URL)));
});
