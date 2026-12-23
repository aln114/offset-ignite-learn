/** The same order every time for the same key, so a page looks alike on the server and in the browser. */
export function fixedShuffle(length: number, key: string): number[] {
  let seed = 2166136261;
  for (const letter of key) seed = Math.imul(seed ^ (letter.codePointAt(0) ?? 0), 16777619);
  const order = Array.from({ length }, (_, index) => index);
  for (let i = length - 1; i > 0; i--) {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822507) + i;
    const j = (seed >>> 0) % (i + 1), a = order[i], b = order[j];
    if (a !== undefined && b !== undefined) { order[i] = b; order[j] = a; }
  }
  return order;
}
