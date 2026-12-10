// Blast — Mill's buildBlast (engine/vfx.ts), adapted to RCM at Medium.
//
// Mill's blast follows a 5-beat grammar: anticipation (dust/glow
// leaking from windows BEFORE the boom), a held dip, a 1-3 frame peak
// (the Flash), the payload (fire + smoke + dust + debris + embers),
// a cooling aftermath (flames licking, smoke rising). buildBlast
// returns ONE event made of nine parts, all sharing one origin and one
// boom time — so the explosion reads as one thing, not nine effects.
//
// Medium counts (Mill in brackets): fire 20 (54), smoke 26 (70),
// dust 16 (44), licking flames 36 (96), window leaks 12 (34),
// debris 30 (90), embers 90 (260). The chimney smoke (48 in Mill) is
// NOT part of a blast — it is ambient; a story that wants it uses
// <PuffCloud/> in its set.tsx instead.
//
// The Flash is the only part that shakes the camera, and only through
// WORLD_EVENTS: add {name: 'blast', at: <boom>} to the story's
// WORLD_EVENTS and shakeFromWorldEvents() turns it into a shake
// (a=1.2, decay 4.2) — see engine/camera/millcam.ts. The blast's own
// point light is part of the package (Mill's blast light, intensity
// decaying after the boom).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {rng} from '../world/rng';
import {PuffSystem, type Puff} from './dust';
import {Fireball} from './fire';
import type {V3} from './index';

// ---------------------------------------------------------------- Debris
/** Bricks, planks and roof tiles on ballistic arcs: p0 + v0 t + g t^2/2,
 *  resting where they land (Mill engine/vfx.ts, unchanged). */
export class Debris {
  readonly mesh: THREE.InstancedMesh;
  private pieces: {birth: number; p0: THREE.Vector3; v0: THREE.Vector3; dims: THREE.Vector3; axis: THREE.Vector3; spin: number; rest: number}[] = [];
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private p = new THREE.Vector3();
  private g = -15;
  keepClear: [number, number, number] | null = null;

  constructor(origin: THREE.Vector3, boom: number, n: number, seed: number) {
    const r = rng(seed);
    const kinds = [
      {d: [0.9, 0.12, 0.2], c: '#6b4a35'},
      {d: [0.32, 0.16, 0.18], c: '#8f4a3c'},
      {d: [0.55, 0.06, 0.4], c: '#3f323e'},
      {d: [0.4, 0.4, 0.4], c: '#7a5a40'},
    ];
    this.mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.9}), n);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    const col = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const k = kinds[Math.floor(r() * kinds.length)];
      const s = 0.7 + r() * 0.9;
      const a = r() * Math.PI * 2;
      const up = 0.35 + r() * 0.85;
      const out = Math.sqrt(1 - Math.min(up * up, 0.95));
      const towards = r() < 0.3 ? 1 : 0;
      const dir = new THREE.Vector3(Math.cos(a) * out, up, Math.sin(a) * out * 0.6 + towards * 0.25).normalize();
      this.pieces.push({
        birth: boom + r() * 0.05,
        p0: origin.clone().add(new THREE.Vector3((r() - 0.5) * 3, (r() - 0.5) * 1.5, (r() - 0.5) * 3)),
        v0: dir.multiplyScalar(6 + r() * 8),
        dims: new THREE.Vector3(k.d[0] * s, k.d[1] * s, k.d[2] * s),
        axis: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(),
        spin: 5 + r() * 12,
        rest: Math.min(k.d[0], k.d[1], k.d[2]) * s * 0.5,
      });
      col.set(k.c).multiplyScalar(0.6 + r() * 0.25);
      this.mesh.setColorAt(i, col);
    }
  }

  update(t: number) {
    let any = false;
    this.pieces.forEach((pc, i) => {
      const age = t - pc.birth;
      if (age < 0) {
        this.m.makeScale(0, 0, 0);
        this.mesh.setMatrixAt(i, this.m);
        return;
      }
      any = true;
      const a = 0.5 * this.g;
      const b = pc.v0.y;
      const c = pc.p0.y - pc.rest;
      const land = (-b - Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a);
      const tt = Math.min(age, land);
      this.p.copy(pc.p0).addScaledVector(pc.v0, tt);
      this.p.y = pc.p0.y + pc.v0.y * tt + a * tt * tt;
      if (age > land) {
        const skid = 1 - Math.exp(-(age - land) * 6);
        this.p.x += pc.v0.x * 0.08 * skid;
        this.p.z += pc.v0.z * 0.08 * skid;
        this.p.y = pc.rest;
      }
      this.q.setFromAxisAngle(pc.axis, pc.spin * tt);
      const kc = this.keepClear;
      if (kc && Math.hypot(this.p.x - kc[0], this.p.z - kc[1]) < kc[2]) {
        this.m.makeScale(0, 0, 0);
        this.mesh.setMatrixAt(i, this.m);
        return;
      }
      this.m.compose(this.p, this.q, pc.dims);
      this.mesh.setMatrixAt(i, this.m);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.visible = any;
  }
}

// ---------------------------------------------------------------- BlastEmbers
/** Sparks and embers: points that fly out, float up and flicker;
 *  additive, so no ink (Mill engine/vfx.ts Embers, unchanged). */
export class BlastEmbers {
  readonly points: THREE.Points;
  readonly mat: THREE.ShaderMaterial;
  constructor(origin: THREE.Vector3, n: number, seed: number) {
    const r = rng(seed);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute('aSeed', new THREE.Float32BufferAttribute(Float32Array.from({length: n * 4}, () => r()), 4));
    this.mat = new THREE.ShaderMaterial({
      uniforms: {uAge: {value: -1}, uOrigin: {value: origin.clone()}, uScale: {value: 1000}, uBright: {value: 1}},
      vertexShader: /* glsl */ `
        attribute vec4 aSeed;
        uniform float uAge; uniform vec3 uOrigin; uniform float uScale;
        varying float vA;
        void main() {
          float a = uAge - aSeed.w * 2.2;
          vec3 dir = normalize(aSeed.xyz * 2.0 - 1.0 + vec3(0.0, 1.1, 0.25));
          float life = 1.4 + aSeed.x * 2.2;
          vec3 p = uOrigin + dir * (2.0 + aSeed.y * 7.0) * (1.0 - exp(-max(a, 0.0) * 2.4));
          p.y += max(a, 0.0) * (0.8 + aSeed.z * 1.8);
          p.x += sin(a * 2.7 + aSeed.x * 31.0) * 0.5 * max(a, 0.0);
          p.z += cos(a * 2.1 + aSeed.y * 17.0) * 0.5 * max(a, 0.0);
          vA = (a > 0.0 && a < life) ? (1.0 - a / life) : 0.0;
          vA *= 0.55 + 0.45 * sin(a * 28.0 + aSeed.z * 60.0);
          vec4 mv = viewMatrix * vec4(p, 1.0);
          gl_PointSize = uScale * (0.05 + aSeed.y * 0.07) / max(-mv.z, 0.5);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uBright; varying float vA;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = 1.0 - smoothstep(0.2, 0.5, length(c));
          gl_FragColor = vec4(vec3(5.0, 2.0, 0.5) * vA * d * uBright, 1.0);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(g, this.mat);
    this.points.frustumCulled = false;
  }
}

// ---------------------------------------------------------------- Flash
/** The 1-3 frame white-hot core, and the shock ring: additive, no ink
 *  (Mill engine/vfx.ts Flash, unchanged geometry/shaders; the timing
 *  below is RCM's — Mill set uI from its frame loop). */
export class Flash {
  readonly core: THREE.Mesh;
  readonly ring: THREE.Mesh;
  readonly coreMat: THREE.ShaderMaterial;
  readonly ringMat: THREE.ShaderMaterial;
  constructor(origin: THREE.Vector3, ground: THREE.Vector3) {
    this.coreMat = new THREE.ShaderMaterial({
      uniforms: {uI: {value: 0}},
      vertexShader: /* glsl */ `
        varying vec3 vN; varying vec3 vV;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vN = normalize(mat3(modelMatrix) * normal);
          vV = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uI; varying vec3 vN; varying vec3 vV;
        void main() {
          float f = pow(max(dot(normalize(vN), normalize(vV)), 0.0001), 1.5);
          gl_FragColor = vec4(vec3(5.0, 3.8, 2.4) * f * uI, 1.0);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.core = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), this.coreMat);
    this.core.position.copy(origin);
    this.ringMat = new THREE.ShaderMaterial({
      uniforms: {uI: {value: 0}, uP: {value: 0}},
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uI; uniform float uP; varying vec2 vUv;
        void main() {
          float r = length(vUv - 0.5) * 2.0;
          float w = 0.06 + 0.1 * uP;
          float band = smoothstep(1.0 - w, 1.0 - w * 0.4, r) * (1.0 - smoothstep(1.0 - w * 0.4, 1.0, r));
          gl_FragColor = vec4(vec3(3.0, 2.2, 1.4) * band * uI, 1.0);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    this.ring = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.ringMat);
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.copy(ground);
  }

  /** age = t - boom. Peak is 1-3 frames: core flashes and dies in
   *  ~0.1 s, the ring expands and fades over ~0.4 s. Never a white
   *  frame: the core is a sphere at the blast origin, not a screen fill. */
  update(t: number, boom: number) {
    const age = t - boom;
    const coreI = age < 0 ? 0 : Math.exp(-age * 9);
    this.coreMat.uniforms.uI.value = coreI;
    const s = 1 + Math.max(0, age) * 2;
    this.core.scale.setScalar(Math.max(s, 0.01));
    this.core.visible = coreI > 0.01;
    const ringI = age < 0 ? 0 : Math.exp(-age * 2.5);
    this.ringMat.uniforms.uI.value = ringI;
    this.ringMat.uniforms.uP.value = Math.min(1, Math.max(0, age) * 1.5);
    const rs = 1 + Math.max(0, age) * 6;
    this.ring.scale.setScalar(rs);
    this.ring.visible = ringI > 0.01;
  }
}

// ---------------------------------------------------------------- buildBlast
export interface BlastFx {
  objects: THREE.Object3D[];
  light: THREE.PointLight;
  update: (t: number) => void;
}

export function buildBlast(
  origin: THREE.Vector3,
  boom: number,
  opts: {seed?: number; scale?: number; windowPts?: THREE.Vector3[]} = {},
): BlastFx {
  const seed = opts.seed ?? 1234;
  const scale = opts.scale ?? 1;
  const windowPts = opts.windowPts ?? [];
  const r = rng(seed);
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const randDir = (upBias: number) => V(r() * 2 - 1, r() * upBias, r() * 2 - 1).normalize();
  const S = (n: number, k: number) => Math.round(n * k); // Medium scale-down

  const fire: Puff[] = Array.from({length: S(54, 20 / 54)}, (_, i) => ({
    birth: boom + (i / 20) * 0.14,
    life: 1.5 + r() * 1.3,
    origin: origin.clone(),
    dir: randDir(1.4).add(V(0, 0.35, 0.2)).normalize(),
    dist: (1.6 + r() * 3.6) * scale,
    expand: 0.45 + r() * 0.25,
    rise: 1.4 + r() * 1.6,
    buoy: 0.6,
    size: (1.0 + r() * 1.5) * scale,
    grow: 0.14,
    heat0: 1,
    cool: 0.35 + r() * 0.35,
    spin: V(r() * 6, r() * 6, r() * 6),
    shade: 0.55 + r() * 0.2,
    wind: V(0.5, 0, 0),
  }));
  const smoke: Puff[] = Array.from({length: 26}, (_, i) => ({
    birth: boom + 0.18 + i * 0.042,
    life: 2.6 + r() * 1.6,
    origin: origin.clone().add(V((r() - 0.5) * 3 * scale, -0.8 + r(), (r() - 0.5) * 3 * scale)),
    dir: V(0, 1, 0),
    dist: 0,
    expand: 1,
    rise: 3.0 + r() * 1.6,
    buoy: -0.35,
    size: (1.1 + r() * 1.3) * scale,
    grow: 0.5,
    heat0: 0.38,
    cool: 0.35,
    spin: V(r() * 3, r() * 3, r() * 3),
    shade: 0.55 + r() * 0.25,
    wind: V(0.9, 0, 0.15),
  }));
  const base = V(origin.x, 0.3, origin.z + 3.6 * scale);
  const dust: Puff[] = Array.from({length: 16}, (_, i) => {
    const a = (i / 16) * Math.PI * 2 + r() * 0.2;
    return {
      birth: boom + 0.05 + r() * 0.1,
      life: 0.7 + r() * 0.4,
      origin: base.clone(),
      dir: V(Math.cos(a), 0.05, Math.sin(a)),
      dist: (2.5 + r() * 1.5) * scale,
      expand: 0.35,
      rise: 0.45,
      buoy: 0,
      size: (0.2 + r() * 0.2) * scale,
      grow: 0.2,
      heat0: 0,
      cool: 1,
      spin: V(r() * 3, r() * 3, r() * 3),
      shade: 0.8 + r() * 0.2,
      wind: V(0.3, 0, 0),
    };
  });
  const flames: Puff[] = Array.from({length: 36}, (_, i) => ({
    birth: boom + 0.45 + i * 0.036,
    life: 0.55 + r() * 0.45,
    origin: V(origin.x + (r() - 0.5) * 6 * scale, 7.0 * scale, origin.z + 1.6 + (r() - 0.5) * 2.4 * scale),
    dir: V(0, 1, 0),
    dist: 0,
    expand: 1,
    rise: 2.2 + r() * 1.5,
    buoy: 0.8,
    size: (0.6 + r() * 0.6) * scale,
    grow: 0.12,
    heat0: 0.95,
    cool: 0.5,
    spin: V(r() * 4, r() * 4, r() * 4),
    shade: 0.6,
    wind: V(0.4, 0, 0),
  }));
  const leaks: Puff[] = windowPts.length === 0 ? [] : Array.from({length: 12}, (_, i) => {
    const w = windowPts[i % windowPts.length];
    return {
      birth: boom - 1.15 + r() * 0.95,
      life: 0.6 + r() * 0.5,
      origin: w.clone(),
      dir: V((r() - 0.5) * 0.4, 0.2, 1).normalize(),
      dist: (0.6 + r() * 0.8) * scale,
      expand: 0.3,
      rise: 0.4,
      buoy: 0,
      size: (0.12 + r() * 0.12) * scale,
      grow: 0.12,
      heat0: 0.12,
      cool: 0.4,
      spin: V(r() * 3, r() * 3, r() * 3),
      shade: 0.9,
      wind: V(0.2, 0, 0),
    };
  });

  const fireSys = new PuffSystem(fire, '#4a4452', 1);
  const smokeSys = new PuffSystem(smoke, '#4a4452', 2);
  const dustSys = new PuffSystem(dust, '#c9b48f', 3);
  const flameSys = new PuffSystem(flames, '#4a3a3a', 4);
  const leakSys = new PuffSystem(leaks, '#cdbb98', 5);
  const debris = new Debris(origin, boom, 30, 77);
  // NOTE: no mesh.scale here — Debris/Embers bake the absolute origin
  // into their positions, so scaling the mesh would drag the whole
  // blast toward the world origin. The blast's size is set by the puff
  // sizes/distances (scaled above) and the Fireball instead.
  const embers = new BlastEmbers(origin, 90, 88);
  const flash = new Flash(origin, V(origin.x, 0.06, origin.z));
  const light = new THREE.PointLight('#ff8a3d', 0, 70, 1.6);
  light.position.copy(origin).add(V(0, 0.5, 3 * scale));

  const objects: THREE.Object3D[] = [
    fireSys.mesh, smokeSys.mesh, dustSys.mesh, flameSys.mesh, leakSys.mesh,
    debris.mesh, embers.points, flash.core, flash.ring,
  ];
  return {
    objects,
    light,
    update(t: number) {
      fireSys.update(t);
      smokeSys.update(t);
      dustSys.update(t);
      flameSys.update(t);
      leakSys.update(t);
      debris.update(t);
      embers.mat.uniforms.uAge.value = t - boom;
      flash.update(t, boom);
      const age = t - boom;
      light.intensity = age < 0 ? 0 : 80 * Math.exp(-age * 1.2) * scale;
    },
  };
}

/** One explosion in a story: <Blast t origin={[x, y, z]} boom={47.7} />.
 *  Add the same moment to the story's WORLD_EVENTS as {name: 'blast',
 *  at: 47.7} so the camera shakes once (and only once) with it.
 *  The Fireball is part of the package (Medium approximation — see
 *  engine/fx/fire.tsx). */
export const Blast: React.FC<{
  t: number; origin: V3; boom: number; scale?: number; seed?: number; windowPts?: V3[];
}> = ({t, origin, boom, scale = 1, seed = 1234, windowPts}) => {
  const fx = useMemo(() => buildBlast(
    new THREE.Vector3(...origin),
    boom,
    {seed, scale, windowPts: windowPts?.map((p) => new THREE.Vector3(...p))},
  ), [origin, boom, scale, seed, windowPts]);
  fx.update(t);
  return (<>
    {fx.objects.map((o, i) => <primitive key={i} object={o} />)}
    <primitive object={fx.light} />
    <Fireball t={t} origin={origin} boom={boom} size={scale * 1.2} />
  </>);
};
