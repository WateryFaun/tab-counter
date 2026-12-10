// Clutter system — Mill round 97, adapted to RCM.
//
// Mill's comment: "the reference's grounds are never plain: ballast,
// gravel, grass tufts, flowers and rugs fill every floor (12 of 12 sampled
// frames). Ours were flat snow." The fix was a whole clutter layer:
// pebbles poking through, straw tufts, snow lumps, twigs, a trodden path,
// then footprints (round 105: "the reference's grounds tell you who
// passed; ours were untouched snow").
//
// This file is the RCM version: small React pieces that take the
// `Placement[]` from `ground.scatter()` and render one clutter kind each.
// A video's set.tsx composes them — e.g. <GrassTufts p={...} /> +
// <Pebbles p={...} /> + <Twigs p={...} /> — instead of inventing a new
// scatter loop per video. Every piece sits on the ground because every
// placement's y already came from terrainH().
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../look/look';
import type {Placement} from './ground';

const GEO = {
  cone: new THREE.ConeGeometry(1, 1, 6),
  dode: new THREE.DodecahedronGeometry(1, 0),
  sph: new THREE.SphereGeometry(1, 12, 8),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 6),
  box: new THREE.BoxGeometry(1, 1, 1),
};

type P = {p: Placement[]; colors: string[]; mat?: (c: string) => THREE.Material};
const matCache = new Map<string, THREE.Material>();
const toonMat = (c: string): THREE.Material => {
  if (!matCache.has(c)) matCache.set(c, lookToon({color: c}));
  return matCache.get(c)!;
};
const pick = (p: Placement, colors: string[]) => colors[Math.floor(p.c * colors.length) % colors.length];

/** Grass / straw tufts — Mill's "straw tufts poking through the snow".
 *  One cone per tuft, varied greens, never on the path (the caller
 *  excludes the path in scatter's `ok`). */
export const GrassTufts: React.FC<P> = ({p, colors}) => (<>
  {p.map((g, i) => (
    <mesh key={i} geometry={GEO.cone} material={toonMat(pick(g, colors))}
      position={[g.x, g.y + 0.1 * g.s, g.z]} rotation={[0, g.r, 0]}
      scale={[0.12 * g.s, 0.22 * g.s, 0.12 * g.s]} />
  ))}
</>);

/** Pebbles — Mill's "multicoloured like the reference's ballast, thick
 *  on the path, scattered on the snow". Squashed dodecahedrons, each its
 *  own colour, sunk a quarter into the ground so they read as "poking
 *  through" instead of floating. */
export const Pebbles: React.FC<P> = ({p, colors}) => (<>
  {p.map((g, i) => (
    <mesh key={i} geometry={GEO.dode} material={toonMat(pick(g, colors))}
      position={[g.x, g.y + 0.02, g.z]} rotation={[0, g.r, 0]}
      scale={[0.22 * g.s, 0.12 * g.s, 0.2 * g.s]} castShadow receiveShadow />
  ))}
</>);

/** Ground lumps / snow drifts — soft flattened spheres, same material as
 *  the ground, with an outline from the ink pass. */
export const Lumps: React.FC<P> = ({p, colors}) => (<>
  {p.map((g, i) => (
    <mesh key={i} geometry={GEO.sph} material={toonMat(pick(g, colors))}
      position={[g.x, g.y + 0.01, g.z]} rotation={[0, g.r, 0]}
      scale={[0.45 * g.s, 0.13 * g.s, 0.4 * g.s]} receiveShadow />
  ))}
</>);

/** Twigs — thin dark cylinders lying flat, slight random tilt. */
export const Twigs: React.FC<P> = ({p, colors}) => (<>
  {p.map((g, i) => (
    <mesh key={i} geometry={GEO.cyl} material={toonMat(pick(g, colors))}
      position={[g.x, g.y + 0.015, g.z]} rotation={[Math.PI / 2, 0, g.r]}
      scale={[0.02, 0.5 * g.s, 0.02]} />
  ))}
</>);

/** Footprints / tracks — Mill round 105. A row of small dark flattened
 *  ellipses along a line the story gives (e.g. door → path). The ground
 *  tells you who passed; untouched ground is a bug, not a default. */
export const Footprints: React.FC<{from: [number, number]; to: [number, number]; steps?: number; height: (x: number, z: number) => number; color?: string}> =
  ({from, to, steps = 10, height, color = '#5e4a40'}) => {
    const pts = useMemo(() => Array.from({length: steps}, (_, i) => {
      const t = (i + 0.5) / steps;
      const x = from[0] + (to[0] - from[0]) * t + (i % 2 === 0 ? 0.12 : -0.12);
      const z = from[1] + (to[1] - from[1]) * t;
      return {x, z, y: height(x, z)};
    }), [from, to, steps, height]);
    return (<>
      {pts.map((q, i) => (
        <mesh key={i} geometry={GEO.sph} material={toonMat(color)}
          position={[q.x, q.y + 0.006, q.z]} scale={[0.09, 0.015, 0.16]} />
      ))}
    </>);
  };

/** Stepping stones on a path — flat boxes sunk into the ground, like
 *  Bola Bukit's stones on the ball's track. */
export const SteppingStones: React.FC<{points: [number, number][]; height: (x: number, z: number) => number; color?: string}> =
  ({points, height, color = '#7a6248'}) => (<>
    {points.map(([x, z], i) => (
      <mesh key={i} geometry={GEO.box} material={toonMat(color)}
        position={[x, height(x, z) + 0.02, z]} scale={[0.5, 0.05, 0.36]} receiveShadow />
    ))}
  </>);

/** Path ribbon — Mill's trodden path as its own mesh (not just a ground
 *  tint, which the toon grade can wash out): a strip following pathX(z),
 *  hugging terrainH, packed-earth brown with two darker wheel ruts.
 *  Mill draws the ruts, the packed snow at the edges and the grit on a
 *  canvas; this is the same idea at Medium size. */
export const PathRibbon: React.FC<{
  fromZ: number; toZ: number; pathX: (z: number) => number;
  height: (x: number, z: number) => number; width?: number;
}> = ({fromZ, toZ, pathX, height, width = 1.7}) => {
  const geo = useMemo(() => {
    const segs = 40;
    const g = new THREE.PlaneGeometry(1, 1, 4, segs);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const earth = new THREE.Color('#8a6a42');
    const rut = new THREE.Color('#5e4632');
    const edge = new THREE.Color('#a88d78');
    const tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) + 0.5; // 0..1 across
      const v = pos.getZ(i) + 0.5; // 0..1 along
      const z = fromZ + v * (toZ - fromZ);
      const x = pathX(z) + (u - 0.5) * width;
      pos.setXYZ(i, x, height(x, z) + 0.015, z);
      // two wheel ruts + pale packed edges
      const rutK = Math.max(0, 1 - Math.abs(u - 0.3) / 0.1) + Math.max(0, 1 - Math.abs(u - 0.7) / 0.1);
      tmp.copy(earth).lerp(rut, Math.min(1, rutK) * 0.7);
      tmp.lerp(edge, Math.max(0, (Math.abs(u - 0.5) - 0.35) / 0.15) * 0.6);
      colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, [fromZ, toZ, pathX, height, width]);
  const mat = useMemo(() => lookToon({vertexColors: true}), []);
  return <mesh geometry={geo} material={mat} receiveShadow />;
};
