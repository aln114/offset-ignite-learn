/** Kafka's murmur2, so the lab puts a key where a real Java producer would. */
export function murmur2(data: Uint8Array): number {
  const m = 0x5bd1e995;
  const length = data.length;
  let h = 0x9747b28c ^ length;
  const byte = (index: number) => data[index] ?? 0;
  const whole = length - (length % 4);
  for (let i = 0; i < whole; i += 4) {
    let k = byte(i) | (byte(i + 1) << 8) | (byte(i + 2) << 16) | (byte(i + 3) << 24);
    k = Math.imul(k, m);
    k ^= k >>> 24;
    k = Math.imul(k, m);
    h = Math.imul(h, m) ^ k;
  }
  const rest = length % 4;
  if (rest === 3) h ^= byte(whole + 2) << 16;
  if (rest >= 2) h ^= byte(whole + 1) << 8;
  if (rest >= 1) h = Math.imul(h ^ byte(whole), m);
  h ^= h >>> 13;
  h = Math.imul(h, m);
  h ^= h >>> 15;
  return h | 0;
}

export const partitionFor = (key: string, partitions: number) =>
  (murmur2(new TextEncoder().encode(key)) & 0x7fffffff) % partitions;

/** Range assignment for one topic: neighbouring partitions, extras to the first consumers. */
export function assign(partitions: number, consumers: number): number[][] {
  const share = Math.floor(partitions / consumers);
  const extra = partitions % consumers;
  let next = 0;
  return Array.from({ length: consumers }, (_, index) =>
    Array.from({ length: share + (index < extra ? 1 : 0) }, () => next++),
  );
}
