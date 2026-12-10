// Weather — Mill's Snow / Rain / Motes, adapted to RCM.
//
// Mill (engine/fx2.ts): Snow is 9000 soft flakes in a box that WRAPS
// around a centre (the camera's target), so the box follows the camera
// without popping; Rain is thin streaks falling in a box the same way;
// Motes are tiny slow dust specks that glint where the light is.
//
// Adaptations for RCM:
//   - Mill's motion-blur streak uniforms (uPrevVP / uNextVP / uStreak)
//     are dropped: they need the previous/next subframe view-projection
//     matrices, which RCM's render loop does not supply. The flakes are
//     drawn as soft discs instead (Mill's own round-60 falloff), which
//     reads the same at 720p.
//   - Mill puts the points on layer 1 (its ink pass lives there); RCM
//     leaves them on layer 0 (see fx/index.ts rule 4).
//   - All three are pure functions of (t, cam): the component builds the
//     geometry once (useMemo, seeded) and only writes uniforms per frame.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {rng} from '../world/rng';
import type {V3} from './index';

type Cam = THREE.Vector3;

/** One THREE.Points whose positions are all computed in the shader from
 *  aSeed — the geometry's position attribute is just zeros. */
const seedGeometry = (n: number, seed: number): THREE.BufferGeometry => {
  const r = rng(seed);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(Float32Array.from({length: n * 4}, () => r()), 4));
  return g;
};

/** Snowfall — Mill's Snow at Medium (3000 flakes, was 9000).
 *  Box 18x12x18 m wrapped around the camera, flakes fall + sway. */
export const Snow: React.FC<{
  t: number; cam: Cam; count?: number; seed?: number;
  box?: V3; speed?: number; amount?: number; color?: string;
}> = ({t, cam, count = 3000, seed = 5, box = [18, 12, 18], speed = 0.9, amount = 1, color = '#d9e6ff'}) => {
  const fx = useMemo(() => {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: {value: 0},
        uCenter: {value: new THREE.Vector3()},
        uBox: {value: new THREE.Vector3(...box)},
        uSpeed: {value: speed},
        uScale: {value: 1000},
        uAmount: {value: amount},
        uColor: {value: new THREE.Color(color)},
      },
      vertexShader: /* glsl */ `
        attribute vec4 aSeed;
        uniform float uTime; uniform vec3 uCenter; uniform vec3 uBox; uniform float uSpeed; uniform float uScale;
        varying float vA; varying float vR; varying float vS;
        void main() {
          float h = uBox.y;
          float sp = uSpeed * (0.6 + 0.8 * aSeed.w);
          float y = mod(aSeed.z * h - uTime * sp, h);
          vec3 p = vec3((aSeed.x - 0.5) * uBox.x, y - h * 0.35, (aSeed.y - 0.5) * uBox.z);
          p.x = mod(p.x + uBox.x * 0.5 - uCenter.x, uBox.x) - uBox.x * 0.5 + uCenter.x;
          p.z = mod(p.z + uBox.z * 0.5 - uCenter.z, uBox.z) - uBox.z * 0.5 + uCenter.z;
          p.y += uCenter.y;
          p.x += sin(uTime * (0.7 + aSeed.x) + aSeed.y * 40.0) * 0.35 + uTime * 0.25;
          p.z += cos(uTime * (0.5 + aSeed.y) + aSeed.x * 30.0) * 0.3;
          vec4 mv = viewMatrix * vec4(p, 1.0);
          float dist = -mv.z;
          float base = uScale * (0.018 + aSeed.w * 0.022) / max(dist, 0.3);
          vA = smoothstep(0.35, 1.4, dist) * (1.0 - smoothstep(14.0, 22.0, dist));
          vR = base;
          vS = base * 1.7 + 2.0;
          gl_PointSize = vS;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uAmount; varying float vA; varying float vR; varying float vS;
        void main() {
          vec2 q = (gl_PointCoord - 0.5) * vS;
          float r = length(q) / max(vR, 1e-3);
          float disc = exp(-r * r * 9.0); // soft falloff (Mill round 60: hard-edged discs read as confetti)
          gl_FragColor = vec4(uColor, disc * vA * uAmount * 0.9);
        }`,
      transparent: true,
      depthWrite: false,
    });
    const points = new THREE.Points(seedGeometry(count, seed), mat);
    points.frustumCulled = false;
    return {points, mat};
  }, [count, seed, box, speed, amount, color]);
  fx.mat.uniforms.uTime.value = t;
  (fx.mat.uniforms.uCenter.value as THREE.Vector3).copy(cam);
  return <primitive object={fx.points} />;
};

/** Rain — Mill's Rain (engine/vfx.ts) at Medium (3000 streaks).
 *  Thin instanced planes falling in a box around the camera, slanted by
 *  the wind; near streaks fade so no fat bar crosses the lens. */
export const Rain: React.FC<{
  t: number; cam: Cam; count?: number; seed?: number;
  amount?: number; speed?: number; wind?: V3; color?: string;
}> = ({t, cam, count = 3000, seed = 7, amount = 0.22, speed = 11, wind = [1.6, 0, 0.6], color = '#ccd9f2'}) => {
  const fx = useMemo(() => {
    const r = rng(seed);
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(Float32Array.from({length: count * 3}, () => r()), 3));
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: {value: 0},
        uCenter: {value: new THREE.Vector3()},
        uBox: {value: new THREE.Vector3(16, 12, 16)},
        uSpeed: {value: speed},
        uWind: {value: new THREE.Vector3(...wind)},
        uColor: {value: new THREE.Color(color)},
        uAmount: {value: amount},
      },
      vertexShader: /* glsl */ `
        attribute vec3 aSeed;
        uniform float uTime; uniform vec3 uCenter; uniform vec3 uBox; uniform float uSpeed; uniform vec3 uWind;
        varying float vA; varying float vNear;
        void main() {
          float h = uBox.y;
          float y = mod(aSeed.z * h - uTime * uSpeed, h);
          vec3 p = uCenter + vec3((aSeed.x - 0.5) * uBox.x, y - h * 0.2, (aSeed.y - 0.5) * uBox.z);
          p += uWind * (y / uSpeed);
          vec3 fall = normalize(vec3(uWind.x, -uSpeed, uWind.z));
          vec3 toCam = normalize(cameraPosition - p + vec3(1e-5));
          vec3 side = normalize(cross(fall, toCam) + vec3(1e-5));
          vec3 wp = p + side * position.x * 0.012 - fall * position.y * 0.6;
          vNear = smoothstep(1.8, 4.5, length(cameraPosition - p)); // no fat bars across the lens
          vA = 0.35 + 0.65 * (0.5 - position.y);
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uAmount; varying float vA; varying float vNear;
        void main() { gl_FragColor = vec4(uColor, vA * uAmount * vNear); }`,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;
    // InstancedMesh starts with a zero instanceMatrix; give every
    // instance the identity matrix (the shader places each streak from
    // its aSeed, the matrix must not collapse it to the origin).
    const m = new THREE.Matrix4();
    for (let i = 0; i < count; i++) mesh.setMatrixAt(i, m);
    mesh.instanceMatrix.needsUpdate = true;
    return {mesh, mat};
  }, [count, seed, amount, speed, wind, color]);
  fx.mat.uniforms.uTime.value = t;
  (fx.mat.uniforms.uCenter.value as THREE.Vector3).copy(cam);
  return <primitive object={fx.mesh} />;
};

/** Dust motes — Mill's Motes at Medium (1000, was 2600). Tiny, slow,
 *  glinting specks drifting in a box; brighter near `focus` (a lamp). */
export const Motes: React.FC<{
  t: number; count?: number; seed?: number;
  min?: V3; max?: V3; focus?: V3; focusI?: number; color?: string;
}> = ({t, count = 1000, seed = 9, min = [-4.5, 0.4, -3.5], max = [4.5, 6.2, 3.5], focus = [0, 2, 0], focusI = 0, color = '#ffeecf'}) => {
  const fx = useMemo(() => {
    const r = rng(seed);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = min[0] + r() * (max[0] - min[0]);
      pos[i * 3 + 1] = min[1] + r() * (max[1] - min[1]);
      pos[i * 3 + 2] = min[2] + r() * (max[2] - min[2]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.Float32BufferAttribute(Float32Array.from({length: count * 4}, () => r()), 4));
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: {value: 0},
        uScale: {value: 1000},
        uI: {value: 1},
        uColor: {value: new THREE.Color(color)},
        uFocus: {value: new THREE.Vector3(...focus)},
        uFocusI: {value: focusI},
      },
      vertexShader: /* glsl */ `
        attribute vec4 aSeed;
        uniform float uTime; uniform float uScale; uniform vec3 uFocus; uniform float uFocusI;
        varying float vA;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.31 + aSeed.x * 50.0) * 0.4;
          p.y += sin(uTime * 0.23 + aSeed.y * 40.0) * 0.3;
          p.z += cos(uTime * 0.27 + aSeed.z * 60.0) * 0.4;
          vec3 d = p - uFocus;
          float near = exp(-dot(d, d) * 0.6) * uFocusI;
          float a = uTime * 1.6 + aSeed.w * 6.28;
          p += near * vec3(cos(a), sin(a * 0.7) * 0.4, sin(a)) * 0.35;
          vec4 mv = viewMatrix * vec4(p, 1.0);
          gl_PointSize = uScale * (0.004 + aSeed.w * 0.006) / max(-mv.z, 0.15);
          vA = (0.35 + 0.65 * aSeed.x) * (0.6 + 0.4 * sin(uTime * 2.0 + aSeed.y * 30.0)) * (1.0 + near * 3.0);
          vA *= smoothstep(0.12, 0.6, -mv.z);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uI; varying float vA;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float d = 1.0 - smoothstep(0.1, 0.5, length(c));
          gl_FragColor = vec4(uColor * d * vA * uI, 1.0);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(g, mat);
    points.frustumCulled = false;
    return {points, mat};
  }, [count, seed, min, max, focus, focusI, color]);
  fx.mat.uniforms.uTime.value = t;
  return <primitive object={fx.points} />;
};
