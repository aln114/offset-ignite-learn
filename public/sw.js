// Keeps the site usable without a connection.
// Pages: from the network. When it does not answer quickly, or not at all, the last saved copy is shown,
// and the new version is saved for the next visit.
// Files under /_next/static never change under the same name, so the saved copy is always right.
const CACHE = "offset-pages-v1"; // The same name is used in src/lib/offline.ts.
const FALLBACK = "/offline";
const PATIENCE = 250; // Milliseconds to wait for the network when there is a saved copy.

// No skipWaiting here. It replaces the old worker at once, and a page that worker was just loading then never opens.
// A new version of this file starts by itself when all tabs of the site are closed.
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll([FALLBACK, "/"])));
});

self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

const save = async (request, response) => {
  if (!response.ok || response.redirected) return;
  const url = new URL(request.url);
  const cache = await caches.open(CACHE);
  await cache.put(url.origin + url.pathname, response);
};

// After an update of the site, an old page asks for script files that are gone from the server.
// So a saved page is only shown early when all of its own files are saved too.
async function isComplete(cache, saved) {
  // Modern browsers never load the noModule script, so it is never saved.
  const html = (await saved.clone().text()).replace(/<script[^>]*\snoModule[^>]*>/gi, "");
  const files = new Set(html.match(/\/_next\/static\/[^"'\\\s?<>]+\.(?:js|css)/g) ?? []);
  const found = await Promise.all([...files].map((file) => cache.match(self.location.origin + file)));
  return found.every(Boolean);
}

async function networkFirst(event) {
  const { request } = event;
  const path = new URL(request.url);
  const network = fetch(request).then((response) => {
    event.waitUntil(save(request, response.clone()));
    return response;
  });
  event.waitUntil(network.catch(() => undefined));
  const cache = await caches.open(CACHE);
  const saved = await cache.match(path.origin + path.pathname);
  try {
    if (!saved) return await network;
    const late = new Promise((resolve) => setTimeout(resolve, PATIENCE)).then(async () => ((await isComplete(cache, saved)) ? saved : network));
    return await Promise.race([network, late]);
  } catch {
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
  else if (request.mode === "navigate" || url.pathname === "/search.json" || url.pathname === "/checks.json") event.respondWith(networkFirst(event));
  // Everything else, such as the data Next.js loads between pages, goes to the network.
  // Without a connection that fails, and Next.js then opens the page itself, which is saved.
});
