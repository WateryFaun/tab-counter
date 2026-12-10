// Ground system — Mill pattern, adapted to RCM.
//
// Mill (`films/mill/world.ts`) does NOT use a terrain generator. Its ground
// is one big plane (420x420, 260x260 segments) whose vertices are displaced
// by ONE height function, and that SAME function is reused as `groundAt(x,z)`
// to place every pine, cottage, rock and cart — so nothing floats and
// nothing sinks. That reuse is the whole trick, and it is what the Titanic
// test got wrong (it raycast the height BEFORE the scene matrices updated,
// so the lighthouse sank into its own hill).
//
// Rules taken from Mill:
//  - One height function, used for the mesh AND for every placement.
//  - Gentle sine undulation, NOT wild noise (the ground is a stage, not
//    the subject).
//  - Flattened near buildings / actors (Mill multiplies the undulation by
//    0.1 near the mill), so feet stand on flat ground.
//  - A channel / valley cut where the story needs one (Mill: river channel
//    -1.6 m; Bola Bukit: a real downhill slope the ball rolls down).
//  - Distant hills only far away, via smoothstep (Mill: smoothstep(45,120)).
//  - The ground is never plain: see `clutter.ts`.
import * as THREE from 'three';
import {clamp01, smoothstep} from './rng';

export type TerrainOpts = {
  /** overall downhill slope, metres per metre, e.g. -0.11 rolls toward +x */
  slope?: [number, number];
  /** gentle bumps: [x, z, radius, height] Gaussian hills */
  bumps?: [number, number, number, number][];
  /** small sine undulation amplitude (default 0.05) */
  ripple?: number;
  /** flat spots: [x, z, radius] — ground forced to ~0 here (actor / building feet) */
  flatten?: [number, number, number][];
  /** a cut channel (river / valley): {axis:'x'|'z', at, halfWidth, depth} */
  channel?: {axis: 'x' | 'z'; at: number; halfWidth: number; depth: number};
  /** distant hills: {from, to, height} — smoothstep by distance from origin */
  hills?: {from: number; to: number; height: number};
};

/** Build the ONE height function for a video's world. Pure, deterministic. */
export function makeTerrainHeight(o: TerrainOpts = {}): (x: number, z: number) => number {
  const [sx, sz] = o.slope ?? [0, 0];
  const ripple = o.ripple ?? 0.05;
  const bumps = o.bumps ?? [];
  const flatten = o.flatten ?? [];
  const h0 = (x: number, z: number): number => {
    let y = sx * x + sz * z;
    for (const [bx, bz, br, bh] of bumps) {
      const d2 = (x - bx) * (x - bx) + (z - bz) * (z - bz);
      y += bh * Math.exp(-d2 / (br * br));
    }
    y += ripple * Math.sin(x * 0.7 + z * 0.3) * Math.sin(z * 0.9 - x * 0.2)
      + ripple * 0.6 * Math.sin(x * 1.9 + 1.3) * Math.sin(z * 2.3);
    if (o.channel) {
      const c = o.channel;
      const d = c.axis === 'z' ? z - c.at : x - c.at;
      // smooth channel: full depth inside, fading out over halfWidth
      y -= c.depth * (1 - smoothstep(c.halfWidth * 0.4, c.halfWidth, Math.abs(d)));
    }
    if (o.hills) {
      // Distance from the origin (Mill's world is centred on its mill;
      // a video whose world is centred elsewhere should centre its
      // hills on the same point — keep `from` beyond the yard, or the
      // hills will rise INSIDE the yard, as the template first did).
      const far = Math.hypot(x * 0.6, z);
      y += smoothstep(o.hills.from, o.hills.to, far)
        * (o.hills.height + o.hills.height * 0.4 * Math.sin(x * 0.03) * Math.sin(z * 0.05 + 1));
    }
    return y;
  };
  // Mill flattens near the mill by scaling the undulation down; Bola Bukit
  // flattens near the actor the same way. Flatten spots force ~0.
  return (x: number, z: number): number => {
    let k = 1;
    for (const [fx, fz, fr] of flatten) {
      const d = Math.hypot(x - fx, z - fz);
      k = Math.min(k, smoothstep(fr * 0.3, fr, d));
    }
    return h0(x, z) * k;
  };
}

/** Alias with Mill's name, so code ported from Mill reads the same. */
export const groundAt = (h: (x: number, z: number) => number) => h;

export type GroundColors = {
  /** base ground colours, cycled per vertex (Mill: patchy greens, never one green) */
  base: string[];
  /** darker patch colour, sprinkled at random */
  dark?: string;
  /** path colour, blended in along a path curve z ≈ pathZ(x) */
  path?: {color: string; at: (x: number, z: number) => number; width: number};
};

/** Displaced ground mesh with per-vertex colours (Mill: patchy greens +
 *  a brown path + dark blotches). Returns a BufferGeometry ready for a
 *  `lookToon({vertexColors: true})` material. */
export function makeGroundGeometry(opts: {
  w: number; d: number; segX?: number; segZ?: number;
  cx?: number; cz?: number;
  height: (x: number, z: number) => number;
  colors: GroundColors;
  seed?: number;
}): THREE.BufferGeometry {
  const {w, d} = opts;
  const segX = opts.segX ?? 52, segZ = opts.segZ ?? 44;
  const cx = opts.cx ?? 0, cz = opts.cz ?? 0;
  const g = new THREE.PlaneGeometry(w, d, segX, segZ);
  g.rotateX(-Math.PI / 2);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const tmp = new THREE.Color();
  const baseCols = opts.colors.base.map((c) => new THREE.Color(c));
  const dark = new THREE.Color(opts.colors.dark ?? '#3a5a2e');
  const pathCol = new THREE.Color(opts.colors.path?.color ?? '#8a6a42');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + cx, z = pos.getZ(i) + cz;
    pos.setY(i, opts.height(x, z));
    // deterministic per-vertex variation (hash of the index, like Bola)
    const n = ((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1;
    tmp.copy(baseCols[Math.floor(n * baseCols.length) % baseCols.length]);
    if (opts.colors.path) {
      const pd = opts.colors.path.at(x, z);
      const pk = Math.max(0, 1 - pd / opts.colors.path.width);
      tmp.lerp(pathCol, pk * 0.85);
    }
    const n2 = ((Math.sin(i * 2.71 + 1.3) * 43758.5453) % 1 + 1) % 1;
    if (n2 > 0.82) tmp.lerp(dark, 0.4);
    tmp.multiplyScalar(0.92 + 0.16 * (((Math.sin(i * 3.13) * 43758.5453) % 1 + 1) % 1));
    colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  // re-centre the geometry so callers can position it with a plain <mesh>
  g.translate(cx, 0, cz);
  g.computeVertexNormals();
  return g;
}

// ---- scatter ------------------------------------------------------------
// Mill's yard clutter: seeded placement inside a yard rectangle, with
// keepClear discs around the actors and an inYard() exclusion test.
// `scatter()` is the generic version: try N candidates, keep the ones that
// pass every rule. Deterministic for a fixed seed.

export type ScatterOpts = {
  seed: number;
  count: number;
  /** candidate area [x0, x1, z0, z1] */
  area: [number, number, number, number];
  height: (x: number, z: number) => number;
  /** discs [x, z, radius] that must stay clear (actors, hero prop, path) */
  keepClear?: [number, number, number][];
  /** extra rejection test, e.g. "not on the path" */
  ok?: (x: number, z: number) => boolean;
};

export type Placement = {x: number; z: number; y: number; s: number; r: number; c: number};

/** Seeded scatter. Returns placements already sitting on the ground
 *  (y = height(x,z)), each with a size factor s, a rotation r and a
 *  colour-pick index c. Nothing here floats: y always comes from height(). */
export function scatter(o: ScatterOpts): Placement[] {
  const out: Placement[] = [];
  let state = o.seed >>> 0;
  const rnd = () => {
    state |= 0; state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const [x0, x1, z0, z1] = o.area;
  let tries = 0;
  while (out.length < o.count && tries < o.count * 30) {
    tries++;
    const x = x0 + rnd() * (x1 - x0);
    const z = z0 + rnd() * (z1 - z0);
    if (o.keepClear?.some(([cx, cz, cr]) => Math.hypot(x - cx, z - cz) < cr)) continue;
    if (o.ok && !o.ok(x, z)) continue;
    out.push({x, z, y: o.height(x, z), s: 0.7 + rnd() * 0.7, r: rnd() * Math.PI, c: rnd()});
  }
  return out;
}

/** Mill's trodden path: a soft S-curve. pathX(z) gives the path centre at
 *  depth z; use it both for the ground-colour tint and for keepClear. */
export const makePathX = (z0: number, amp = 1.1, freq = 0.16, drift = 0.04, x0 = 0.6) =>
  (z: number): number => x0 + amp * Math.sin((z - z0) * freq) + drift * (z - z0);
export const clamp = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));
export {clamp01};
