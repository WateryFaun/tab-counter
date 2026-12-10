// Seeded randomness for world building — Mill pattern, adapted to RCM.
//
// Mill (style-short `engine/util.ts` + `world.ts`) seeds every random stream
// (`rng(2026)` for the world, `rng(97)` for the yard clutter, `rng(303)` for
// the pines) so every Remotion worker paints / places exactly the same
// pixels. A world built with `Math.random()` is different on every worker
// and every render — unreproducible, and the gates cannot be trusted on it.
//
// Rule: one seed per video, one sub-seed per layer (ground / clutter /
// trees / props). Never call Math.random() in a set.tsx.
export type Rng = () => number;

/** Mulberry32 — small, fast, deterministic. Seed is any integer. */
export function rng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic pseudo-random from a single number — Mill's `hash()`
 *  in Bola Bukit's set.tsx, same idea. Stable per index, no stream state. */
export const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const range = (r: Rng, a: number, b: number): number => a + r() * (b - a);
export const pick = <T,>(r: Rng, arr: readonly T[]): T => arr[Math.floor(r() * arr.length)];
export const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
export const smoothstep = (a: number, b: number, x: number): number => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
