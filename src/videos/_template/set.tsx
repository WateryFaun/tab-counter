// TEMPLATE set — Ricks Clips Maker, with the Mill world-building patterns
// wired in (see references/world-building.md).
//
// DO NOT import any engine/kits/* world here. The downtown / grocery /
// suburb kits in the engine are REFERENCE ONLY; a new video's world is
// built FRESH in this file, per story, at Medium quality. This template
// shows HOW, with a small working example world — a cottage wall, a yard,
// a path, clutter, props, a far tower — built from the engine/world
// helpers. A real video REPLACES the example's story pieces (its own
// ground shape, its own buildings, its own hero prop) but KEEPS the
// patterns: one terrainH() for ground + placements, seeded scatter with
// keepClear, painted materials, physical walls with holes, a distant
// second element, and a world state driven by story time.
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
import {worldStateAt as worldState, swingAngle, flicker} from '../../engine/world/state';
import {Rain, FlourCloud, Blast} from '../../engine/fx';
import type {V3} from '../../engine/core/clock';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
// Required by engine/render/Video.tsx. No shared world data: return an empty
// object; story-specific data lives in this file, not in a reused kit.
export const useSetData = () => ({} as any);
type P = {d: any; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

// ---- 1. ONE height function for ground + every placement (Mill groundAt) ----
// Gentle bumps, flattened where the actors stand (0, 7.5) and where the
// wall stands (0, 2), so feet and walls sit on flat ground — nothing floats.
export const terrainH = makeTerrainHeight({
  ripple: 0.05,
  bumps: [[-6, -4, 4, 0.35], [7, -6, 5, 0.45], [-9, 10, 4, 0.3]],
  flatten: [[0, 7.5, 3], [0, 2, 4.5], [0, 12, 2.5]],
  hills: {from: 24, to: 36, height: 5},
});

// The trodden path: door (z=2) → yard → village (z=16). One curve, used
// for the ground tint AND for keepClear, like Mill's pathX.
const pathX = makePathX(2, 1.0, 0.14, 0.03, 0.2);
const pathDist = (x: number, z: number) => Math.abs(x - pathX(z));

// ---- 2. Seeded scatter with keepClear (Mill round 97) ----
// Seed 2026 = the video's seed (one seed per video; sub-seeds per layer).
// Actors stand at (0, 7.5); the path stays clear; nothing lands on the wall.
const keepClear: [number, number, number][] = [[0, 7.5, 1.4], [0, 2, 5.2]];
const grassP = scatter({seed: 2026, count: 48, area: [-12, 12, -6, 16], height: terrainH, keepClear, ok: (x, z) => pathDist(x, z) > 0.6});
const pebbleP = scatter({seed: 97, count: 26, area: [-12, 12, -6, 16], height: terrainH, keepClear, ok: (x, z) => pathDist(x, z) > 0.5});
const twigP = scatter({seed: 98, count: 14, area: [-12, 12, -6, 16], height: terrainH, keepClear});
const lumpP = scatter({seed: 99, count: 10, area: [-12, 12, -6, 16], height: terrainH, keepClear, ok: (x, z) => pathDist(x, z) > 0.8});

// Props, placed by hand (story pieces, not scatter) — each sits on terrainH.
const PROPS = {
  barrel: {p: [-3.4, terrainH(-3.4, 4.6), 4.6] as V3, color: '#a03a30'},
  crate: {p: [3.6, terrainH(3.6, 4.9), 4.9] as V3, color: '#2f6f9a'},
  crate2: {p: [3.55, terrainH(3.55, 4.85), 4.85] as V3, color: '#8a5e3c'},
  trees: [
    {p: [-7.5, terrainH(-7.5, -4), -4] as V3, s: 1.1},
    {p: [7.5, terrainH(7.5, -5), -5] as V3, s: 1.3},
    {p: [-9.5, terrainH(-9.5, 10), 10] as V3, s: 0.9},
  ],
};

// Everything the world-check reads: clutter + props, all with y from terrainH.
export type WorldPlacement = {label: string; x: number; z: number; y: number; kind: 'clutter' | 'prop'};
export const WORLD_PLACEMENTS: WorldPlacement[] = [
  ...grassP.map((p, i) => ({label: `grass ${i}`, x: p.x, z: p.z, y: p.y, kind: 'clutter' as const})),
  ...pebbleP.map((p, i) => ({label: `pebble ${i}`, x: p.x, z: p.z, y: p.y, kind: 'clutter' as const})),
  ...twigP.map((p, i) => ({label: `twig ${i}`, x: p.x, z: p.z, y: p.y, kind: 'clutter' as const})),
  ...lumpP.map((p, i) => ({label: `lump ${i}`, x: p.x, z: p.z, y: p.y, kind: 'clutter' as const})),
  {label: 'barrel', x: PROPS.barrel.p[0], z: PROPS.barrel.p[2], y: PROPS.barrel.p[1], kind: 'prop'},
  {label: 'crate', x: PROPS.crate.p[0], z: PROPS.crate.p[2], y: PROPS.crate.p[1], kind: 'prop'},
  ...PROPS.trees.map((t, i) => ({label: `tree ${i}`, x: t.p[0], z: t.p[2], y: t.p[1], kind: 'prop' as const})),
];

const GREENS = ['#4a8a3f', '#5a9a44', '#3f7d38', '#6aa84f', '#527f35'];
const ROCK_COLS = ['#8a8578', '#7a7268', '#9a8f7a', '#6b655c'];

export const SetBefore: React.FC<P> = ({f, cam}) => {
  const t = f / 30;
  // ---- 7. World state over story time (Mill lanternState / door / planks) ----
  // The door opens when the 'wave' shot starts (2.5 s); the lantern starts
  // swinging then and flickers. Before that, the world is the "before" state.
  const ws = worldState(t, WORLD_EVENTS);
  const swing = swingAngle(t, 2.5, 0.3);
  const lit = flicker(t, 1) * (ws.lanterns > 0 ? 1 : 0);

  const ground = useMemo(() => makeGroundGeometry({
    w: 40, d: 36, cx: 0, cz: 4, height: terrainH,
    colors: {
      base: GREENS,
      dark: '#3a5a2e',
      path: {color: '#8a6a42', at: pathDist, width: 0.85},
    },
  }), []);
  const mats = useMemo(() => ({
    ground: lookToon({vertexColors: true}),
    sky: new THREE.MeshBasicMaterial({color: '#7fb2e8', side: THREE.BackSide, fog: false}),
    cloud: new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.92, fog: false}),
    door: paintToon('wood', {base: '#6a4a30', seed: 46}),
  }), []);

  return (<>
    {/* sky: gradient cylinder + big clouds (Mill: sky is never a flat colour) */}
    <mesh geometry={new THREE.CylinderGeometry(120, 120, 80, 32, 1, true)} material={mats.sky} position={[0, 30, 0]} />
    {[
      {x: -18, y: 20, z: -30, s: 9}, {x: 2, y: 24, z: -36, s: 12}, {x: 16, y: 19, z: -28, s: 8},
    ].map((c, i) => (
      <group key={'cl' + i} position={[c.x, c.y, c.z]}>
        <mesh geometry={new THREE.SphereGeometry(1, 16, 12)} material={mats.cloud} scale={[c.s, c.s * 0.32, c.s * 0.5]} />
        <mesh geometry={new THREE.SphereGeometry(1, 16, 12)} material={mats.cloud} position={[c.s * 0.55, c.s * 0.08, 0]} scale={[c.s * 0.6, c.s * 0.26, c.s * 0.4]} />
      </group>
    ))}

    {/* ---- 6. Distant second element: a far tower, hazy, with lit windows ---- */}
    <FarElement p={[14, terrainH(14, -16), -16]} kind="tower" h={9} />
    <FarElement p={[-16, terrainH(-16, -14), -14]} kind="mountain" h={10} color="#5a7a9a" />

    {/* ---- 4. Physical wall with holes (Mill): the cottage wall, door + windows ---- */}
    <Wall p={[0, 0, 2]} w={10} h={3.2} t={0.4}
      holes={[[1.2, 1.6, 2.6, 2.8], [7.4, 1.6, 8.8, 2.8], [4.15, 0, 5.85, 2.3]]}
      kind="stone" />
    {/* lit windows: drawn interiors (Mill round 86), not flat yellow panes */}
    <LitWindow p={[-3.1, 2.2, 2.22]} k={0} />
    <LitWindow p={[3.1, 2.2, 2.22]} k={1} />
    {/* door: hinged at the left jamb, opens with the world state */}
    <group position={[-0.85, 0, 2]} rotation={[0, -1.15 * ws.door, 0]}>
      <mesh geometry={new THREE.BoxGeometry(1.7, 2.3, 0.12)} material={mats.door} position={[0.85, 1.15, 0]} castShadow />
    </group>
    {/* lantern by the door, swinging after 2.5 s */}
    <Lantern p={[2.3, 3.0, 2.35]} chain={0.5} swing={swing} lit={lit} />

    {/* ---- 8. Effects (Mill fx — see references/effects.md) ----
        Template demo only, one of each kind, all small: light rain over
        the yard, a dust puff in the yard when the door opens (2.5 s),
        and a small blast at the far tower (1.8 s, WORLD_EVENTS 'blast'
        — its Flash and the camera shake share that timestamp). The
        blast is deliberately FAR from the hero/camera: a blast close
        to the camera fills the frame (verified, then moved). A real
        video picks ONLY the effects its story needs. */}
    <Rain t={t} cam={cam} count={1200} amount={0.12} />
    <FlourCloud t={t} origin={[0.8, 0.6, 5.0]} size={0.7} throwAt={2.5} seed={21} count={1500} />
    <Blast t={t} origin={[14, terrainH(14, -16) + 2, -16]} boom={1.8} scale={0.6} />

    {/* shelf against the wall, crammed like Mill round 120 */}
    <Shelf p={[-4.3, 0.36, 2.55]} ry={-Math.PI / 2} />

    {/* ---- ground + path + clutter (Mill round 97) ---- */}
    <mesh geometry={ground} material={mats.ground} receiveShadow />
    <PathRibbon fromZ={2} toZ={16} pathX={pathX} height={terrainH} />
    <GrassTufts p={grassP as Placement[]} colors={GREENS} />
    <Pebbles p={pebbleP as Placement[]} colors={ROCK_COLS} />
    <Twigs p={twigP as Placement[]} colors={['#5e4a40', '#6b5a48']} />
    <Lumps p={lumpP as Placement[]} colors={['#eef3fb', '#dfe8f2']} />
    <Footprints from={[0, 2.6]} to={[0.5, 7.0]} height={terrainH} />
    <SteppingStones points={[[0.4, 4], [0.9, 6], [0.3, 8]]} height={terrainH} />

    {/* ---- 5. Prop library, placed fresh for this (example) story ---- */}
    <Barrel p={PROPS.barrel.p} color={PROPS.barrel.color} ry={0.4} />
    <Crate p={PROPS.crate.p} color={PROPS.crate.color} ry={0.2} />
    <Crate p={[PROPS.crate2.p[0], PROPS.crate2.p[1] + 0.6, PROPS.crate2.p[2]]} s={0.5} color={PROPS.crate2.color} ry={-0.2} />
    <Fence p={[-8, terrainH(-8, 8), 8]} len={8} ry={Math.PI / 2} />
    {PROPS.trees.map((tr, i) => (
      <Tree key={i} p={tr.p} s={tr.s} />
    ))}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
