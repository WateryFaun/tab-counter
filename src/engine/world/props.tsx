// Prop library — Mill's set-dressing patterns, adapted to RCM.
//
// Mill's world is dressed with the SAME small builders everywhere:
// a barrel is a LatheGeometry + iron hoops; a crate is a box + a dark
// plank frame on every face; a shelf is two boards + jars + bottles +
// books. The patterns repeat; only the placement, colour and size change.
//
// These are BUILDING BLOCKS, not a ready-made world. A video's set.tsx
// calls them — `Barrel({color})`, `Crate({size})`, `Tree({...})` — and
// places them fresh per story. Nothing here is a downtown / grocery /
// suburb kit piece, and nothing here is Mill's mill: the shapes are
// generic (a barrel is a barrel), the story's world is still built fresh.
//
// Each builder also has a `solids` helper (see bottom): the collision box
// for `solids.ts`, derived from the SAME numbers as the mesh, so the gates
// see exactly what the camera sees. A prop built in set.tsx but missing
// from solids.ts is invisible to the gates.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../look/look';
import {paintToon, litWindowTexture, litWindowUV} from './paint';

export type V3 = [number, number, number];
const matCache = new Map<string, THREE.Material>();
const toon = (c: string): THREE.Material => {
  if (!matCache.has(c)) matCache.set(c, lookToon({color: c}));
  return matCache.get(c)!;
};
const iron = (): THREE.Material => toon('#2a2628');
const woodDark = (): THREE.Material => toon('#5a3d2a');

const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 12),
  sph: new THREE.SphereGeometry(1, 16, 12),
  cone: new THREE.ConeGeometry(1, 1, 10),
  dode: new THREE.DodecahedronGeometry(1, 0),
  plane: new THREE.PlaneGeometry(1, 1),
};
const barrelGeo = useMemoBarrelGeo();
function useMemoBarrelGeo(): THREE.LatheGeometry {
  const pts = [[0, 0], [0.3, 0], [0.34, 0.12], [0.38, 0.45], [0.34, 0.78], [0.3, 0.9], [0.27, 0.9], [0, 0.9]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, 24);
}
const hoopGeo = new THREE.TorusGeometry(1, 0.022, 6, 32);
hoopGeo.rotateX(Math.PI / 2);

/** Barrel — Mill pattern: lathe body (curved, not a tube) + 2 iron hoops
 *  + wooden lid. Colour is the story's accent (Mill: red / teal / blue
 *  barrels break up all-wood palettes). */
export const Barrel: React.FC<{p: V3; s?: number; color?: string; ry?: number}> =
  ({p, s = 1, color = '#8a5e3c', ry = 0}) => (
    <group position={p} rotation={[0, ry, 0]} scale={s}>
      <mesh geometry={barrelGeo} material={paintToon('wood', {base: color, seed: 41})} castShadow receiveShadow />
      {[0.15, 0.75].map((hy, i) => (
        <mesh key={i} geometry={hoopGeo} material={iron()} position={[0, hy, 0]} scale={[i === 0 ? 0.355 : 0.335, 1, i === 0 ? 0.355 : 0.335]} />
      ))}
      <mesh geometry={new THREE.CircleGeometry(0.27, 20)} material={woodDark()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.902, 0]} />
    </group>
  );

/** Crate — Mill pattern: a box + a dark plank frame round each face +
 *  one diagonal plank. Reads as a crate at any distance; a bare box does not. */
export const Crate: React.FC<{p: V3; s?: number; color?: string; ry?: number}> =
  ({p, s = 0.6, color = '#8a5e3c', ry = 0}) => (
    <group position={[p[0], p[1] + s / 2, p[2]]} rotation={[0, ry, 0]}>
      <mesh geometry={GEO.box} material={paintToon('wood', {base: color, seed: 42})} scale={s} castShadow receiveShadow />
      {[-1, 1].map((sy) => (
        <mesh key={'y' + sy} geometry={GEO.box} material={woodDark()} position={[0, (sy * (s - 0.07)) / 2, 0]} scale={[s + 0.02, 0.07, s + 0.02]} />
      ))}
      {[-1, 1].map((sx) => [-1, 1].map((sz) => (
        <mesh key={sx + ',' + sz} geometry={GEO.box} material={woodDark()}
          position={[(sx * (s - 0.06)) / 2, 0, (sz * (s - 0.06)) / 2]} scale={[0.07, s + 0.02, 0.07]} />
      )))}
      <mesh geometry={GEO.box} material={woodDark()} position={[0, 0, s / 2 + 0.01]} rotation={[0, 0, 0.78]} scale={[s * 1.32, 0.06, 0.02]} />
    </group>
  );

/** Shelf — Mill round 120: two boards, jars with paper labels, bottles
 *  with corks, a crock, books, a tied sack. The reference's shelves are
 *  crammed; seven plain jars on two boards is the flattest thing in a shot. */
export const Shelf: React.FC<{p: V3; ry?: number; w?: number}> =
  ({p, ry = 0, w = 1.3}) => {
    const jars = ['#c9a66b', '#8fa3a8', '#b07a4a', '#d8cfae', '#7d8f6a', '#c9a66b', '#8fa3a8'];
    return (
      <group position={p} rotation={[0, ry, 0]}>
        {[0, 0.5].map((y) => (
          <mesh key={y} geometry={GEO.box} material={woodDark()} position={[0, y, 0]} scale={[0.32, 0.05, w]} />
        ))}
        {jars.map((c, k) => {
          const row = k < 4 ? 0 : 0.5;
          const zz = -0.5 + (k % 4) * 0.33 + (row ? 0.15 : 0);
          const h = 0.16 + (k % 3) * 0.05;
          return (
            <group key={k}>
              <mesh geometry={GEO.cyl} material={toon(c)} position={[0.02, row + 0.025 + h / 2, zz]} scale={[0.065, h, 0.07]} />
              <mesh geometry={GEO.cyl} material={toon('#e9dcbc')} position={[0.02, row + 0.025 + h * 0.48, zz]} scale={[0.071, h * 0.36, 0.071]} />
              <mesh geometry={GEO.cyl} material={woodDark()} position={[0.02, row + 0.04 + h, zz]} scale={[0.07, 0.03, 0.07]} />
            </group>
          );
        })}
        {/* two books lying flat + one leaning, a tied sack, a candle stub */}
        <mesh geometry={GEO.box} material={toon('#7a2a26')} position={[0.02, 0.543, -0.57]} scale={[0.2, 0.035, 0.15]} />
        <mesh geometry={GEO.box} material={toon('#2f4470')} position={[0.02, 0.575, -0.565]} rotation={[0, 0.12, 0]} scale={[0.18, 0.03, 0.13]} />
        <mesh geometry={GEO.sph} material={paintToon('burlap', {seed: 43})} position={[0.02, 0.585, 0.53]} scale={[0.075, 0.07, 0.068]} />
      </group>
    );
  };

/** Fence — Mill pattern: thick round posts + round rails, snow on the
 *  rails in winter. Length in metres along x, centred at p. */
export const Fence: React.FC<{p: V3; len?: number; h?: number; ry?: number}> =
  ({p, len = 5, h = 1.1, ry = 0}) => {
    const n = Math.max(2, Math.round(len / 1.25) + 1);
    return (
      <group position={p} rotation={[0, ry, 0]}>
        {Array.from({length: n}, (_, i) => {
          const x = -len / 2 + (i * len) / (n - 1);
          return <mesh key={i} geometry={GEO.cyl} material={woodDark()} position={[x, h / 2, 0]} scale={[0.09, h, 0.09]} />;
        })}
        {[0.45, 0.9].map((fy) => (
          <mesh key={fy} geometry={GEO.cyl} material={toon('#8a5e3c')} position={[0, h * fy, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.05, len, 0.05]} />
        ))}
      </group>
    );
  };

/** Hand cart — bed + two spoked-ish wheels + handles. */
export const Cart: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={GEO.box} material={paintToon('wood', {seed: 44})} position={[0, 0.55, 0]} scale={[1.15, 0.12, 0.7]} castShadow />
    {[-0.4, 0.4].map((z) => (
      <mesh key={z} geometry={GEO.cyl} material={iron()} position={[0, 0.3, z]} rotation={[Math.PI / 2, 0, 0]} scale={[0.3, 0.08, 0.3]} />
    ))}
    {[-0.3, 0.3].map((z) => (
      <mesh key={'h' + z} geometry={GEO.cyl} material={woodDark()} position={[-0.85, 0.6, z]} rotation={[0, 0, 1.1]} scale={[0.04, 0.7, 0.04]} />
    ))}
  </group>
);

/** Rock — Mill's scattered rocks: a dodecahedron, squashed, each its own
 *  colour, sunk a little into the ground. Never a perfect sphere. */
export const Rock: React.FC<{p: V3; s?: number | V3; color?: string; ry?: number}> =
  ({p, s = 0.4, color = '#8a8578', ry = 0}) => (
    <mesh geometry={GEO.dode} material={toon(color)} position={p} rotation={[0, ry, 0]}
      scale={Array.isArray(s) ? s : [s, s * 0.65, s]} castShadow receiveShadow />
  );

/** Tree — Mill's pines, simplified to Medium: trunk + 3 tiered cones +
 *  a snow cap on the top tier. Height ~3–7 m in Mill; s scales it. */
export const Tree: React.FC<{p: V3; s?: number; color?: string; snow?: boolean}> =
  ({p, s = 1, color = '#1f3a33', snow = true}) => {
    const h = 3.2 * s, r = h * 0.32;
    return (
      <group position={p}>
        <mesh geometry={GEO.cyl} material={woodDark()} position={[0, h * 0.12, 0]} scale={[0.14, h * 0.25, 0.14]} />
        {[0, 1, 2].map((k) => {
          const tier = h * (0.42 - k * 0.08);
          const ty = h * (0.3 + k * 0.22);
          const rad = r * (1 - k * 0.25);
          return (
            <group key={k}>
              <mesh geometry={GEO.cone} material={toon(color)} position={[0, ty, 0]} scale={[rad, tier, rad]} castShadow />
              {snow && (
                <mesh geometry={GEO.cone} material={toon('#eef3fb')} position={[0, ty + tier * 0.22, 0]} scale={[rad * 0.72, tier * 0.56, rad * 0.72]} />
              )}
            </group>
          );
        })}
      </group>
    );
  };

/** Wall with holes — Mill pattern. A shape with rectangular openings for
 *  windows and a door, extruded by its thickness. The interior is the
 *  SAME building (the camera flies through a window into the room), not
 *  a backdrop. `holes` are [x0, y0, x1, y1] in the wall's local metres
 *  (x 0..w from the left, y 0..h from the floor). */
export const Wall: React.FC<{
  p: V3; ry?: number; w: number; h: number; t?: number;
  holes?: [number, number, number, number][];
  color?: string; kind?: 'stone' | 'plaster' | 'wood' | 'brick';
}> = ({p, ry = 0, w, h, t = 0.4, holes = [], color, kind = 'stone'}) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h); s.closePath();
    for (const [x0, y0, x1, y1] of holes) {
      const hole = new THREE.Path();
      hole.moveTo(x0, y0); hole.lineTo(x1, y0); hole.lineTo(x1, y1); hole.lineTo(x0, y1); hole.closePath();
      s.holes.push(hole);
    }
    const g = new THREE.ExtrudeGeometry(s, {depth: t, bevelEnabled: false});
    g.translate(-w / 2, 0, -t / 2);
    return g;
  }, [w, h, t, JSON.stringify(holes)]);
  const mat = color ? toon(color) : paintToon(kind, {seed: 45});
  return <mesh geometry={geo} material={mat} position={p} rotation={[0, ry, 0]} castShadow receiveShadow />;
};

/** Lit window — a plane showing one of Mill's four drawn interiors
 *  (lantern / shelves / worker / second lantern), not a flat yellow pane.
 *  `k` picks the interior (0..3). */
export const LitWindow: React.FC<{p: V3; ry?: number; w?: number; h?: number; k?: number}> =
  ({p, ry = 0, w = 1.1, h = 1.3, k = 0}) => {
    const tex = useMemo(() => litWindowTexture(), []);
    const geo = useMemo(() => litWindowUV(new THREE.PlaneGeometry(w, h), k), [w, h, k]);
    const mat = useMemo(() => new THREE.MeshBasicMaterial({map: tex}), [tex]);
    return <mesh geometry={geo} material={mat} position={p} rotation={[0, ry, 0]} />;
  };

/** Lantern — Mill's lantern, simplified: chain + cap + amber glass with
 *  a painted flame, hung from a hook. `swing` rotates it (the story's
 *  swinging lantern); `lit` 0..1 dims the glass. */
export const Lantern: React.FC<{p: V3; chain?: number; swing?: number; lit?: number}> =
  ({p, chain = 0.6, swing = 0, lit = 1}) => (
    <group position={p} rotation={[swing, 0, swing * 0.3]}>
      <mesh geometry={GEO.cyl} material={iron()} position={[0, -chain / 2, 0]} scale={[0.008, chain, 0.008]} />
      <mesh geometry={GEO.cone} material={iron()} position={[0, -chain - 0.04, 0]} scale={[0.15, 0.12, 0.15]} />
      <mesh geometry={GEO.cyl} material={new THREE.MeshBasicMaterial({color: new THREE.Color(0.1 + 2.2 * lit, 0.08 + 1.9 * lit, 0.05 + 0.7 * lit)})}
        position={[0, -chain - 0.2, 0]} scale={[0.1, 0.22, 0.1]} />
      <mesh geometry={GEO.cyl} material={iron()} position={[0, -chain - 0.33, 0]} scale={[0.13, 0.05, 0.13]} />
    </group>
  );

/** Distant second element — Mill's rival mill, generalised. ONE far
 *  storytelling element for depth / three-level composition: a rival
 *  building, a tower, a ship on the horizon, or a mountain. Hazy
 *  blue-grey (the fog does the rest), with a few warm lit windows so it
 *  reads as a place, not a silhouette. It must sit FAR (z ≤ -14 in a
 *  40 m world) and LOW (never taller than the hero in frame). */
export const FarElement: React.FC<{
  p: V3; kind?: 'tower' | 'building' | 'ship' | 'mountain'; h?: number; color?: string;
}> = ({p, kind = 'tower', h = 8, color = '#6a7a9a'}) => {
  const mat = toon(color);
  const win = toon('#ffb066');
  if (kind === 'mountain') {
    return <mesh geometry={GEO.cone} material={mat} position={p} scale={[h * 0.9, h, h * 0.9]} />;
  }
  if (kind === 'ship') {
    return (
      <group position={p}>
        <mesh geometry={GEO.box} material={toon('#2a2628')} position={[0, 0.4, 0]} scale={[6, 0.8, 1.2]} />
        <mesh geometry={GEO.box} material={mat} position={[0, 1.1, 0]} scale={[4.5, 0.9, 1]} />
        {[0, 1, 2].map((i) => (
          <mesh key={i} geometry={GEO.cyl} material={toon('#c9a24a')} position={[-1.4 + i * 1.4, 2.2, 0]} scale={[0.28, 1.4, 0.28]} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={'w' + i} geometry={GEO.plane} material={win} position={[-1.6 + i * 0.8, 1.1, 0.51]} scale={[0.3, 0.3, 1]} />
        ))}
      </group>
    );
  }
  if (kind === 'building') {
    return (
      <group position={p}>
        <mesh geometry={GEO.box} material={mat} position={[0, h / 2, 0]} scale={[h * 0.8, h, h * 0.6]} />
        <mesh geometry={GEO.cone} material={toon('#5c3a3a')} position={[0, h + 0.8, 0]} scale={[h * 0.55, 1.6, h * 0.45]} rotation={[0, Math.PI / 4, 0]} />
        {[0, 1, 2].map((i) => (
          <mesh key={i} geometry={GEO.plane} material={win} position={[-h * 0.2 + i * h * 0.2, h * 0.6, h * 0.31]} scale={[0.5, 0.7, 1]} />
        ))}
      </group>
    );
  }
  // tower (default): tapered tower + gallery + glowing lamp room, like a lighthouse
  return (
    <group position={p}>
      <mesh geometry={GEO.cyl} material={mat} position={[0, h / 2, 0]} scale={[1.1, h, 1.1]} />
      <mesh geometry={GEO.cyl} material={toon('#eef3fb')} position={[0, h + 0.3, 0]} scale={[1.4, 0.5, 1.4]} />
      <mesh geometry={GEO.cyl} material={win} position={[0, h + 0.9, 0]} scale={[0.9, 0.9, 0.9]} />
      <mesh geometry={GEO.cone} material={toon('#2a2628')} position={[0, h + 1.7, 0]} scale={[1.1, 0.9, 1.1]} />
    </group>
  );
};

// ---- solids --------------------------------------------------------------
// Collision boxes for solids.ts, derived from the SAME numbers as the
// meshes above. `solids.ts` in a video imports these helpers and lists
// every prop it placed — the gates then see the prop exactly where the
// camera sees it.
export type SolidBox = [number, number, number, number, number, number, string];
export const boxSolid = (cx: number, cy: number, cz: number, w: number, h: number, d: number, label: string): SolidBox =>
  [cx - w / 2, cx + w / 2, cy, cy + h, cz - d / 2, cz + d / 2, label];
export const barrelSolid = (p: V3, s = 1): SolidBox => boxSolid(p[0], p[1], p[2], 0.8 * s, 0.95 * s, 0.8 * s, 'barrel');
export const crateSolid = (p: V3, s = 0.6): SolidBox => boxSolid(p[0], p[1], p[2], s, s, s, 'crate');
export const treeSolid = (p: V3, s = 1): SolidBox => boxSolid(p[0], p[1], p[2], 0.35 * s, 0.8 * s, 0.35 * s, 'tree trunk');
export const wallSolid = (p: V3, w: number, h: number, t = 0.4, label = 'wall'): SolidBox =>
  [p[0] - w / 2, p[0] + w / 2, p[1], p[1] + h, p[2] - t / 2, p[2] + t / 2, label];
