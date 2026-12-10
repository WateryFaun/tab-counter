// Painted materials — Mill's `engine/paint.ts`, adapted to RCM's toon look.
//
// Mill paints every surface on a 2D canvas from a seed: stains (soft
// mottling), speckle (fine grain), streaks (rain/soot running down),
// wobbly ink lines, per-brick/per-stone colour variation. The result is a
// `map` + `bump` pair on a MeshStandardMaterial. RCM's look is toon, not
// standard — so this file paints the SAME kind of canvas and wraps it in
// `lookToon({map})` instead. The painting code is the Mill pattern;
// the material it lands in is RCM's.
//
// Why: a flat `toon({color})` is one fill. A painted map is a surface
// with history — and it is what stops "one flat brown / one flat blue"
// frames (the v10 Warung violation).
import * as THREE from 'three';
import {lookToon} from '../look/look';
import {rng, type Rng} from './rng';

type Ctx = CanvasRenderingContext2D;

const col = new THREE.Color();
function rgba(hex: string, a: number): string {
  col.set(hex);
  const [r, g, b] = [col.r, col.g, col.b].map((v) => Math.round(Math.pow(v, 1 / 2.2) * 255));
  return `rgba(${r},${g},${b},${a})`;
}
function vary(hex: string, r: Rng, v = 0.12): string {
  const c = new THREE.Color(hex);
  const hsl = {h: 0, s: 0, l: 0};
  c.getHSL(hsl);
  hsl.l = Math.min(1, Math.max(0, hsl.l * (1 + (r() - 0.5) * 2 * v)));
  hsl.h = (hsl.h + (r() - 0.5) * 0.04 + 1) % 1;
  c.setHSL(hsl.h, hsl.s, hsl.l);
  return '#' + c.getHexString();
}
function makeCanvas(w: number, h: number): {cv: HTMLCanvasElement; c: Ctx} {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  return {cv, c: cv.getContext('2d')!};
}
function stains(c: Ctx, W: number, H: number, r: Rng, n: number, tones: string[], alpha: number): void {
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * H, rad = 12 + r() * 40;
    const tone = tones[Math.floor(r() * tones.length)];
    const g = c.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, rgba(tone, alpha * (0.4 + r() * 0.6)));
    g.addColorStop(1, rgba(tone, 0));
    c.fillStyle = g;
    c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
}
function speckle(c: Ctx, W: number, H: number, r: Rng, n: number, tones: string[], alpha: number): void {
  for (let i = 0; i < n; i++) {
    c.fillStyle = rgba(tones[Math.floor(r() * tones.length)], alpha * (0.3 + r() * 0.7));
    const s = 1 + r() * 2;
    c.fillRect(r() * W, r() * H, s, s);
  }
}

export type PaintKind = 'stone' | 'wood' | 'plaster' | 'burlap' | 'ground' | 'snow' | 'brick';
const DEFAULT_BASE: Record<PaintKind, string> = {
  stone: '#b9b2a6', wood: '#7a5a40', plaster: '#e9d3ad', burlap: '#d8c7a4',
  ground: '#6a7a4a', snow: '#eef3fb', brick: '#9a5040',
};
const PAINT_TONES: Record<PaintKind, string[]> = {
  stone: ['#8a8578', '#c8c2b4', '#6b655c'],
  wood: ['#5a3d2a', '#9a7048', '#3a2a1a'],
  plaster: ['#d8c39a', '#f2e2c8', '#b8a888'],
  burlap: ['#c8bca6', '#e8dcc0', '#a89878'],
  ground: ['#4a5a35', '#7a8a55', '#8a6a42'],
  snow: ['#d8e2f2', '#ffffff', '#c8d2e8'],
  brick: ['#7a3a30', '#b06048', '#5a2a22'],
};

const texCache = new Map<string, THREE.CanvasTexture>();
function paintedTexture(kind: PaintKind, base: string, seed: number): THREE.CanvasTexture {
  const key = `${kind}|${base}|${seed}`;
  const hit = texCache.get(key);
  if (hit) return hit;
  const r = rng(seed);
  const {cv, c} = makeCanvas(256, 256);
  c.fillStyle = base;
  c.fillRect(0, 0, 256, 256);
  const tones = PAINT_TONES[kind];
  stains(c, 256, 256, r, 26, tones, 0.35);
  speckle(c, 256, 256, r, 900, tones, 0.5);
  if (kind === 'wood') {
    // planks with grain + staggered joints — never a flat brown
    for (let y = 0; y < 256; y += 42) {
      c.fillStyle = rgba('#3a2a1a', 0.5);
      c.fillRect(0, y, 256, 2);
      const jx = (y / 42) % 2 === 0 ? 70 : 180;
      c.fillRect(jx, y, 2, 42);
      for (let i = 0; i < 5; i++) {
        c.strokeStyle = rgba(vary(base, r, 0.2), 0.35);
        c.lineWidth = 1;
        c.beginPath();
        const yy = y + 6 + r() * 30;
        c.moveTo(0, yy);
        c.bezierCurveTo(80, yy + (r() - 0.5) * 6, 170, yy + (r() - 0.5) * 6, 256, yy);
        c.stroke();
      }
    }
  }
  if (kind === 'stone' || kind === 'brick') {
    // irregular stones / bricks with inked joints — Mill's blob() pattern:
    // each stone a different size, rotation and shade, never a neat grid
    const rows = kind === 'stone' ? 4 : 6;
    for (let row = 0; row < rows; row++) {
      const y0 = (row * 256) / rows;
      let x = row % 2 === 0 ? -20 : -60;
      while (x < 256) {
        const w = 50 + r() * 40;
        const rx = w / 2 - 2, ry = (128 / rows - 3) * (0.6 + r() * 0.25);
        c.fillStyle = vary(base, r, 0.28);
        c.beginPath();
        c.ellipse(x + w / 2, y0 + 128 / rows, rx, ry, (r() - 0.5) * 0.5, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = rgba('#241c18', 0.85);
        c.lineWidth = 3;
        c.stroke();
        // a darker chip on some stones, so no two read the same
        if (r() > 0.6) {
          c.fillStyle = rgba('#3a322c', 0.25);
          c.beginPath();
          c.ellipse(x + w * (0.3 + r() * 0.4), y0 + 128 / rows + (r() - 0.5) * 10, 8 + r() * 10, 5 + r() * 6, 0, 0, Math.PI * 2);
          c.fill();
        }
        x += w;
      }
    }
  }
  if (kind === 'burlap') {
    c.strokeStyle = rgba('#8a7a5a', 0.4);
    c.lineWidth = 1;
    for (let x = 0; x < 256; x += 6) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 256); c.stroke(); }
    for (let y = 0; y < 256; y += 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); }
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}

export type PaintOpts = {base?: string; seed?: number; gloss?: number};

/** Painted toon material: Mill's canvas painting + RCM's lookToon.
 *  Cached per (kind, base, seed) so every worker paints the same pixels. */
export function paintToon(kind: PaintKind, o: PaintOpts = {}): THREE.MeshToonMaterial {
  const base = o.base ?? DEFAULT_BASE[kind];
  return lookToon({map: paintedTexture(kind, base, o.seed ?? 1), color: '#ffffff'}, o.gloss ?? 0);
}

/** Raw painted texture, for meshes that need their own material. */
export const paintTexture = paintedTexture;

/** Box UVs in metres, so a painted texture keeps its scale on every
 *  face of every size (Mill's `boxUVs`). */
export function boxUVs(g: THREE.BoxGeometry, w: number, h: number, d: number, r: Rng): void {
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  const ou = r() * 10, ov = r() * 10;
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
    const k = f * 4 + i;
    uv.setXY(k, uv.getX(k) * dims[f][0] + ou, uv.getY(k) * dims[f][1] + (f === 2 || f === 3 ? ov : 0));
  }
  uv.needsUpdate = true;
}

// ---- lit windows ---------------------------------------------------------
// Mill round 86: "the reference's lit windows read as warm rooms with
// something in them; ours were flat emissive panes that the tone map
// turned white." Mill draws FOUR interiors on one canvas (lantern glow +
// beam, shelves with jars, a worker silhouette, a second lantern + the
// millstone's edge) and picks one per window by UV offset.
//
// This is the RCM version: same four interiors, drawn smaller (512x128),
// one texture, `litWindowUV(geo, k)` picks interior k for a plane.

export function litWindowTexture(): THREE.CanvasTexture {
  const r = rng(86);
  const {cv, c} = makeCanvas(512, 128);
  for (let k = 0; k < 4; k++) {
    const x0 = k * 128;
    c.save();
    c.beginPath(); c.rect(x0, 0, 128, 128); c.clip();
    const g = c.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0, '#f2e2c8'); g.addColorStop(1, '#a08c78');
    c.fillStyle = g; c.fillRect(x0, 0, 128, 128);
    const lx = x0 + [40, 75, 95, 55][k], ly = [35, 30, 40, 33][k];
    const rg = c.createRadialGradient(lx, ly, 2, lx, ly, 75);
    rg.addColorStop(0, 'rgba(255,246,220,1)');
    rg.addColorStop(0.25, 'rgba(255,214,150,0.75)');
    rg.addColorStop(1, 'rgba(255,190,110,0)');
    c.fillStyle = rg; c.fillRect(x0, 0, 128, 128);
    c.fillStyle = '#4e4038';
    c.fillRect(x0, 11 + k * 2, 128, 8); // beam
    c.fillRect(x0 + [100, 20, 30, 105][k], 0, 6, 128); // post
    c.fillStyle = '#2e2420';
    c.fillRect(lx - 3, ly - 13, 7, 9); // lantern cap
    c.fillStyle = '#fff6e0';
    c.fillRect(lx - 3, ly - 4, 6, 8); // lantern glass
    if (k === 0) {
      for (let i = 0; i < 3; i++) {
        c.fillStyle = i % 2 ? '#d8ccb8' : '#c8bca6';
        c.beginPath(); c.ellipse(x0 + 20 + i * 26 + r() * 5, 111, 15, 20, (r() - 0.5) * 0.3, 0, Math.PI * 2); c.fill();
      }
    } else if (k === 1) {
      for (const y of [60, 88]) {
        c.fillStyle = '#4e4038'; c.fillRect(x0 + 5, y, 118, 3);
        for (let i = 0; i < 6; i++) {
          c.fillStyle = ['#a8988a', '#d0c4b0', '#8a7a6c'][i % 3];
          c.fillRect(x0 + 10 + i * 19, y - 12 - r() * 4, 8 + r() * 5, 12 + r() * 4);
        }
      }
    } else if (k === 2) {
      c.fillStyle = '#3e322c';
      c.beginPath(); c.arc(x0 + 48, 66, 15, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(x0 + 31, 128); c.lineTo(x0 + 36, 86); c.lineTo(x0 + 60, 86); c.lineTo(x0 + 66, 128); c.fill();
      c.fillRect(x0 + 59, 88, 23, 4); // arm out to a sack
      c.fillStyle = '#d8ccb8';
      c.beginPath(); c.ellipse(x0 + 93, 107, 16, 22, 0.1, 0, Math.PI * 2); c.fill();
    } else {
      const rg2 = c.createRadialGradient(x0 + 100, 70, 2, x0 + 100, 70, 35);
      rg2.addColorStop(0, 'rgba(255,240,200,0.9)');
      rg2.addColorStop(1, 'rgba(255,200,120,0)');
      c.fillStyle = rg2; c.fillRect(x0, 0, 128, 128);
      c.fillStyle = '#8a8078';
      c.beginPath(); c.ellipse(x0 + 55, 125, 55, 18, 0, Math.PI, Math.PI * 2); c.fill();
    }
    const v = c.createRadialGradient(x0 + 64, 64, 35, x0 + 64, 64, 95);
    v.addColorStop(0, 'rgba(40,32,28,0)');
    v.addColorStop(1, 'rgba(40,32,28,0.55)');
    c.fillStyle = v; c.fillRect(x0, 0, 128, 128);
    c.restore();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Pick interior k (0..3) for a window plane, like Mill's `interiorUV`. */
export function litWindowUV(geo: THREE.PlaneGeometry, k: number): THREE.PlaneGeometry {
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setX(i, (((k % 4) + 4) % 4 + uv.getX(i)) / 4);
  uv.needsUpdate = true;
  return geo;
}
