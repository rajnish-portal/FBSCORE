// Stable, non-cryptographic variation for local artwork only.
export function randomFor(id) {
  let seed = 2166136261;
  for (const char of id) seed = Math.imul(seed ^ char.codePointAt(0), 16777619);
  return (count) => {
    seed = (seed + 0x6d2b79f5) | 0;
    let n = Math.imul(seed ^ (seed >>> 15), seed | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return Math.floor((((n ^ (n >>> 14)) >>> 0) / 4294967296) * count);
  };
}
