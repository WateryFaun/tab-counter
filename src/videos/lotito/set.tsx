// Lotito set — French workshop / hangar yard, 1978-80. Fresh Medium world,
// Mill patterns (see references/world-building.md): one terrainH() for
// ground + placements, seeded scatter with keepClear, painted materials,
// a physical hangar wall with holes, a distant second element, and a
// world state driven by story time (WORLD_EVENTS in stage.ts).
//
// DO NOT import any engine/kits/* world here. The downtown / grocery /
// suburb kits in the engine are REFERENCE ONLY; a new video's world is
// built FRESH in this file, per story, at Medium quality.
//
// Every solid in this world is listed in solids.ts (derived from the same
// numbers, via engine/world/props helpers), or the gates will not see it.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {lookToon} from '../../engine/look/look';
import type {Stage} from './stage';
import {WORLD_EVENTS} from './stage';
import {makeTerrainHeight, makeGroundGeometry, scatter, makePathX, type Placement} from '../../engine/world/ground';
import {GrassTufts, Pebbles, Twigs, Lumps, Footprints, SteppingStones, PathRibbon} from '../../engine/world/clutter';
import {paintToon} from '../../engine/world/paint';
import {Barrel, Crate, Shelf, Fence, Tree, Wall, LitWindow, Lantern, FarElement} from '../../engine/world/props';
import {worldStateAt as worldState, flicker, clamp01} from '../../engine/world/state';
import {FlourCloud, Motes} from '../../engine/fx';
import type {V3} from '../../engine/core/clock';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
// Required by engine/render/Video.tsx. No shared world data: return an empty
// object; story-specific data lives in this file, not in a reused kit.
export const useSetData = () => ({} as any);
type P = {d: any; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

// ---- shared unit geometries (scaled per mesh, like engine/world/props) ----
const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 12),
  sph: new THREE.SphereGeometry(1, 16, 12),
  cone: new THREE.ConeGeometry(1, 1, 10),
  wheel: new THREE.TorusGeometry(0.33, 0.03, 8, 20),
  ring: new THREE.TorusGeometry(0.55, 0.13, 10, 24),
  disc: new THREE.CircleGeometry(0.55, 24),
};
// Cached toon materials (one per colour — lookToon() builds a new one).
const _toon = new Map<string, THREE.Material>();
const toon = (c: string): THREE.Material => {
  let m = _toon.get(c);
  if (!m) { m = lookToon({color: c}); _toon.set(c, m); }
  return m;
};
const _paint = new Map<string, THREE.Material>();
const paint = (kind: 'stone' | 'wood' | 'plaster' | 'burlap' | 'ground' | 'snow' | 'brick', base: string, seed: number): THREE.Material => {
  const k = `${kind}:${base}:${seed}`;
  let m = _paint.get(k);
  if (!m) { m = paintToon(kind, {base, seed}); _paint.set(k, m); }
  return m;
};
// v6: wing/sky dimmed (v5 overshoot: contrast 223, highlights 246) —
// Cessna white #f4f2ec -> #d5cfbf, sky #4a76ae -> #3e6596, clouds
// #e9eef4 -> #d9dee4, far elements a step darker. Michel untouched:
// his face stays the brightest thing in frame.
// v4: REAL dark masses. The v3 wides had no true black (p05 70-90):
// every toon surface is lifted by the ramp floor (~0.30) + hemi/amb
// fill, so even #571812 renders salmon and dark wood renders grey.
// MeshBasicMaterial is UNLIT — it bypasses the ramp + the fills — and
// fog is off so distance never lightens it. Used ONLY for things that
// are genuinely dark in the world: a shut hangar door in shade, contact
// shadow bands, cast shadows on the ground, the stomach cavity.
const DARK = {
  door: new THREE.MeshBasicMaterial({color: '#1a120c', fog: false}),
  band: new THREE.MeshBasicMaterial({color: '#221812', fog: false}),
  base: new THREE.MeshBasicMaterial({color: '#2a211a', fog: false}),
  cavity: new THREE.MeshBasicMaterial({color: '#2a0a08', fog: false}),
  cloudShade: new THREE.MeshBasicMaterial({color: '#7f8ba1', transparent: true, opacity: 0.9, fog: false}),
  // v6: decals softened (v5: pile shadows read as black holes in the
  // daftar wide) — inner 0.75 -> 0.55 at 0.85x scale, outer 0.35 -> 0.28
  // at 1.6x scale, so the edge falls off instead of cutting a black disc.
  shadow: new THREE.MeshBasicMaterial({color: '#191009', transparent: true, opacity: 0.55, fog: false}),
  shadowSoft: new THREE.MeshBasicMaterial({color: '#191009', transparent: true, opacity: 0.28, fog: false}),
};
// Small helpers: a box / cylinder / sphere / cone from the unit geometries.
const Bx: React.FC<{p: V3; s: V3; c: string; ry?: number; rx?: number; rz?: number}> =
  ({p, s, c, ry = 0, rx = 0, rz = 0}) => (
    <mesh geometry={GEO.box} material={toon(c)} position={p} rotation={[rx, ry, rz]} scale={s} castShadow receiveShadow />
  );
const Cy: React.FC<{p: V3; s: V3; c: string; ry?: number; rx?: number; rz?: number}> =
  ({p, s, c, ry = 0, rx = 0, rz = 0}) => (
    <mesh geometry={GEO.cyl} material={toon(c)} position={p} rotation={[rx, ry, rz]} scale={s} castShadow receiveShadow />
  );
const Sp: React.FC<{p: V3; s: V3; c: string}> =
  ({p, s, c}) => (
    <mesh geometry={GEO.sph} material={toon(c)} position={p} scale={s} castShadow receiveShadow />
  );

// ---- 1. ONE height function for ground + every placement (Mill groundAt) ----
// Concrete yard, flattened where the actors / props stand, so feet and
// walls sit on flat ground — nothing floats.
export const terrainH = makeTerrainHeight({
  ripple: 0.04,
  bumps: [[-10, -10, 5, 0.4], [10, -12, 5, 0.4], [-12, 14, 5, 0.35], [12, 14, 5, 0.35]],
  flatten: [[0, -2, 6], [0, 5.5, 4.5], [12, 6, 3.5], [0, -8, 11], [-5, 3, 2.5], [2.5, 3, 2.5], [-4.5, 10.5, 2.5], [4.5, 10.5, 2.5], [-2, 12, 2]],
  hills: {from: 26, to: 38, height: 4},
});

// The trodden path: hangar door (z=-8) → bench → yard (z=16). One curve,
// used for the ground tint AND for keepClear, like Mill's pathX.
const pathX = makePathX(-8, 1.0, 0.14, 0.03, 0.2);
const pathDist = (x: number, z: number) => Math.abs(x - pathX(z));

// ---- 2. Seeded scatter with keepClear (Mill round 97) ----
// Seed 2026 = the video's seed (one seed per video; sub-seeds per layer).
const keepClear: [number, number, number][] = [
  [0, 7.5, 1.4], [0, -2, 5.5], [1.5, 5.5, 1.8], [12, 6, 2.2],
  [-5, 3, 2.2], [-7.2, 8.8, 2.2], [-4.5, 10.5, 2.2], [4.5, 10.5, 2.2],
  [-2, 12, 1.2], [0, -8, 10.5],
];
// v2: denser, duller grass (reads as grass, not traffic cones); pebbles
// fewer and darker; scatter runs to z=20 so the near foreground of the
// wide shots is covered, not bare concrete.
const grassP = scatter({seed: 2026, count: 90, area: [-12, 12, -6, 24], height: terrainH, keepClear, ok: (x, z) => Math.abs(x) > 8 || z > 12 || z < -5});
const pebbleP = scatter({seed: 97, count: 30, area: [-12, 12, -6, 24], height: terrainH, keepClear, ok: (x, z) => pathDist(x, z) > 0.5});
const twigP = scatter({seed: 98, count: 20, area: [-12, 12, -6, 24], height: terrainH, keepClear});
const lumpP = scatter({seed: 99, count: 14, area: [-12, 12, -6, 24], height: terrainH, keepClear, ok: (x, z) => pathDist(x, z) > 0.8});
// v3: the reveal camera sits at z ~14 looking north, so the strip
// x 9..15 / z 8..14 is the reveal's foreground — but the main scatter
// area stops at x=12, so that strip was bare concrete (the v1/v2
// "empty foreground", ~30% of the reveal frame). Seeded clutter in the
// strip, same pattern as the rest; the nearest tufts fall below the
// frame's bottom edge, the rest texture the lower band.
const fgGrassP = scatter({seed: 201, count: 12, area: [9, 15, 8, 14], height: terrainH, keepClear});
const fgPebbleP = scatter({seed: 202, count: 8, area: [9, 15, 8, 14], height: terrainH, keepClear});

// Metal offcuts scattered on the floor by the bench (seeded, on the ground).
// v2: bench moved to (1.5, 5.5), so the bits move with it (+1.5 in x).
const FLOOR_BITS: [number, number, number][] = [
  [-0.1, 5.4, 0.3], [0.6, 5.9, 1.1], [1.3, 5.3, 0.7], [2.1, 6.1, 0.2],
  [2.9, 5.5, 1.4], [3.3, 6.4, 0.9], [0.3, 6.5, 0.1], [1.7, 6.6, 1.2],
];
// Oil stains + cracks on the yard concrete (v2: the pale ground needed
// variation). Flat decals on terrainH; listed in WORLD_PLACEMENTS below.
const OIL_STAINS: [number, number, number, number][] = [
  // x, z, rx, rz (flattened dark ellipses)
  [-1.5, 0.6, 0.55, 0.4], [0.8, -1.6, 0.45, 0.6], [2.1, 1.2, 0.35, 0.3], [2.3, 6.4, 0.5, 0.35],
  // v3: two more in the reveal foreground strip (x 9..15, z 8..14)
  [11.5, 9.5, 0.6, 0.45], [13.5, 11.5, 0.5, 0.4],
];
const CRACKS: [number, number, number][] = [
  // x, z, rotation
  [-3, 8, 0.7], [2, 9, -0.4], [-1, 12, 1.2], [4, 2, 0.3], [-6, 6, -0.9],
  // v3: one in the reveal foreground strip
  [12, 10, 0.5],
];
// v4: ground-projected cast shadows. The sun comes from +x/+z, so a
// shadow falls toward -x/-z by ~its height (sunOff 8, 8.2, 7.8).
// Two nested ellipses per shadow (soft outer, hard inner) read as a
// penumbra, not a stain. x, z, rx, rz, ry.
// v4r3: pile shadows are STREAKS, not blobs — each ellipse is centred
// MIDWAY between the object and its full sun-offset point and elongated
// along the sun direction (ry 2.38), so the dark touches the object's
// base and reads as a cast shadow. (v4r2 put detached blobs at the full
// offset — they read as black craters.) Tree shadows are bigger + softer.
const CAST_SHADOWS: [number, number, number, number, number][] = [
  // Cessna: wing (y 1.85, centre (0.24, -2.32)) + fuselage (y 1.15)
  [-1.56, -4.08, 5.0, 0.9, -0.65],
  [-1.1, -3.1, 3.2, 0.65, -2.22],
  // trees (canopy y ~2): (-11,-4) s1.1, (11,-5) s1.3, (-11,12) s0.9
  [-12.9, -5.8, 3.0, 2.2, 0],
  [8.75, -7.2, 3.2, 2.3, 0],
  [-12.55, 10.5, 2.6, 2.0, 0],
  // streaks: workbench, chandelier frame, TV pile, cart pile, bikes,
  // barrel, stomach display (kept clear of Michel's feet at z ~6.5),
  // fence (long thin streak)
  [1.01, 5.03, 1.8, 1.0, 2.38],
  [-8.38, 7.66, 2.4, 0.9, 2.38],
  [-5.09, 9.93, 2.0, 1.1, 2.38],
  [4.01, 10.03, 1.9, 1.1, 2.38],
  [-5.34, 3.17, 2.0, 1.0, 2.38],
  [-4.97, 6.05, 1.1, 0.8, 2.38],
  [11.0, 4.8, 1.7, 0.9, 2.38],
  [-13.0, 8.0, 0.8, 4.5, 0],
];
// Cut bits on the bench top (appear as the sheet is cut, 'cut' event).
const BENCH_BITS: [number, number][] = [[0.35, 0.1], [0.55, -0.15], [0.7, 0.15], [0.25, -0.2], [0.85, 0.0]];

// Props, placed by hand (story pieces, not scatter) — each sits on terrainH.
const PROPS = {
  barrel: {p: [-4.5, terrainH(-4.5, 6.5), 6.5] as V3, color: '#a03a30'},
  crate: {p: [4.5, terrainH(4.5, 6.8), 6.8] as V3, color: '#2f6f9a'},
  crate2: {p: [4.45, terrainH(4.45, 6.75), 6.75] as V3, color: '#8a5e3c'},
  trees: [
    {p: [-11, terrainH(-11, -4), -4] as V3, s: 1.1},
    {p: [11, terrainH(11, -5), -5] as V3, s: 1.3},
    {p: [-11, terrainH(-11, 12), 12] as V3, s: 0.9},
  ],
};

// Everything the world-check reads: clutter + props, all with y from terrainH.
export type WorldPlacement = {label: string; x: number; z: number; y: number; kind: 'clutter' | 'prop'};
export const WORLD_PLACEMENTS: WorldPlacement[] = [
  ...grassP.map((p, i) => ({label: `grass ${i}`, x: p.x, z: p.z, y: p.y, kind: 'clutter' as const})),
  ...pebbleP.map((p, i) => ({label: `pebble ${i}`, x: p.x, z: p.z, y: p.y, kind: 'clutter' as const})),
  ...twigP.map((p, i) => ({label: `twig ${i}`, x: p.x, z: p.z, y: p.y, kind: 'clutter' as const})),
  ...lumpP.map((p, i) => ({label: `lump ${i}`, x: p.x, z: p.z, y: p.y, kind: 'clutter' as const})),
  ...fgGrassP.map((p, i) => ({label: `fg grass ${i}`, x: p.x, z: p.z, y: p.y, kind: 'clutter' as const})),
  ...fgPebbleP.map((p, i) => ({label: `fg pebble ${i}`, x: p.x, z: p.z, y: p.y, kind: 'clutter' as const})),
  ...FLOOR_BITS.map((b, i) => ({label: `metal bit ${i}`, x: b[0], z: b[1], y: terrainH(b[0], b[1]), kind: 'prop' as const})),
  {label: 'barrel', x: PROPS.barrel.p[0], z: PROPS.barrel.p[2], y: PROPS.barrel.p[1], kind: 'prop'},
  {label: 'crate', x: PROPS.crate.p[0], z: PROPS.crate.p[2], y: PROPS.crate.p[1], kind: 'prop'},
  {label: 'cessna', x: 0, z: -2, y: terrainH(0, -2), kind: 'prop'},
  {label: 'workbench', x: 1.5, z: 5.5, y: terrainH(1.5, 5.5), kind: 'prop'},
  {label: 'stomach display', x: 12, z: 6, y: terrainH(12, 6), kind: 'prop'},
  {label: 'bicycle pile', x: -5, z: 3, y: terrainH(-5, 3), kind: 'prop'},
  {label: 'chandelier frame', x: -7.2, z: 8.8, y: terrainH(-7.2, 8.8), kind: 'prop'},
  {label: 'tv pile', x: -4.5, z: 10.5, y: terrainH(-4.5, 10.5), kind: 'prop'},
  {label: 'cart pile', x: 4.5, z: 10.5, y: terrainH(4.5, 10.5), kind: 'prop'},
  ...PROPS.trees.map((t, i) => ({label: `tree ${i}`, x: t.p[0], z: t.p[2], y: t.p[1], kind: 'prop' as const})),
  ...OIL_STAINS.map((s, i) => ({label: `oil stain ${i}`, x: s[0], z: s[1], y: terrainH(s[0], s[1]), kind: 'prop' as const})),
  ...CRACKS.map((c, i) => ({label: `crack ${i}`, x: c[0], z: c[1], y: terrainH(c[0], c[1]), kind: 'prop' as const})),
  ...CAST_SHADOWS.map((s, i) => ({label: `cast shadow ${i}`, x: s[0], z: s[1], y: terrainH(s[0], s[1]), kind: 'prop' as const})),
];

 // v2: ground + clutter dulled down (v1 was pale + the bright-green tufts
// read as traffic cones, the pale lumps as snow).
// v4: ground dulled one more step — v3's pale concrete was ~55% of the
// daftar frame at luma ~150, the single biggest brightness driver.
const CONCRETE = ['#6e675e', '#655e55', '#756d63', '#686058', '#70685c'];
const GREENS = ['#46682c', '#526e33', '#3c5a28', '#5a7030', '#435f2a'];
const ROCK_COLS = ['#7a7268', '#6b655c', '#8a8578', '#5e584e'];
// The cut face of the stomach points at the yard (+z, where the reveal
// camera sits) so it reads from a front-on shot, not just from one side.

// ---- hero prop: Cessna 150 (the most detailed thing in frame) ----
// Built from primitives + toon paint, NOT one box: fuselage + nose +
// tail cone, high wing with red tips, tail fin + stabiliser, 4 windows,
// propeller, 3 wheels with struts. Nose points +z (at the camera at hook).
// v2: rotated 3/4 to the camera (ry -0.65) so the wing reads diagonally
// and the fuselage side + nose + prop face the hook/makan cameras —
// nose-on, the plane was a white bar + a circle. Nose tip lands at
// (-2.0, 0.7), right wingtip at (4.1, 0.6), left wingtip at (-3.6, -5.2).
const Cessna: React.FC = () => (
  <group position={[0, terrainH(0, -2), -2]} rotation={[0, -0.65, 0]}>
    {/* fuselage + nose + tail */}
    <mesh geometry={GEO.cyl} material={toon('#d5cfbf')} position={[0, 1.15, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.55, 5.2, 0.55]} castShadow receiveShadow />
    <mesh geometry={GEO.cone} material={toon('#d5cfbf')} position={[0, 1.15, 2.9]} rotation={[Math.PI / 2, 0, 0]} scale={[0.5, 0.8, 0.5]} castShadow />
    <mesh geometry={GEO.cone} material={toon('#d5cfbf')} position={[0, 1.2, -2.9]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.5, 0.9, 0.5]} castShadow />
    {/* red cheatline band + side stripes along the whole fuselage (v2) */}
    <mesh geometry={GEO.cyl} material={toon('#c03a2a')} position={[0, 1.15, 1.6]} rotation={[Math.PI / 2, 0, 0]} scale={[0.56, 0.6, 0.56]} castShadow />
    <Bx p={[-0.56, 1.12, 0]} s={[0.05, 0.09, 5.0]} c="#c03a2a" />
    <Bx p={[0.56, 1.12, 0]} s={[0.05, 0.09, 5.0]} c="#c03a2a" />
    {/* high wing + red tips */}
    <Bx p={[0, 1.85, -0.4]} s={[9.5, 0.12, 1.4]} c="#d5cfbf" />
    <Bx p={[-4.55, 1.85, -0.4]} s={[0.5, 0.13, 1.42]} c="#c03a2a" />
    <Bx p={[4.55, 1.85, -0.4]} s={[0.5, 0.13, 1.42]} c="#c03a2a" />
    {/* tail fin + stabiliser */}
    <Bx p={[0, 2.0, -2.9]} s={[0.12, 1.15, 1.0]} c="#c03a2a" />
    <Bx p={[0, 1.55, -2.9]} s={[2.4, 0.08, 0.75]} c="#d5cfbf" />
    {/* 4 side windows + windshield — bigger + darker (v2: they were
        pale slits, invisible from the wide shots) */}
    {[-0.53, 0.53].map((x) => [0.9, -0.2].map((z) => (
      <Bx key={`${x},${z}`} p={[x, 1.35, z]} s={[0.05, 0.5, 0.7]} c="#1d303e" />
    )))}
    <Bx p={[0, 1.42, 1.55]} s={[1.05, 0.62, 0.05]} c="#1d303e" rx={-0.35} />
    {/* propeller: hub + two crossed blades */}
    <Sp p={[0, 1.15, 3.35]} s={[0.12, 0.12, 0.12]} c="#2a2628" />
    <Bx p={[0, 1.15, 3.42]} s={[0.14, 1.6, 0.05]} c="#2a2628" />
    <Bx p={[0, 1.15, 3.42]} s={[0.14, 1.6, 0.05]} c="#2a2628" rz={Math.PI / 2} />
    {/* wheels + struts (v2: mains enlarged so they read from the wides) */}
    {[-0.7, 0.7].map((x) => (
      <group key={x}>
        <mesh geometry={GEO.cyl} material={toon('#1e1c1e')} position={[x, 0.36, -0.6]} rotation={[0, 0, Math.PI / 2]} scale={[0.36, 0.14, 0.36]} castShadow />
        <Bx p={[x * 0.85, 0.7, -0.6]} s={[0.06, 0.6, 0.06]} c="#9aa0a8" rz={x > 0 ? 0.3 : -0.3} />
      </group>
    ))}
    <mesh geometry={GEO.cyl} material={toon('#1e1c1e')} position={[0, 0.28, 1.6]} rotation={[0, 0, Math.PI / 2]} scale={[0.24, 0.1, 0.24]} castShadow />
    <Bx p={[0, 0.6, 1.6]} s={[0.06, 0.55, 0.06]} c="#9aa0a8" />
  </group>
);

// ---- piles of eaten things (2-4 of each kind, never the full 18/15/7/6) ----
const Bike: React.FC<{p: V3; ry: number; c: string}> = ({p, ry, c}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-0.55, 0.55].map((x) => (
      <mesh key={x} geometry={GEO.wheel} material={toon('#1e1c1e')} position={[x, 0.33, 0]} castShadow />
    ))}
    <Bx p={[0, 0.62, 0]} s={[0.9, 0.04, 0.04]} c={c} />
    <Bx p={[0.25, 0.45, 0]} s={[0.04, 0.75, 0.04]} c={c} rz={0.5} />
    <Bx p={[-0.35, 0.5, 0]} s={[0.5, 0.03, 0.03]} c={c} rz={-0.6} />
    <Bx p={[-0.15, 0.68, 0]} s={[0.22, 0.04, 0.08]} c="#2a2628" />
    <Bx p={[0.55, 0.68, 0]} s={[0.04, 0.04, 0.4]} c="#9aa0a8" />
  </group>
);
const Cart: React.FC<{p: V3; ry: number}> = ({p, ry}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {/* v2: basket panels darkened (#b8bcc2 -> #8a9098) — at daftar distance
        the light-grey panels blew out to white cubes; mid-grey still reads
        as metal but no longer as snow */}
    <Bx p={[0, 0.55, 0]} s={[0.8, 0.05, 0.5]} c="#7a8088" />
    <Bx p={[0, 0.75, 0.24]} s={[0.8, 0.4, 0.03]} c="#8a9098" />
    <Bx p={[0, 0.75, -0.24]} s={[0.8, 0.4, 0.03]} c="#8a9098" />
    <Bx p={[0.39, 0.75, 0]} s={[0.03, 0.4, 0.5]} c="#8a9098" />
    <Bx p={[-0.39, 0.75, 0]} s={[0.03, 0.4, 0.5]} c="#8a9098" />
    <Cy p={[-0.48, 0.95, 0]} s={[0.03, 0.5, 0.03]} c="#2a2628" rz={Math.PI / 2} />
    {[-0.3, 0.3].map((z) => [-0.35, 0.35].map((x) => (
      <Cy key={`${x},${z}`} p={[x, 0.08, z]} s={[0.07, 0.05, 0.07]} c="#1e1c1e" />
    )))}
  </group>
);
const Tv: React.FC<{p: V3; ry: number}> = ({p, ry}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx p={[0, 0.33, 0]} s={[0.9, 0.65, 0.5]} c="#3a3230" />
    <Bx p={[0, 0.38, 0.26]} s={[0.6, 0.45, 0.02]} c="#9ab8c8" />
    <Cy p={[0.32, 0.3, 0.26]} s={[0.04, 0.04, 0.04]} c="#d8b040" rx={Math.PI / 2} />
    <Cy p={[0.32, 0.18, 0.26]} s={[0.04, 0.04, 0.04]} c="#d8b040" rx={Math.PI / 2} />
    <Cy p={[-0.2, 0.85, 0]} s={[0.015, 0.6, 0.015]} c="#9aa0a8" rz={0.5} />
    <Cy p={[0.2, 0.85, 0]} s={[0.015, 0.6, 0.015]} c="#9aa0a8" rz={-0.5} />
  </group>
);
const Chandelier: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <Cy p={[0, 0.25, 0]} s={[0.02, 0.5, 0.02]} c="#2a2628" />
    <Cy p={[0, -0.05, 0]} s={[0.05, 0.5, 0.05]} c="#c9a24a" />
    {[0, 2.1, 4.2].map((a) => (
      <group key={a} rotation={[0, a, 0]}>
        <Bx p={[0.28, -0.05, 0]} s={[0.5, 0.04, 0.04]} c="#c9a24a" />
        <Cy p={[0.5, 0.12, 0]} s={[0.04, 0.22, 0.04]} c="#f4ead6" />
        <Sp p={[0.5, 0.26, 0]} s={[0.03, 0.05, 0.03]} c="#ffb35e" />
      </group>
    ))}
  </group>
);

// ---- stomach cross-section display (x=12, z=6) ----
// v3: the v1/v2 stomach was one symmetric pink oval + a concentric red
// disc — it read as a giant eyeball. Now a J-SHAPE: esophagus tube in
// from the top-left, fundus bulge upper-left, body curving down, pylorus
// out bottom-right; dull rose outside (v6: #b78a7b, was #c98f84 — the
// reveal ran bright, darkest shot 98 vs P136's <70; dimming the stomach
// + chart a step helps a little without touching readability), NOT
// bright pink. The
// cut face is a TILTED opening (long axis upper-left -> lower-right,
// following the J curve) with a THICK pale wall rim, a dark cavity, a
// yellow-green acid pool at the world-bottom of the cavity, and
// fist-sized metal bits that sink + shrink across the reveal.
const STOMACH_BITS: [number, number, number][] = [
  // x, y, rz — in display-group coords, inside the cavity opening
  [-0.18, 2.2, 0.2], [0.22, 1.95, -0.3], [0.02, 2.4, 0.5], [0.3, 1.72, 0.1],
];
const Stomach: React.FC<{dissolve: number}> = ({dissolve}) => (<>
  {/* esophagus: tube in from the top, leaning slightly left */}
  <Cy p={[-0.55, 3.0, 0]} s={[0.2, 0.62, 0.2]} c="#ab7d6c" rz={0.12} />
  {/* fundus: upper-left bulge */}
  <Sp p={[-0.5, 2.5, 0]} s={[0.62, 0.62, 0.45]} c="#b78a7b" />
  {/* body: the main sac */}
  <Sp p={[0.05, 1.95, 0]} s={[0.85, 0.8, 0.48]} c="#b78a7b" />
  {/* antrum: lower curve toward the pylorus */}
  <Sp p={[0.6, 1.45, 0]} s={[0.55, 0.5, 0.42]} c="#b78a7b" />
  {/* pylorus: small exit tube, bottom-right, pointing down-right */}
  <Cy p={[1.02, 1.22, 0]} s={[0.13, 0.5, 0.13]} c="#a8786a" rz={1.1} />
  <Cy p={[0.88, 1.3, 0]} s={[0.17, 0.14, 0.17]} c="#96604f" rz={1.1} />
  {/* cut face: tilted opening on the front of the body (+z), long axis
      upper-left -> lower-right so it is NOT a concentric circle.
      v3r2: the cut group sits at z 0.52 — PROUD of the body sphere's
      front surface (z 0.48 at the centre). At z 0.42 it was buried
      inside the sphere and the "cavity" on screen was just the sphere's
      own pale-pink skin, which is why v3r1 read as a donut. */}
  <group position={[0, 2.0, 0.52]} rotation={[0, 0, 0.45]}>
    {/* thick wall: pale rim, ~2x a normal wall (compare the thin slice
        on the tabletop, left) — the rim is the lightest thing here so
        the thickness reads even at a glance */}
    <mesh geometry={GEO.ring} material={toon('#ddb8a2')} position={[0, 0, 0]} scale={[0.8, 1.1, 0.5]} castShadow />
    {/* cavity: dark, recessed behind the rim. v4: MeshBasicMaterial
        #2a0a08 — the toon #571812 rendered salmon (ramp floor + fill
        lift dark reds); basic material stays a near-black maroon hole. */}
    <mesh geometry={GEO.disc} material={DARK.cavity} position={[0, 0, -0.03]} scale={[0.72, 1.02, 1]} />
    {/* inner lining: darker red ring just inside the pale rim */}
    <mesh geometry={GEO.ring} material={toon('#8a2a20')} position={[0, 0, -0.01]} scale={[0.62, 0.88, 0.3]} />
  </group>
  {/* acid pool: yellow-green, pooled at the WORLD-bottom of the cavity
      (sibling of the tilted cut group, so it stays level). v3r2: z
      0.44 -> 0.50, in front of the cavity disc (0.49) now that the cut
      face sits proud of the body. v4: enlarged ~1.7x in area (was a
      small yellow smudge) so it reads as a pool; still inside the
      opening (checked against the tilted ellipse). */}
  <mesh geometry={GEO.disc} material={toon('#b5bd3a')} position={[0.33, 1.7, 0.5]} scale={[0.64, 0.26, 1]} />
  <mesh geometry={GEO.disc} material={toon('#ccd64a')} position={[0.33, 1.78, 0.51]} scale={[0.44, 0.09, 1]} />
  {/* metal bits: fist-sized, metallic grey — they SINK + SHRINK as the
      acid dissolves them across the reveal (31 -> 40 s). v3r2: darker
      grey (#5c6066, was #8a9098 — that blew out to white) and z 0.55,
      in front of the cavity disc. */}
  {STOMACH_BITS.map(([bx, by, br], i) => (
    <mesh key={i} geometry={GEO.box} material={toon('#5c6066')} position={[bx, by - 0.3 * dissolve, 0.55]} rotation={[0, 0, br]} scale={[0.26 * (1 - 0.55 * dissolve), 0.2 * (1 - 0.55 * dissolve), 0.1]} castShadow />
  ))}
  {/* normal-wall comparison slice: a small tube section on the tabletop,
      cut face toward the camera — its wall is a THIN ring, half the
      stomach rim's thickness, so "dua kali lebih tebal" is visible */}
  <Cy p={[-0.95, 1.2, 0.35]} s={[0.13, 0.3, 0.13]} c="#b78a7b" rx={Math.PI / 2} />
  <mesh geometry={GEO.ring} material={toon('#ddb8a2')} position={[-0.95, 1.2, 0.52]} scale={[0.24, 0.24, 0.3]} />
  <mesh geometry={GEO.disc} material={DARK.cavity} position={[-0.95, 1.2, 0.505]} scale={[0.2, 0.2, 1]} />
</>);

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const t = f / 30;
  // ---- 7. World state over story time (Mill lanternState / door / planks) ----
  const ws = worldState(t, WORLD_EVENTS);
  const cutK = ws.k.cut ?? 0, revealK = ws.k.reveal ?? 0, payoffK = ws.k.payoff ?? 0;
  // Metal bits inside the stomach dissolve across the reveal (31-40 s).
  const dissolve = clamp01((t - 31) / 9);
  const lampLit = flicker(t, 3) * revealK;

  // v2: ground extended (w 44, d 44) so the wide shots' bottom edge is
  // yard, not the void past the ground edge (v1 f1250's pale-blue band);
  // path tint narrower + duller so the orange ribbon stops dominating.
  const ground = useMemo(() => makeGroundGeometry({
    w: 44, d: 44, cx: 0, cz: 4, height: terrainH,
    colors: {
      base: CONCRETE,
      dark: '#2e2822',
      path: {color: '#715637', at: pathDist, width: 0.55},
    },
  }), []);
  const mats = useMemo(() => ({
    ground: lookToon({vertexColors: true}),
    // v6: sky a step deeper again (#4a76ae -> #3e6596) and clouds dimmer
    // (#e9eef4 -> #d9dee4) — v5 overshot contrast/highlights (223/246)
    // when the fast camera swept the white wing + bright sky.
    // v4: sky a step deeper (#5a8ec2 -> #4a76ae) and clouds off-white
    // with a dark underside — the v3 wides were ~25% bright blue sky
    // topped with near-white cloud slabs.
    sky: new THREE.MeshBasicMaterial({color: '#3e6596', side: THREE.BackSide, fog: false}),
    cloud: new THREE.MeshBasicMaterial({color: '#d9dee4', transparent: true, opacity: 0.85, fog: false}),
    benchTop: paint('wood', '#7a5a38', 46),
    glass: new THREE.MeshBasicMaterial({color: '#b8d8e8', transparent: true, opacity: 0.55}),
  }), []);
  const gy = (x: number, z: number) => terrainH(x, z);

  return (<>
    {/* sky: gradient cylinder + big clouds (Mill: sky is never a flat colour).
        v2: sky darker / less saturated (#5a8ec2), clouds lower + more of them
        so the top of the wide shots is cloud, not empty blue. */}
    <mesh geometry={new THREE.CylinderGeometry(120, 120, 80, 32, 1, true)} material={mats.sky} position={[0, 30, 0]} />
    {[
      {x: -24, y: 14, z: -30, s: 9}, {x: -6, y: 16, z: -38, s: 12}, {x: 12, y: 13, z: -28, s: 8},
      {x: 26, y: 15, z: -34, s: 10}, {x: -30, y: 13, z: -12, s: 8}, {x: 30, y: 14, z: -10, s: 7},
    ].map((c, i) => (
      <group key={'cl' + i} position={[c.x, c.y, c.z]}>
        <mesh geometry={new THREE.SphereGeometry(1, 16, 12)} material={mats.cloud} scale={[c.s, c.s * 0.32, c.s * 0.5]} />
        <mesh geometry={new THREE.SphereGeometry(1, 16, 12)} material={mats.cloud} position={[c.s * 0.55, c.s * 0.08, 0]} scale={[c.s * 0.6, c.s * 0.26, c.s * 0.4]} />
        {/* v4: dark underside — the camera looks up at the clouds' lower
            faces, so this is the side that fills the frame */}
        <mesh geometry={new THREE.SphereGeometry(1, 16, 12)} material={DARK.cloudShade} position={[c.s * 0.1, -c.s * 0.12, 0]} scale={[c.s * 0.85, c.s * 0.2, c.s * 0.42]} />
      </group>
    ))}

    {/* ---- 6. Distant second element: far French rooftops + a mountain ---- */}
    {/* v4: far buildings/mountain darkened — the pale lavender-blue
        slabs were among the brightest things in the daftar wide */}
    <FarElement p={[-15, gy(-15, -18), -18]} kind="building" h={6} color="#42506c" />
    <FarElement p={[15, gy(15, -18), -18]} kind="building" h={7} color="#42506c" />
    <FarElement p={[-20, gy(-20, -20), -20]} kind="mountain" h={9} color="#36536e" />

    {/* ---- 4. Physical hangar wall with holes (Mill): big door + 2 windows ---- */}
    <Wall p={[0, 0, -8]} w={20} h={5} t={0.4}
      holes={[[1.5, 3.0, 3.5, 4.2], [16.5, 3.0, 18.5, 4.2], [8, 0, 12, 4.2]]}
      kind="brick" />
    {/* v4: dark shadow bands on the wall — a strip under the roof edge
        (y 4.3..5.0, above the window tops at 4.25) and a dark plinth
        along the foot (replaces the v2 pale stone strips). Both are
        unlit basic material: the toon ramp would lift them to grey. */}
    <mesh geometry={GEO.box} material={DARK.band} position={[0, 4.65, -7.76]} scale={[20, 0.7, 0.1]} />
    <mesh geometry={GEO.box} material={DARK.base} position={[-6.1, 0.25, -7.72]} scale={[7.8, 0.5, 0.16]} />
    <mesh geometry={GEO.box} material={DARK.base} position={[6.1, 0.25, -7.72]} scale={[7.8, 0.5, 0.16]} />
    {/* lit windows: drawn interiors (Mill round 86), not flat yellow panes */}
    <LitWindow p={[-7.5, 3.6, -7.76]} k={0} />
    <LitWindow p={[7.5, 3.6, -7.76]} k={1} />
    {/* hangar door panel: shut until the payoff, then slides open onto a warm glow.
        v4: unlit near-black — a shut hangar door in the wall's shade reads
        as a dark mass, not a grey-brown board. */}
    <mesh geometry={GEO.box} material={DARK.door} position={[-4.0 * payoffK, 2.1, -7.7]} scale={[4, 4.2, 0.12]} />
    <mesh position={[0, 2.1, -8.6]}>
      <planeGeometry args={[4, 4.2]} />
      <meshBasicMaterial color="#ffb35e" transparent opacity={0.15 + 0.6 * payoffK} />
    </mesh>
    {/* shelf against the hangar wall, crammed like Mill round 120 */}
    <Shelf p={[-6, gy(-6, -7.4), -7.4]} ry={0} />

    {/* ---- hero prop: the whole Cessna 150 ---- */}
    <Cessna />

    {/* ---- workbench (1.5, 5.5): v2 moved it out of the plane's sightline
        (was (0, 4), dead centre in front of the fuselage from the hook /
        makan cameras) and a touch closer to Michel at (0, 7.5) ---- */}
    <group position={[1.5, gy(1.5, 5.5), 5.5]}>
      <mesh geometry={GEO.box} material={mats.benchTop} position={[0, 0.92, 0]} scale={[2.2, 0.12, 0.9]} castShadow receiveShadow />
      {[-0.95, 0.95].map((x) => [-0.35, 0.35].map((z) => (
        <Bx key={`${x},${z}`} p={[x, 0.45, z]} s={[0.1, 0.9, 0.1]} c="#5a3d2a" />
      )))}
      <Bx p={[0, 0.3, 0]} s={[2.0, 0.06, 0.7]} c="#6a4a30" />
      {/* vice */}
      <Bx p={[-0.8, 1.05, 0]} s={[0.25, 0.18, 0.2]} c="#2a2628" />
      <Cy p={[-0.8, 1.12, 0]} s={[0.02, 0.4, 0.02]} c="#9aa0a8" rz={Math.PI / 2} />
      {/* hammer + wrench + saw */}
      <Cy p={[0.5, 1.0, 0.1]} s={[0.03, 0.35, 0.03]} c="#8a5e3c" rz={1.2} />
      <Bx p={[0.62, 1.08, 0.1]} s={[0.16, 0.08, 0.08]} c="#4a4a58" />
      <Bx p={[0.7, 1.0, -0.15]} s={[0.05, 0.3, 0.02]} c="#9aa0a8" rz={0.4} />
      <Bx p={[-0.4, 1.0, 0.2]} s={[0.4, 0.1, 0.02]} c="#b8bcc2" />
      {/* mineral-oil bottle (amber) + glass of water */}
      <Cy p={[0.95, 1.13, 0.15]} s={[0.09, 0.3, 0.09]} c="#c98a2a" />
      <Cy p={[0.95, 1.3, 0.15]} s={[0.04, 0.1, 0.04]} c="#8a5e2a" />
      <mesh geometry={GEO.cyl} material={mats.glass} position={[-0.95, 1.06, -0.2]} scale={[0.07, 0.16, 0.07]} />
      <Cy p={[-0.95, 1.03, -0.2]} s={[0.06, 0.08, 0.06]} c="#7fb2d8" />
      {/* metal sheet: shrinks as it is cut ('cut' event) */}
      <mesh geometry={GEO.box} material={toon('#9aa0a8')} position={[0.1, 1.0, 0]} scale={[0.5 * (1 - 0.6 * cutK), 0.02, 0.35]} castShadow />
      {/* cut bits: appear as the sheet is cut */}
      {BENCH_BITS.map(([bx, bz], i) => (
        <mesh key={i} geometry={GEO.box} material={toon('#7a7e84')} position={[bx, 1.0, bz]} scale={[0.09 * (0.15 + 0.85 * cutK), 0.03, 0.07 * (0.15 + 0.85 * cutK)]} castShadow />
      ))}
    </group>
    {/* metal offcuts on the floor by the bench */}
    {FLOOR_BITS.map(([bx, bz, br], i) => (
      <mesh key={i} geometry={GEO.box} material={toon('#8a8e94')} position={[bx, gy(bx, bz) + 0.015, bz]} rotation={[0, br, 0]} scale={[0.16, 0.03, 0.11]} castShadow />
    ))}

    <group position={[12, gy(12, 6), 6]}>
      {/* stand — tabletop widened (1.6 -> 2.0) so the comparison slice
          fits on it, left of the stomach */}
      {[-0.85, 0.85].map((x) => [-0.5, 0.5].map((z) => (
        <Bx key={`${x},${z}`} p={[x, 0.55, z]} s={[0.12, 1.1, 0.12]} c="#5a3d2a" />
      )))}
      <Bx p={[0, 1.05, 0]} s={[2.0, 0.1, 1.2]} c="#6a4a30" />
      {/* gantry + lamp (lights up at 'reveal') */}
      <Bx p={[-1.1, 1.7, 0]} s={[0.12, 3.4, 0.12]} c="#4a4a58" />
      <Bx p={[1.1, 1.7, 0]} s={[0.12, 3.4, 0.12]} c="#4a4a58" />
      <Bx p={[0, 3.4, 0]} s={[2.4, 0.12, 0.12]} c="#4a4a58" />
      {/* stomach: J-shape + cut face (see Stomach above) */}
      <Stomach dissolve={dissolve} />
    </group>
    <Lantern p={[12, 3.4, 6]} chain={0.5} lit={lampLit} />
    {/* doctor's chart beside the display — v3: board faces +z (the reveal
        camera). v1/v2 it faced +/-x, so from the front-on reveal camera
        it was only a thin white edge. */}
    <group position={[14.3, gy(14.3, 4.6), 4.6]}>
      <Bx p={[-0.35, 0.5, 0]} s={[0.08, 1.0, 0.08]} c="#5a3d2a" />
      <Bx p={[0.35, 0.5, 0]} s={[0.08, 1.0, 0.08]} c="#5a3d2a" />
      <Bx p={[0, 1.35, 0]} s={[0.95, 1.2, 0.06]} c="#ddd5bf" />
      <Bx p={[0, 1.82, 0.045]} s={[0.8, 0.1, 0.02]} c="#2f6f9a" />
      <Bx p={[0, 1.55, 0.045]} s={[0.5, 0.08, 0.02]} c="#c03a2a" />
      <Bx p={[0, 1.35, 0.045]} s={[0.65, 0.08, 0.02]} c="#2f7f86" />
      <Bx p={[0, 1.15, 0.045]} s={[0.4, 0.08, 0.02]} c="#c03a2a" />
    </group>

    {/* ---- piles of eaten things (bikes front-left, TVs + carts back row,
        chandelier frame far west — v2: the tall frame no longer stands
        between any camera and the plane or the piles) ---- */}
    <Bike p={[-5, gy(-5, 2.8), 2.8]} ry={0.4} c="#c03a2a" />
    <Bike p={[-4.2, gy(-4.2, 3.9), 3.9]} ry={-0.3} c="#2f7f86" />
    <Bike p={[-5.8, gy(-5.8, 4.2), 4.2]} ry={1.2} c="#2f6f9a" />
    <Tv p={[-4.5, gy(-4.5, 10.3), 10.3]} ry={0.3} />
    <Tv p={[-3.5, gy(-3.5, 11.2), 11.2]} ry={-0.4} />
    <Tv p={[-5.5, gy(-5.5, 11.3), 11.3]} ry={1.0} />
    <Cart p={[4.5, gy(4.5, 10.3), 10.3]} ry={0.2} />
    <Cart p={[5.3, gy(5.3, 11.3), 11.3]} ry={-0.5} />
    <Cart p={[3.7, gy(3.7, 11.4), 11.4]} ry={0.9} />
    {/* chandeliers hanging from a frame — v2 moved to the far west side
        (-7.2, 8.8): was (2.5, 3), crossing the right wing from the hook
        camera and blocking the nose from the makan camera. Now it is out
        of both frames and clear of the daftar sightlines to the bikes. */}
    <group position={[-7.2, gy(-7.2, 8.8), 8.8]}>
      <Bx p={[-1.0, 1.2, 0]} s={[0.12, 2.4, 0.12]} c="#5a3d2a" />
      <Bx p={[1.0, 1.2, 0]} s={[0.12, 2.4, 0.12]} c="#5a3d2a" />
      <Bx p={[0, 2.4, 0]} s={[2.2, 0.1, 0.1]} c="#5a3d2a" />
      <Chandelier p={[-0.5, 2.1, 0]} />
      <Chandelier p={[0.5, 2.1, 0]} />
    </group>

    {/* ---- 8. Effects: dust when cutting, motes in the hangar air ----
        Only what the story needs: FlourCloud puffs at the bench during
        the makan shot, Motes drifting through the yard. NO Rain / Blast /
        Flames — none of those happen in this story. All pure functions
        of story time, seeded. */}
    <FlourCloud t={t} origin={[1.7, 1.1, 5.7]} size={0.5} throwAt={13} seed={31} count={900} />
    <FlourCloud t={t} origin={[1.7, 1.1, 5.7]} size={0.5} throwAt={20} seed={32} count={900} />
    <Motes t={t} count={1000} seed={11} min={[-10, 0.3, -6]} max={[14, 5, 13]} focus={[12, 2.2, 6]} focusI={1.0} />

    {/* ---- ground + path + clutter (Mill round 97) ---- */}
    <mesh geometry={ground} material={mats.ground} receiveShadow />
    <PathRibbon fromZ={-8} toZ={16} pathX={pathX} height={terrainH} width={1.15} />
    {/* oil stains + cracks on the yard concrete (v2: ground variation) */}
    {OIL_STAINS.map(([ox, oz, rx, rz], i) => (
      <mesh key={'oil' + i} geometry={GEO.cyl} material={toon('#3a3230')} position={[ox, gy(ox, oz) + 0.02, oz]} scale={[rx, 0.02, rz]} receiveShadow />
    ))}
    {CRACKS.map(([cx, cz, cr], i) => (
      <mesh key={'cr' + i} geometry={GEO.box} material={toon('#4a4238')} position={[cx, gy(cx, cz) + 0.015, cz]} rotation={[0, cr, 0]} scale={[0.7, 0.01, 0.04]} receiveShadow />
    ))}
    {/* v4: cast-shadow decals (see CAST_SHADOWS above) */}
    {CAST_SHADOWS.map(([sx, sz, rx, rz, ry], i) => (
      <group key={'sh' + i}>
        <mesh geometry={GEO.cyl} material={DARK.shadowSoft} position={[sx, gy(sx, sz) + 0.012, sz]} rotation={[0, ry, 0]} scale={[rx * 1.6, 0.02, rz * 1.6]} />
        <mesh geometry={GEO.cyl} material={DARK.shadow} position={[sx, gy(sx, sz) + 0.028, sz]} rotation={[0, ry, 0]} scale={[rx * 0.85, 0.02, rz * 0.85]} />
      </group>
    ))}
    <GrassTufts p={grassP as Placement[]} colors={GREENS} />
    <Pebbles p={pebbleP as Placement[]} colors={ROCK_COLS} />
    {/* v3: foreground clutter for the reveal (see fgGrassP above) */}
    <GrassTufts p={fgGrassP as Placement[]} colors={GREENS} />
    <Pebbles p={fgPebbleP as Placement[]} colors={ROCK_COLS} />
    <Twigs p={twigP as Placement[]} colors={['#5e4a40', '#6b5a48']} />
    {/* v2: lumps DARKER than the ground (was mid-grey, same tone as the
        concrete) — a flattened sphere's sun-lit top blows out to near-white
        whatever its base colour, so only a dark base reads as a dirt clod
        instead of a pale patch / snow disc */}
    <Lumps p={lumpP as Placement[]} colors={['#5e584e', '#4a453c', '#6b655c']} />
    <Footprints from={[0, -7]} to={[0.5, 3.5]} height={terrainH} />
    <SteppingStones points={[[0.4, -4], [0.9, -1], [0.3, 2]]} height={terrainH} />

    {/* ---- 5. Prop library, placed fresh for this story ---- */}
    <Barrel p={PROPS.barrel.p} color={PROPS.barrel.color} ry={0.4} />
    <Crate p={PROPS.crate.p} color={PROPS.crate.color} ry={0.2} />
    <Crate p={[PROPS.crate2.p[0], PROPS.crate2.p[1] + 0.6, PROPS.crate2.p[2]]} s={0.5} color={PROPS.crate2.color} ry={-0.2} />
    <Fence p={[-12, gy(-12, 8), 8]} len={8} ry={Math.PI / 2} />
    {PROPS.trees.map((tr, i) => (
      <Tree key={i} p={tr.p} s={tr.s} snow={false} />
    ))}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
