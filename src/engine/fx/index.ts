// Particle / effects systems — Mill patterns, adapted to RCM.
//
// Mill (style-short `engine/fx2.ts`, `engine/vfx.ts`, `engine/fireball.ts`)
// proves a video feels alive not from one effect but from layers that all
// move at once: weather falls, dust hangs, fire licks, a blast is one
// event made of nine parts. This folder is the RCM version of those
// patterns — re-written for React Three Fiber + Remotion, NOT a copy of
// Mill's plain-Three.js classes.
//
// Rules every effect here follows (Mill's rules, kept):
//   1. Pure function of time. Every position / size / alpha is f(t, seed).
//      No state accumulates between frames, so Remotion (and Coldframe,
//      whose chunks render different frame ranges on different machines)
//      can render frame 1500 without frames 0-1499 and get the same pixels.
//   2. Seeded. `rng()` from engine/world/rng.ts; never Math.random().
//   3. Points, not meshes. 3000 snowflakes are one THREE.Points with a
//      shader, not 3000 meshes — that is why Mill can afford 9000.
//   4. Layer 0 only. Mill puts particles on layer 1 because its Core
//      renders an ink pass on layer 1 separately; RCM's camera only sees
//      layer 0, so these effects deliberately do NOT call layers.set(1)
//      — that would make them invisible here.
//   5. Shake only from a world event. A blast's Flash is the only thing
//      here that shakes the camera, and it does so through WORLD_EVENTS
//      (see engine/camera/millcam.ts shakeFromWorldEvents) — never
//      continuously, never handheld.
//
// Medium counts (defaults in this folder) are ~1/3 of Mill's, because
// shader particles are the heaviest thing in swangle/CPU rendering.
// See references/effects.md for the Medium vs High table.
import type * as THREE from 'three';

export type V3 = [number, number, number];

/** Default particle counts at Medium quality (Watery: Medium first). */
export const FX_MEDIUM = {
  snow: 3000, // Mill: 9000
  rain: 3000, // Mill vfx Rain: no fixed count in Mill (per-story); 3000 reads as steady rain at 720p
  motes: 1000, // Mill: 2600
  flourCloud: 1500, // one cloud; Mill threw 5000 + 7000 + 1500 across the film
  ruinEmbers: 300, // Mill: 700
  blastEmbers: 90, // Mill buildBlast: 260
  blastDebris: 30, // Mill buildBlast: 90
  blastFire: 20, // Mill buildBlast fire puffs: 54
  blastSmoke: 26, // Mill: 70
  blastDust: 16, // Mill: 44
  blastFlames: 36, // Mill: 96 (licking flames as puffs)
  blastLeaks: 12, // Mill: 34 (pre-blast window leaks)
} as const;

/** Mill's full counts — High quality, for a final render only, and only
 *  if the frame time (swangle, or the PC GPU) still fits the budget.
 *  Do NOT start a video at High. */
export const FX_HIGH = {
  snow: 9000,
  rain: 6000,
  motes: 2600,
  flourCloud: 5000,
  ruinEmbers: 700,
  blastEmbers: 260,
  blastDebris: 90,
  blastFire: 54,
  blastSmoke: 70,
  blastDust: 44,
  blastFlames: 96,
  blastLeaks: 34,
} as const;

export {Snow, Rain, Motes} from './weather';
export {FlourCloud, Spark, PuffSystem, PuffCloud, type Puff} from './dust';
export {Flames, RuinEmbers, Fireball} from './fire';
export {Blast, buildBlast, type BlastFx} from './blast';
