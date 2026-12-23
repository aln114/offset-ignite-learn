// Keeps the site usable without a connection.
// Pages: from the network when there is one, otherwise the last saved copy.
// Files under /_next/static never change under the same name, so the saved copy is always right.
const CACHE = "offset-pages-v1"; // The same name is used in src/lib/offline.ts.
const FALLBACK = "/offline";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll([FALLBACK, "/"])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

const save = async (request, response) => {
  if (!response.ok || response.redirected) return;
  const url = new URL(request.url);
  const cache = await caches.open(CACHE);
  await cache.put(url.origin + url.pathname, response);
};

async function networkFirst(event) {
  const { request } = event;
  const path = new URL(request.url);
  try {
    const response = await fetch(request);
    event.waitUntil(save(request, response.clone()));
    return response;
  } catch {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(path.origin + path.pathname);
    if (saved) return saved;
    return request.mode === "navigate" ? (await cache.match(FALLBACK)) ?? Response.error() : Response.error();
  }
}

async function cacheFirst(event) {
  const saved = await caches.match(event.request);
  if (saved) return saved;
  const response = await fetch(event.request);
  event.waitUntil(save(event.request, response.clone()));
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_next/static/")) event.respondWith(cacheFirst(event));
  else if (request.mode === "navigate" || url.pathname === "/search.json") event.respondWith(networkFirst(event));
  // Everything else, such as the data Next.js loads between pages, goes to the network.
  // Without a connection that fails, and Next.js then opens the page itself, which is saved.
});
