// Fire — Mill's Flames + RuinEmbers, and a light Fireball, adapted to RCM.
//
// Flames (engine/fx2.ts): upright billboards that turn about Y to face
// the camera, a noise-eroded tongue of fire rising through them.
// Additive-free: the body is solid cartoon flame, only the soft edge
// blends, and the hot core feeds the bloom.
//
// RuinEmbers (engine/fx2.ts, round 122): a steady stream of small hot
// sparks climbing from the flame spots, drifting with the wind, winking
// out — each ember loops on its own life, so it is a pure function of
// time like the rest.
//
// Fireball — HONEST NOTE: Mill's Fireball (engine/fireball.ts) is a
// 64-step raymarched volume of 36 smooth-unioned lobes that reads the
// scene's depth texture to stop at whatever is in front. RCM has no
// depth texture to hand it, and 64 raymarch steps per pixel is the
// heaviest shader in the whole Mill kit — far too heavy for swangle at
// Medium. So this is NOT that raymarcher. It is a Medium approximation:
// one expanding sphere whose fragment shader paints fbm noise through
// Mill's fire ramp, cooling from white-yellow to soot over ~6 s. It
// reads as a fireball at 720p and costs one sphere. If a story ever
// needs the real volume, that is a High-only job with a depth texture
// wired through the post chain first.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {rng} from '../world/rng';
import type {V3} from './index';

export type FlameSpot = {p: V3; w: number; h: number};

/** Licking flames at given spots (each: base position, width, height).
 *  Pure function of t; intensity 1 = full burn, 0 = out. */
export const Flames: React.FC<{
  t: number; spots: FlameSpot[]; seed?: number; intensity?: number; grow?: number;
}> = ({t, spots, seed = 5, intensity = 1, grow = 1}) => {
  const fx = useMemo(() => {
    const r = rng(seed);
    const base = new THREE.PlaneGeometry(1, 1);
    base.translate(0, 0.5, 0);
    const g = new THREE.InstancedBufferGeometry();
    g.index = base.index;
    g.setAttribute('position', base.getAttribute('position'));
    g.setAttribute('uv', base.getAttribute('uv'));
    const n = spots.length;
    const ip = new Float32Array(n * 3);
    const is = new Float32Array(n * 3);
    spots.forEach((s, i) => {
      ip.set([s.p[0], s.p[1], s.p[2]], i * 3);
      is.set([s.w, s.h, r() * 100], i * 3);
    });
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(ip, 3));
    g.setAttribute('iSize', new THREE.InstancedBufferAttribute(is, 3));
    g.instanceCount = n;
    const mat = new THREE.ShaderMaterial({
      uniforms: {uTime: {value: 0}, uI: {value: 1}, uGrow: {value: 1}},
      vertexShader: /* glsl */ `
        attribute vec3 iPos; attribute vec3 iSize;
        uniform float uTime; uniform float uGrow;
        varying vec2 vUv; varying float vSeed;
        void main() {
          vUv = uv; vSeed = iSize.z;
          vec3 right = normalize(vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) * vec3(1.0, 0.0, 1.0) + vec3(1e-4, 0.0, 0.0));
          float sway = sin(uTime * 2.3 + iSize.z) * 0.06 * position.y;
          vec3 p = (modelMatrix * vec4(iPos, 1.0)).xyz + right * (position.x + sway) * iSize.x + vec3(0.0, position.y * iSize.y * uGrow * (0.85 + 0.15 * sin(uTime * 5.0 + iSize.z * 3.0)), 0.0);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime; uniform float uI;
        varying vec2 vUv; varying float vSeed;
        float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
        float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * vn(p); p *= 2.03; a *= 0.5; } return s; }
        void main() {
          float y = vUv.y;
          float tt = uTime * 2.6 + vSeed;
          vec2 q = vec2(vUv.x - 0.5, y);
          q.x += (fbm(vec2(vUv.x * 2.0 + vSeed, y * 2.0 - tt)) - 0.5) * 0.45 * y;
          float wid = 0.36 * pow(1.0 - y, 0.75) * (0.55 + 0.45 * smoothstep(0.0, 0.18, y));
          float shape = 1.0 - abs(q.x) / max(wid, 1e-3);
          float nn = fbm(vec2(vUv.x * 4.5 + vSeed * 1.7, y * 3.5 - tt * 1.3));
          float v = shape - nn * 0.9 * (0.25 + y) + 0.25;
          float a = smoothstep(0.0, 0.35, v) * smoothstep(0.0, 0.06, y) * (1.0 - smoothstep(0.85, 1.0, y));
          float temp = clamp(v * 1.1 * (1.0 - 0.55 * y), 0.0, 1.0);
          vec3 col = mix(vec3(0.9, 0.12, 0.02), vec3(1.0, 0.45, 0.06), smoothstep(0.1, 0.45, temp));
          col = mix(col, vec3(1.0, 0.85, 0.45), smoothstep(0.45, 0.85, temp));
          col *= 1.0 + 1.8 * smoothstep(0.55, 1.0, temp);
          gl_FragColor = vec4(col * uI * 1.35, clamp(a * 1.25, 0.0, 1.0) * uI);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const mesh = new THREE.Mesh(g, mat);
    mesh.frustumCulled = false;
    return {mesh, mat};
  }, [spots, seed]);
  fx.mat.uniforms.uTime.value = t;
  fx.mat.uniforms.uI.value = intensity;
  fx.mat.uniforms.uGrow.value = grow;
  return <primitive object={fx.mesh} />;
};

/** Embers over a burning ruin — Mill's RuinEmbers at Medium (300, was
 *  700). Each ember loops on its own life from one of the flame spots:
 *  climbs, drifts, shrinks as it cools, stays opaque (faded orange over
 *  a blue sky read pink in Mill — hence NormalBlending, not additive). */
export const RuinEmbers: React.FC<{
  t: number; spots: FlameSpot[]; count?: number; seed?: number; intensity?: number;
}> = ({t, spots, count = 300, seed = 1221, intensity = 1}) => {
  const fx = useMemo(() => {
    const r = rng(seed);
    const use = spots.filter((s) => s.h > 1.0);
    const src = use.length > 0 ? use : spots;
    const pos = new Float32Array(count * 3);
    const sd = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const s = src[Math.floor(r() * src.length)];
      pos[i * 3] = s.p[0] + (r() - 0.5) * s.w * 0.8;
      pos[i * 3 + 1] = s.p[1] + s.h * (0.25 + r() * 0.3);
      pos[i * 3 + 2] = s.p[2] + (r() - 0.5) * s.w * 0.8;
      for (let k = 0; k < 4; k++) sd[i * 4 + k] = r();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.Float32BufferAttribute(sd, 4));
    const mat = new THREE.ShaderMaterial({
      uniforms: {uTime: {value: 0}, uScale: {value: 1000}, uI: {value: 1}},
      vertexShader: /* glsl */ `
        attribute vec4 aSeed;
        uniform float uTime; uniform float uScale;
        varying float vA; varying float vHot;
        void main() {
          float life = 1.6 + aSeed.x * 2.2;
          float a = fract(uTime / life + aSeed.y) * life;
          vec3 p = position;
          p.y += (0.7 + aSeed.z * 1.0) * a + 0.18 * a * a;
          p.x += 0.35 * a + sin(uTime * 1.7 + aSeed.w * 40.0) * 0.12 * a;
          p.z += cos(uTime * 1.3 + aSeed.x * 50.0) * 0.12 * a;
          vec4 mv = viewMatrix * vec4(p, 1.0);
          float u = a / life;
          gl_PointSize = uScale * (0.05 + aSeed.w * 0.045) / max(-mv.z, 0.6) * mix(1.0, 0.35, u);
          float f = 0.75 + 0.25 * sin(uTime * (9.0 + aSeed.z * 8.0) + aSeed.y * 40.0);
          vA = smoothstep(0.0, 0.06, u) * smoothstep(1.0, 0.85, u) * f;
          vHot = 1.0 - u;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uI; varying float vA; varying float vHot;
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float r = length(c);
          float d = 1.0 - smoothstep(0.2, 0.32, r);
          vec3 col = mix(vec3(1.3, 0.36, 0.04), vec3(1.8, 0.78, 0.1), vHot);
          gl_FragColor = vec4(col, clamp(d * vA * uI, 0.0, 1.0));
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const points = new THREE.Points(g, mat);
    points.frustumCulled = false;
    return {points, mat};
  }, [spots, count, seed]);
  fx.mat.uniforms.uTime.value = t;
  fx.mat.uniforms.uI.value = intensity;
  return <primitive object={fx.points} />;
};

/** Fireball — Medium approximation (see the note at the top of this
 *  file). One expanding sphere, fbm noise through Mill's fire ramp,
 *  white-yellow core cooling to soot over ~6 s. Invisible before `boom`.
 *  `size` is the blast's radius in metres (Mill's Fireball size ~1). */
export const Fireball: React.FC<{
  t: number; origin: V3; boom: number; size?: number;
}> = ({t, origin, boom, size = 1}) => {
  const fx = useMemo(() => {
    const mat = new THREE.ShaderMaterial({
      uniforms: {uAge: {value: -1}, uSize: {value: size}},
      vertexShader: /* glsl */ `
        varying vec3 vN; varying vec3 vP;
        void main() {
          vN = normalize(normalMatrix * normal);
          vP = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uAge; uniform float uSize;
        varying vec3 vN; varying vec3 vP;
        float h2(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float vn(vec3 p){
          vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          float a = mix(mix(mix(h2(i), h2(i + vec3(1,0,0)), f.x), mix(h2(i + vec3(0,1,0)), h2(i + vec3(1,1,0)), f.x), f.y), 0.0, 0.0);
          float b = mix(mix(mix(h2(i + vec3(0,0,1)), h2(i + vec3(1,0,1)), f.x), mix(h2(i + vec3(0,1,1)), h2(i + vec3(1,1,1)), f.x), f.y), 0.0, 0.0);
          return mix(a, b, f.z);
        }
        float fbm(vec3 p){ float a = 0.55, s = 0.0; for (int i = 0; i < 4; i++){ s += a * vn(p); p = p * 2.07 + vec3(1.7, 9.2, 3.1); a *= 0.48; } return s; }
        vec3 fireRamp(float tt){
          vec3 c = mix(vec3(0.0), vec3(0.3, 0.035, 0.008), smoothstep(0.2, 0.36, tt));
          c = mix(c, vec3(2.4, 0.55, 0.08), smoothstep(0.36, 0.58, tt));
          c = mix(c, vec3(5.0, 2.6, 0.55), smoothstep(0.55, 0.8, tt));
          c = mix(c, vec3(9.0, 7.5, 4.0), smoothstep(0.8, 1.0, tt));
          return c;
        }
        void main() {
          float age = max(uAge, 0.0);
          float n = fbm(vP * 1.4 + vec3(0.0, -age * 0.9, age * 0.3));
          float heat = exp(-age * 0.9) * (0.45 + 0.55 * n);
          vec3 col = fireRamp(clamp(heat, 0.0, 1.0)) * 1.3;
          float facing = abs(dot(normalize(vN), vec3(0.0, 0.0, 1.0))); // 1 at the centre, 0 at the rim
          // A volume, not a solid ball: mostly transparent, brightest in
          // the middle, gone by ~3.5 s. (First version was nearly opaque
          // for 6 s and read as a giant red boulder at close range.)
          float a = (0.2 + 0.3 * n) * smoothstep(0.0, 0.4, facing);
          a *= 1.0 - smoothstep(2.0, 3.5, age); // soot: gone by ~3.5 s
          gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
        }`,
      transparent: true,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), mat);
    mesh.frustumCulled = false;
    mesh.position.set(origin[0], origin[1], origin[2]);
    return {mesh, mat};
  }, [origin, size]);
  const age = t - boom;
  fx.mesh.visible = age >= 0;
  if (age >= 0) {
    // Grows fast, then stops: ~2.2x the blast size at most. (First
    // version grew to 3.2x and, 4 m from the camera, filled the frame.)
    const r = size * (1 + 1.2 * (1 - Math.exp(-age * 2)));
    fx.mesh.scale.set(r, r * (1 + 0.3 * Math.min(age, 2)), r);
    fx.mat.uniforms.uAge.value = age;
  }
  return <primitive object={fx.mesh} />;
};
