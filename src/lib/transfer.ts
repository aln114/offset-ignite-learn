import { parseBackup, toBackup, type Progress } from "./progress";

/**
 * Progress as a link. The data stands behind the # sign, which browsers never send to a server,
 * so moving to another device needs no account and nothing is stored anywhere in between.
 */
const MARK = "#progress=";
const MAX_LINK = 60_000; // Longer links are cut off by some apps.
const MAX_DATA = 5_000_000;

const pipe = (bytes: Uint8Array<ArrayBuffer>, through: CompressionStream | DecompressionStream) => new Blob([bytes]).stream().pipeThrough(through);

/** The link, or null when there is too much in it. The backup file has no such limit. */
export async function toLink(progress: Progress, page: string): Promise<string | null> {
  const text = JSON.stringify(JSON.parse(toBackup(progress)));
  const packed = new Uint8Array(await new Response(pipe(new TextEncoder().encode(text), new CompressionStream("deflate-raw"))).arrayBuffer());
  let binary = "";
  for (const byte of packed) binary += String.fromCharCode(byte);
  const link = `${page}${MARK}${btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "")}`;
  return link.length > MAX_LINK ? null : link;
}

export const hasProgress = (hash: string) => hash.startsWith(MARK);

/** Reads the part behind the # sign, or returns null when it is damaged or something else. */
export async function fromLink(hash: string): Promise<Progress | null> {
  if (!hasProgress(hash) || hash.length > MAX_LINK) return null;
  try {
    const bytes = Uint8Array.from(atob(hash.slice(MARK.length).replaceAll("-", "+").replaceAll("_", "/")), (letter) => letter.charCodeAt(0));
    const reader = pipe(bytes, new DecompressionStream("deflate-raw")).getReader();
    const decoder = new TextDecoder();
    let text = "";
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_DATA) return null; // A small link can unpack to something huge.
      text += decoder.decode(value, { stream: true });
    }
    return parseBackup(text + decoder.decode());
  } catch {
    return null;
  }
}
