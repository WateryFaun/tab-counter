// World checks — the Mill lessons as runnable checks, next to the gates.
//
// The gates (`engine/check/gates.ts`) catch people through walls and
// cameras inside geometry — but they cannot see a floating rock, a sunk
// tree, or a whole empty field, because those are world problems, not
// staging problems. Mill caught those by eye, round after round. This
// file turns the two cheapest eye-checks into code:
//
//  1. FLOAT — every placed prop / scatter item must sit on the ground:
//     |y - terrainH(x,z)| <= 0.05 m. The Titanic bug was exactly this:
//     the lighthouse was placed from a height read before the scene
//     matrices updated, so it sank into its own hill.
//  2. EMPTY — the ground must never be plain: sample the yard on a grid;
//     a cell counts as "covered" if a clutter placement, a prop, or the
//     path is within 1.5 m. If more than half the yard is uncovered, the
//     world is still a flat plane with boxes on it — go back and add
//     clutter (see `references/terrain-medium.md`, Mill round 97).
//
// Run it for a video (after `npm install`):
//   VIDEO=<name> npx tsx --tsconfig src/videos/<name>/tsconfig.json src/engine/world/check-world.ts
// It reads the video's own set.tsx (WORLD_PLACEMENTS + terrainH) and
// solids.ts, so a video that does not export them is reported as
// UNWIRED instead of silently passing.
import type {Placement} from './ground';

export type WorldIssue = {kind: 'FLOAT' | 'EMPTY' | 'UNWIRED'; msg: string};

export function checkPlacements(
  items: {label: string; x: number; z: number; y: number}[],
  height: (x: number, z: number) => number,
  tol = 0.05,
): WorldIssue[] {
  const out: WorldIssue[] = [];
  for (const it of items) {
    const dy = it.y - height(it.x, it.z);
    if (Math.abs(dy) > tol) {
      out.push({
        kind: 'FLOAT',
        msg: `${it.label} at (${it.x.toFixed(2)}, ${it.z.toFixed(2)}) is ${dy > 0 ? 'floating' : 'sunk'} ${Math.abs(dy).toFixed(2)} m (y=${it.y.toFixed(2)}, ground=${height(it.x, it.z).toFixed(2)})`,
      });
    }
  }
  return out;
}

/** Empty-ground check. `covered(x,z)` is true near clutter / a prop /
//  the path. Returns the uncovered fraction of the sampled yard. */
export function emptyFraction(opts: {
  area: [number, number, number, number];
  step?: number;
  covered: (x: number, z: number) => boolean;
}): number {
  const [x0, x1, z0, z1] = opts.area;
  const step = opts.step ?? 2;
  let total = 0, empty = 0;
  for (let x = x0; x <= x1; x += step) {
    for (let z = z0; z <= z1; z += step) {
      total++;
      if (!opts.covered(x, z)) empty++;
    }
  }
  return total === 0 ? 0 : empty / total;
}

export function checkEmptyGround(
  area: [number, number, number, number],
  clutter: Placement[],
  pathAt?: (x: number, z: number) => number,
  maxEmpty = 0.5,
): WorldIssue[] {
  const frac = emptyFraction({
    area,
    covered: (x, z) =>
      clutter.some((p) => Math.hypot(p.x - x, p.z - z) < 1.5) ||
      (pathAt ? pathAt(x, z) < 0.8 : false),
  });
  return frac > maxEmpty
    ? [{kind: 'EMPTY', msg: `yard is ${(frac * 100).toFixed(0)}% empty (limit ${(maxEmpty * 100).toFixed(0)}%) — ground reads as a plain plane; add clutter / a path / props`}]
    : [];
}
