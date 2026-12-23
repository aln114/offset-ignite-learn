const CACHE = "offset-pages-v1"; // The same name is used in public/sw.js.
const AT_ONCE = 6;

const isPaths = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string" && item.startsWith("/"));

/** Script, style and font files that a page or style sheet mentions. */
export const findAssets = (source: string): string[] => [...new Set(source.match(/\/_next\/static\/[\w\-./~]+\.(?:js|css|woff2)/g) ?? [])];

/** Saves every page and the files it needs. Throws when a page cannot be loaded. */
export async function saveSite(onProgress: (done: number, total: number) => void, signal: AbortSignal): Promise<void> {
  const list: unknown = await (await fetch("/pages.json", { signal, cache: "no-store" })).json();
  if (!isPaths(list)) throw new Error("The list of pages is not valid.");
  const cache = await caches.open(CACHE);
  const known = new Set<string>();
  let done = 0;

  const saveAsset = async (path: string) => {
    if (known.has(path)) return;
    known.add(path);
    if (await cache.match(path)) return;
    const response = await fetch(path, { signal });
    if (!response.ok) throw new Error(`${path} returned ${response.status}`);
    if (path.endsWith(".css")) await Promise.all(findFonts(await response.clone().text(), path).map(saveAsset));
    await cache.put(new URL(path, location.origin).href, response);
  };
  const savePage = async (path: string) => {
    const response = await fetch(path, { signal, cache: "no-cache" });
    if (!response.ok) throw new Error(`${path} returned ${response.status}`);
    const copy = response.clone();
    await Promise.all(findAssets(await response.text()).map(saveAsset));
    await cache.put(new URL(path, location.origin).href, copy);
    onProgress(++done, list.length);
  };

  const queue = [...list];
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let path = queue.shift(); path; path = queue.shift()) await savePage(path);
  }));
}

/** Fonts in a style sheet are written relative to it. */
export const findFonts = (css: string, sheet: string): string[] =>
  [...new Set([...css.matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)].map((match) => new URL(match[1] ?? "", `https://site.invalid${sheet}`).pathname))];
