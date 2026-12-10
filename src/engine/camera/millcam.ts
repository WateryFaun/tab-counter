// Mill camera, adapted to RCM — WITHOUT the handheld.
//
// Mill (style-short films/mill/film.ts) has three camera motions that
// look alike but are different things:
//   - drift(): a slow 0.03 m float at ~0.5 Hz, "as if handheld on a
//     gimbal". Smooth, never a shake. KEPT.
//   - handheld(): a 2-6 Hz yaw/pitch/roll wobble (0.006 rad) on EVERY
//     calm shot, jitter 0.5-2.5% of frame width. Watery: this disturbs
//     viewers. REMOVED — there is no handheld() in this skill. The
//     stub below exists only so an old reference to it fails loudly
//     instead of silently re-introducing the wobble.
//   - shake(): high-frequency noise after ONE event (boom, a throw, a
//     slam), decaying as exp(-(t-t0)*decay). KEPT, but only when a
//     WORLD_EVENT triggers it (see shakeFromWorldEvents).
//
// The rest of Mill's camera is kept whole: move() / bez() / keyPath()
// (a continuous camera through keyframes — Catmull-Rom positions and
// targets on monotone-cubic timing, so long takes travel without a cut)
// and crossZ() (fly through a wall / window / door).
import * as THREE from 'three';
import type {WorldEvent} from '../world/state';
import type {Shake} from './takes_api';

type V3 = [number, number, number];
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Mill's flight easing: gentle start, fastest in the middle, slowest at the end. */
export const easeFlight = (t: number) => easeInOutCubic(t);

/** Deterministic smooth noise in [-1, 1] (Mill's noise1 equivalent). */
export function noise1(t: number, seed = 0): number {
  const h = (n: number) => { const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };
  const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
  return (lerp(h(i), h(i + 1), u) * 2 - 1);
}

/** Straight move from p0 to p1 between seconds a and b. */
export function move(t: number, a: number, b: number, p0: V3, p1: V3, ease: (x: number) => number = easeInOutCubic): THREE.Vector3 {
  const k = ease(cl((t - a) / Math.max(1e-6, b - a)));
  return new THREE.Vector3(lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k), lerp(p0[2], p1[2], k));
}

/** Curved move through a control point c between seconds a and b. */
export function bez(t: number, a: number, b: number, p0: V3, c: V3, p1: V3, ease: (x: number) => number = easeFlight): THREE.Vector3 {
  const f = ease(cl((t - a) / Math.max(1e-6, b - a)));
  return new THREE.Vector3(
    (1 - f) * (1 - f) * p0[0] + 2 * f * (1 - f) * c[0] + f * f * p1[0],
    (1 - f) * (1 - f) * p0[1] + 2 * f * (1 - f) * c[1] + f * f * p1[1],
    (1 - f) * (1 - f) * p0[2] + 2 * f * (1 - f) * c[2] + f * f * p1[2],
  );
}

/**
 * Mill drift: a slow float, as if on a gimbal — 0.03 m at ~0.5-0.6 Hz.
 * This is NOT a shake: no high frequency, no roll wobble. Apply to the
 * camera position; RCM's camera.ts micro-drift (0.0009 rad yaw) is the
 * same idea in angle form.
 */
export function drift(p: THREE.Vector3, t: number, k = 1): THREE.Vector3 {
  return p.clone().add(new THREE.Vector3(noise1(t * 0.6, 11) * 0.03 * k, noise1(t * 0.5, 12) * 0.02 * k, noise1(t * 0.55, 13) * 0.03 * k));
}

/**
 * HANDHELD IS BANNED (Watery, 2026-12-10): the 2-6 Hz wobble disturbs
 * viewers. This function intentionally does nothing — it exists so any
 * code that tries to re-introduce handheld gets a loud, greppable
 * failure instead of a silent wobble. Do not "fix" it by adding noise.
 */
export function handheld<T>(c: T): T {
  throw new Error('handheld() is disabled in Ricks Clips Maker (Watery: it disturbs viewers). Use drift() for life and shakeAt() for event shake only.');
}

// ---------------------------------------------------------------- keyPath
export type CamKey = {t: number; pos: V3; tgt: V3; fov: number};
export type CamAt = {pos: THREE.Vector3; tgt: THREE.Vector3; fov: number};

/**
 * Mill keyPath: a continuous camera through keyframes. Catmull-Rom
 * curves through the positions and the targets, run on monotone-cubic
 * (Fritsch-Carlson) timing so the speed changes smoothly between keys
 * with no jerks at the joins. This is how Mill's long takes (oner A:
 * furious close-up -> crane into the beams -> whip to the window ->
 * follow Mole out of the door into the snow) travel from place to place
 * without a cut. A director writes the keys; the camera flies them.
 */
export function keyPath(keys: CamKey[]): (t: number) => CamAt {
  const n = keys.length;
  if (n === 0) throw new Error('keyPath: no keys');
  if (n === 1) return () => ({pos: new THREE.Vector3(...keys[0].pos), tgt: new THREE.Vector3(...keys[0].tgt), fov: keys[0].fov});
  const cp = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.pos)), false, 'centripetal');
  const ct = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.tgt)), false, 'centripetal');
  const xs = keys.map((k) => k.t), ys = keys.map((_, i) => i / (n - 1));
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  const m: number[] = [d[0]];
  for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  m.push(d[n - 2]);
  const u = (t: number) => {
    if (t <= xs[0]) return 0;
    if (t >= xs[n - 1]) return 1;
    let i = 0; while (t > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], s = (t - xs[i]) / h;
    const h00 = 2 * s * s * s - 3 * s * s + 1, h10 = s * s * s - 2 * s * s + s, h01 = -2 * s * s * s + 3 * s * s, h11 = s * s * s - s * s;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
  const fovAt = (t: number) => {
    if (t <= xs[0]) return keys[0].fov;
    if (t >= xs[n - 1]) return keys[n - 1].fov;
    let i = 0; while (t > xs[i + 1]) i++;
    return lerp(keys[i].fov, keys[i + 1].fov, easeInOutCubic((t - xs[i]) / (xs[i + 1] - xs[i])));
  };
  return (t: number) => ({pos: cp.getPoint(u(t)), tgt: ct.getPoint(u(t)), fov: fovAt(t)});
}

/**
 * crossZ: when a keyPath crosses a wall plane at z (a door or a window),
 * the moment the look switches inside/outside. Binary search, like Mill.
 */
export function crossZ(f: (t: number) => CamAt, a: number, b: number, z: number): number {
  const s0 = Math.sign(f(a).pos.z - z);
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    if (Math.sign(f(m).pos.z - z) === s0) a = m; else b = m;
  }
  return (a + b) / 2;
}

// ---------------------------------------------------------------- shake
// Shake is defined in takes_api.ts (the story's SHAKES list); see there.

/**
 * shakeAt: camera shake ONLY after a triggered event. Mill's shake():
 * high-frequency noise (26 Hz), amplitude decaying as
 * exp(-(t-t0)*decay), zero before t0. `a` is in units of the old
 * handheld amplitude (a=1 is 0.006 rad — as strong as Mill's handheld
 * ever got; a door slam is ~0.5, a blast ~1.2). Never call this on a
 * continuous basis: the shake must come from a WORLD_EVENT.
 */
export function shakeAt(rt: number, shakes: Shake[]): {yaw: number; pitch: number} {
  let yaw = 0, pitch = 0;
  for (const s of shakes) {
    if (rt < s.t) continue;
    const dec = Math.exp(-(rt - s.t) * (s.decay ?? 5));
    yaw += noise1(rt * 26, 1) * s.a * 0.006 * dec;
    pitch += noise1(rt * 22, 3) * s.a * 0.006 * 0.7 * dec;
  }
  return {yaw, pitch};
}

/**
 * A world event becomes a camera shake only if it IS a physical hit:
 * blast / explosion, door slam, a character thrown, a quake. A door
 * merely opening, lanterns lighting, or a plank appearing is a world
 * change, not a shake — it gets no entry here. The shake and the world
 * change share the same timestamp (the event's `at`), so the camera
 * kicks exactly when the world does.
 */
export function shakeFromWorldEvents(events: WorldEvent[]): Shake[] {
  const out: Shake[] = [];
  for (const ev of events) {
    if (/blast|explosion|boom/i.test(ev.name)) out.push({t: ev.at, a: 1.2, decay: 4.2});
    else if (/slam|door/i.test(ev.name)) out.push({t: ev.at, a: 0.5, decay: 5});
    else if (/throw|thrown/i.test(ev.name)) out.push({t: ev.at, a: 0.8, decay: 5});
    else if (/quake|hit/i.test(ev.name)) out.push({t: ev.at, a: 1.0, decay: 5});
  }
  return out;
}
