// Dust — Mill's FlourCloud + Spark + PuffSystem, adapted to RCM.
//
// FlourCloud (engine/fx2.ts): a thrown handful of flour — a cloud that
// blooms out, hangs, and then BURNS from the spark outward. Before the
// flame front reaches a speck it is pale dust; when it does, the speck
// flares and dies. The shader is Mill's, unchanged except for the layer
// (see fx/index.ts rule 4): uAge = seconds since the throw, uIgnite =
// the age at which the spark touches the cloud, uSpark = where the
// spark is, uFront = metres/second the flame front travels.
//
// PuffSystem (engine/vfx.ts): lumpy-ball puffs (fire / smoke / dust)
// as one InstancedMesh with a toon-banded shader — hot where the puff
// faces the camera, banded like a cartoon, cooling from orange to
// smoke. `update(t)` rewrites every instance matrix from scratch, so
// it is a pure function of time like everything else here.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {rng} from '../world/rng';
import type {V3} from './index';

/** A thrown dust/flour cloud. Invisible before `throwAt`; blooms, hangs,
 *  and (only if `igniteAt` is given) burns outward from `spark`. */
export const FlourCloud: React.FC<{
  t: number; origin: V3; size?: number; throwAt?: number;
  igniteAt?: number; spark?: V3; count?: number; seed?: number; dense?: number;
}> = ({t, origin, size = 0.45, throwAt = 0, igniteAt, spark, count = 1500, seed = 21, dense = 1}) => {
  const fx = useMemo(() => {
    const r = rng(seed);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3));
    const s = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const u = r() * 2 - 1;
      const a = r() * Math.PI * 2;
      const q = Math.sqrt(1 - u * u);
      s[i * 4] = Math.cos(a) * q;
      s[i * 4 + 1] = Math.abs(u) * 0.8 + 0.4;
      s[i * 4 + 2] = Math.sin(a) * q;
      s[i * 4 + 3] = r();
    }
    g.setAttribute('aDir', new THREE.Float32BufferAttribute(s, 4));
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uAge: {value: -1},
        uOrigin: {value: new THREE.Vector3(...origin)},
        uSize: {value: size},
        uIgnite: {value: 1e9},
        uSpark: {value: new THREE.Vector3(...(spark ?? origin))},
        uFront: {value: 2.5},
        uScale: {value: 1000},
        uLight: {value: new THREE.Color(0.9, 0.85, 0.8)},
        uDense: {value: dense},
      },
      vertexShader: /* glsl */ `
        attribute vec4 aDir;
        uniform float uAge; uniform vec3 uOrigin; uniform float uSize; uniform float uIgnite; uniform vec3 uSpark; uniform float uFront; uniform float uScale;
        varying float vA; varying float vBurn; varying float vPuff;
        void main() {
          float a = max(uAge, 0.0);
          float puff = step(fract(aDir.w * 7.31), 0.45);
          vPuff = puff;
          vec3 dir = normalize(aDir.xyz);
          float spread = uSize * (0.35 + 0.65 * aDir.w) * (1.0 - exp(-a * 3.5));
          vec3 p = uOrigin + dir * spread;
          p.y += uSize * 0.6 * (1.0 - exp(-a * 2.0)) - a * 0.03;
          p.x += sin(a * 1.3 + aDir.w * 30.0) * 0.04 * a;
          p.z += cos(a * 1.1 + aDir.w * 20.0) * 0.04 * a;
          float reach = uIgnite + distance(p, uSpark) / uFront;
          float b = uAge - reach;
          vBurn = b < 0.0 ? 0.0 : exp(-b * mix(9.0, 3.2, puff));
          float gone = b > 0.0 ? smoothstep(0.05, 0.25, b) * (1.0 - puff) + smoothstep(0.0, 0.12, b) * puff : 0.0;
          vA = (uAge < 0.0 ? 0.0 : 1.0) * (1.0 - gone) * (0.25 + 0.75 * aDir.w) * mix(0.38, 0.2, puff);
          vec4 mv = viewMatrix * vec4(p, 1.0);
          gl_PointSize = uScale * mix(0.004 + 0.007 * aDir.w, 0.13 * uSize * (0.7 + 0.6 * fract(aDir.w * 13.7)), puff) * (1.0 + vBurn * 1.6 * (1.0 - puff)) / max(-mv.z, 0.1);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uLight; uniform float uDense; varying float vA; varying float vBurn; varying float vPuff;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = mix(1.0 - smoothstep(0.1, 0.5, length(c)), exp(-dot(c, c) * 12.0), vPuff);
          d *= 1.0 - smoothstep(0.4, 0.5, max(abs(c.x), abs(c.y)));
          vec3 lit = uLight * mix(0.7, mix(1.05, 0.62, gl_PointCoord.y), vPuff);
          vec3 col = mix(lit, vec3(3.0, 1.2, 0.3), vBurn * (1.0 - vPuff));
          gl_FragColor = vec4(col, min(d * vA * mix(0.55, 1.0, vBurn) * uDense, 0.85));
        }`,
      transparent: true,
      depthWrite: false,
    });
    const points = new THREE.Points(g, mat);
    points.frustumCulled = false;
    return {points, mat};
  }, [origin, size, spark, count, seed, dense]);
  fx.mat.uniforms.uAge.value = t - throwAt;
  fx.mat.uniforms.uIgnite.value = igniteAt == null ? 1e9 : Math.max(0, igniteAt - throwAt);
  return <primitive object={fx.points} />;
};

/** One spark — Mill's Spark (engine/fx2.ts): a glowing speck with a
 *  cartoon twinkle round the core, so it reads at phone size. Visible
 *  from `at` for `life` seconds, drifting up. The glow texture is drawn
 *  on a canvas (guarded: no document = plain core only). */
export const Spark: React.FC<{
  t: number; pos: V3; at?: number; life?: number; size?: number;
}> = ({t, pos, at = 0, life = 1.5, size = 0.13}) => {
  const fx = useMemo(() => {
    const mat = new THREE.MeshBasicMaterial({color: new THREE.Color(12, 6, 1.5)});
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 6), mat);
    let tex: THREE.Texture | null = null;
    if (typeof document !== 'undefined') {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 128;
      const c = cv.getContext('2d')!;
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,240,200,1)');
      g.addColorStop(0.18, 'rgba(255,190,90,0.75)');
      g.addColorStop(0.5, 'rgba(255,140,40,0.18)');
      g.addColorStop(1, 'rgba(255,120,30,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
      c.fillStyle = 'rgba(255,235,190,0.95)';
      for (const [w, h] of [[6, 58], [58, 6]]) {
        c.beginPath();
        c.moveTo(64 - w, 64);
        c.quadraticCurveTo(64, 64, 64, 64 - h);
        c.quadraticCurveTo(64, 64, 64 + w, 64);
        c.quadraticCurveTo(64, 64, 64, 64 + h);
        c.quadraticCurveTo(64, 64, 64 - w, 64);
        c.fill();
      }
      tex = new THREE.CanvasTexture(cv);
    }
    const glow = new THREE.SpriteMaterial({map: tex ?? undefined, color: new THREE.Color(3, 2.2, 1.4), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true});
    glow.depthTest = false;
    const sp = new THREE.Sprite(glow);
    sp.scale.setScalar(size);
    sp.renderOrder = 20;
    mesh.renderOrder = 20;
    mesh.add(sp);
    return {mesh, glow};
  }, [size]);
  const age = t - at;
  const vis = age >= 0 && age <= life;
  fx.mesh.visible = vis;
  if (vis) {
    fx.mesh.position.set(pos[0] + Math.sin(age * 3) * 0.05, pos[1] + age * 0.4, pos[2] + Math.cos(age * 2.4) * 0.05);
    const k = 1 - age / life;
    fx.glow.opacity = Math.min(1, k * 2);
  }
  return <primitive object={fx.mesh} />;
};

// ---------------------------------------------------------------- PuffSystem
export interface Puff {
  birth: number; life: number; origin: THREE.Vector3; dir: THREE.Vector3;
  dist: number; expand: number; rise: number; buoy: number; size: number;
  grow: number; heat0: number; cool: number; spin: THREE.Vector3;
  shade: number; wind: THREE.Vector3;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOutBack = (x: number, s = 1.2) => { const u = clamp01(x); const c = s; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const sstep = (a: number, b: number, x: number) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

/** A lumpy ball: puffs of fire, smoke and dust. Smooth normals, so the
 *  toon bands curve. (Mill engine/vfx.ts, unchanged.) */
function lumpyBall(seed: number) {
  const g = new THREE.IcosahedronGeometry(1, 3);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const r = rng(seed);
  const bumps = Array.from({length: 7}, () => new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize());
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let k = 1;
    for (const b of bumps) k += 0.16 * Math.pow(Math.max(0, v.dot(b)), 3);
    v.multiplyScalar(k);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  const merged = mergeVertices(g);
  merged.computeVertexNormals();
  return merged;
}
function mergeVertices(g: THREE.BufferGeometry) {
  const pos = g.attributes.position as THREE.BufferAttribute;
  const map = new Map<string, number>();
  const verts: number[] = [];
  const index: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const key = `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
    let id = map.get(key);
    if (id === undefined) {
      id = verts.length / 3;
      map.set(key, id);
      verts.push(pos.getX(i), pos.getY(i), pos.getZ(i));
    }
    index.push(id);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  out.setIndex(index);
  return out;
}

const puffVert = /* glsl */ `
attribute float aHeat;
attribute float aShade;
varying vec3 vN;
varying vec3 vWorld;
varying float vHeat;
varying float vShade;
void main() {
  vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
  vWorld = wp.xyz;
  vHeat = aHeat;
  vShade = aShade;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const puffFrag = /* glsl */ `
uniform vec3 uSun;
uniform vec3 uSunCol;
uniform vec3 uAmb;
uniform vec3 uSmoke;
uniform vec3 uGlowPos;
uniform float uGlow;
varying vec3 vN;
varying vec3 vWorld;
varying float vHeat;
varying float vShade;
vec3 fireRamp(float h) {
  vec3 c = mix(vec3(0.05, 0.01, 0.0), vec3(0.75, 0.12, 0.03), smoothstep(0.05, 0.3, h));
  c = mix(c, vec3(1.35, 0.4, 0.045), smoothstep(0.3, 0.62, h));
  c = mix(c, vec3(1.7, 1.1, 0.18), smoothstep(0.62, 0.92, h));
  return c;
}
void main() {
  vec3 n = normalize(vN + vec3(1e-5));
  vec3 v = normalize(cameraPosition - vWorld + vec3(1e-5));
  float d = max(dot(n, normalize(uSun)), 0.0);
  float band = d > 0.55 ? 1.0 : (d > 0.18 ? 0.62 : 0.36);
  vec3 base = uSmoke * vShade * (uAmb + uSunCol * band);
  vec3 toG = uGlowPos - vWorld;
  float dist = length(toG);
  float facing = max(dot(n, toG / max(dist, 1e-3)), 0.0);
  base += uSmoke * vec3(1.0, 0.42, 0.14) * uGlow * (facing > 0.35 ? 1.0 : 0.45) / (1.0 + dist * dist * 0.03);
  float h = vHeat * (0.55 + 0.45 * max(dot(n, v), 0.0));
  h = floor(h * 5.0) / 5.0; // cooling puffs go to smoke, not half-orange
  vec3 col = mix(base, fireRamp(h), smoothstep(0.15, 0.35, h));
  gl_FragColor = vec4(col, 1.0);
}`;

export class PuffSystem {
  readonly mesh: THREE.InstancedMesh;
  readonly mat: THREE.ShaderMaterial;
  private heat: THREE.InstancedBufferAttribute;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();

  constructor(readonly puffs: Puff[], smoke: string, seed: number) {
    const geo = lumpyBall(seed);
    this.heat = new THREE.InstancedBufferAttribute(new Float32Array(puffs.length), 1);
    const shade = new THREE.InstancedBufferAttribute(new Float32Array(puffs.map((pf) => pf.shade)), 1);
    geo.setAttribute('aHeat', this.heat);
    geo.setAttribute('aShade', shade);
    this.mat = new THREE.ShaderMaterial({
      vertexShader: puffVert,
      fragmentShader: puffFrag,
      uniforms: {
        uSun: {value: new THREE.Vector3(0.4, 0.8, 0.3)},
        uSunCol: {value: new THREE.Color(0.5, 0.55, 0.8)},
        uAmb: {value: new THREE.Color(0.3, 0.3, 0.42)},
        uSmoke: {value: new THREE.Color(smoke)},
        uGlowPos: {value: new THREE.Vector3()},
        uGlow: {value: 0},
      },
    });
    this.mesh = new THREE.InstancedMesh(geo, this.mat, puffs.length);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
  }

  /** Recompute every instance from t. Call once per frame; pure. */
  update(t: number) {
    let any = false;
    this.puffs.forEach((pf, i) => {
      const age = t - pf.birth;
      if (age < 0 || age > pf.life) {
        this.m.makeScale(0, 0, 0);
        this.mesh.setMatrixAt(i, this.m);
        this.heat.setX(i, 0);
        return;
      }
      any = true;
      const u = age / pf.life;
      this.p.copy(pf.origin)
        .addScaledVector(pf.dir, pf.dist * easeOutExpo(age / pf.expand))
        .addScaledVector(pf.wind, age);
      this.p.y += pf.rise * age + 0.5 * pf.buoy * age * age;
      const k = pf.size * easeOutBack(clamp01(age / pf.grow), 1.2) * (1 + 0.35 * u) * (1 - sstep(0.62, 1, u));
      this.s.setScalar(Math.max(k, 1e-4));
      this.e.set(pf.spin.x * (1 + age), pf.spin.y * (1 + age), pf.spin.z * (1 + age));
      this.q.setFromEuler(this.e);
      this.m.compose(this.p, this.q, this.s);
      this.mesh.setMatrixAt(i, this.m);
      this.heat.setX(i, pf.heat0 * Math.exp(-age / pf.cool));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    this.heat.needsUpdate = true;
    this.mesh.visible = any;
  }
}

/** A free-standing puff cloud (smoke from a chimney, dust from a
 *  collapse) — the caller builds the Puff[] (birth/life/origin/...),
 *  this renders it. For a full explosion use <Blast/> instead. */
export const PuffCloud: React.FC<{t: number; puffs: Puff[]; smoke?: string; seed?: number}> =
  ({t, puffs, smoke = '#4a4452', seed = 1}) => {
    const sys = useMemo(() => new PuffSystem(puffs, smoke, seed), [puffs, smoke, seed]);
    sys.update(t);
    return <primitive object={sys.mesh} />;
  };
