// Lotito camera: one continuous take per beat; keys name a subject + size + angle, the engine solves the framing.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Shake} from '../../engine/camera/takes_api';
import {shakeFromWorldEvents} from '../../engine/camera/millcam';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {WORLD_EVENTS} from './stage';
// No named set props: the framing checker (check_framing.ts) flags a
// `prop:` subject as occluded whenever its centre sits inside its own
// solid — which a fuselage / bench / stomach centre always does. So big
// props are framed with `pos:` points placed JUST OUTSIDE the solid
// (nose tip, wingtips, cut face, pile front corners): the solver fits
// those points, and the ray camera -> point never crosses a solid.
// PROPS stays exported (camera.ts imports it) but empty, like _template.
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'hook', why: 'the whole Cessna, then one fast dolly-out reveal on "pesawat sungguhan"', keys: [
    // v2: plane rotated 3/4 (ry -0.65) — points are its extremities just
    // OUTSIDE its solids (nose front, prop top, both wingtips, tail top),
    // camera closer (fov 50) + higher (el 17) so the sky is <25% of the
    // frame; dolly-out stays FS (v1's WS pulled to ~30 m of empty sky).
    // arc: 0 — the default 5 deg drift pushed Michel's cheek out of the
    // frame over this long hold (gates CROP hook0 f100-126).
    K(R.hook, ['youngman', 'pos:-2.0,1.2,1.05,0.3', 'pos:-2.1,2.05,0.75,0.3', 'pos:4.15,2.15,0.6,0.4', 'pos:-3.65,2.15,-5.25,0.4', 'pos:1.8,2.95,-4.35,0.4'], 'FS', 28, 17, 50, {push: 1.05, arc: 0}),
    K(T('hook', 'pesawat', 2), ['youngman', 'pos:-2.0,1.2,1.05,0.3', 'pos:-2.1,2.05,0.75,0.3', 'pos:4.15,2.15,0.6,0.4', 'pos:-3.65,2.15,-5.25,0.4', 'pos:1.8,2.95,-4.35,0.4'], 'FS', 32, 18, 52, {move: 'dolly', dur: 0.8, push: 0.95, arc: 0})]},
  {name: 'konteks', why: 'Michel introduces himself at the bench, push in', keys: [
    K(R.konteks, 'youngman', 'MS', 25, 6, 44, {push: 1.07}),
    K(T('konteks', 'Monsieur'), 'youngman', 'MCU', -15, 4, 42, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.05})]},
  {name: 'makan', why: 'cutting metal at the bench, then close on the eating', keys: [
    // v2: straight down the path (az 0) — v1's az 30 put the shopping-cart
    // pile in the foreground, a white box over the bottom third; bench
    // moved to (1.5, 5.5), corners just outside its solid.
    K(R.makan, ['youngman', 'pos:0.3,1.0,6.05,0.3', 'pos:2.7,1.0,6.05,0.3'], 'MS', 0, 14, 46, {push: 1.06}),
    K(T('makan', 'memotong'), 'youngman', 'MCU', 10, 6, 42, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.05})]},
  {name: 'tanya', why: 'the question, close on his worried face', keys: [
    K(R.tanya, 'youngman', 'MCU', -20, 5, 42, {push: 1.06}),
    K(T('tanya', 'robek'), 'youngman', 'CU', -10, 3, 40, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.04})]},
  {name: 'reveal', why: 'the stomach display + doctor, front-on so neither face is behind the stomach, then close on the thick wall', keys: [
    // v3: CLOSER + LOWER than v2 (MS el 6 -> MCU el 2, fov 44 -> 40) so
    // the stomach fills the frame, the men read bigger, and the empty
    // foreground ground drops below 20% of the frame. Framing points
    // are the new J-shape's extremities just OUTSIDE its solid
    // (esophagus top, fundus left, pylorus right, body bottom).
    // arc: 0 — the default drift cropped faces on the long holds (v2).
    // v3r2: el 2 -> 0 (camera at subject height, ground foreshortened)
    // + sy -0.15 (framing rect shifted down, so the subjects sit lower
    // in frame and the bare ground below their feet shrinks).
    // v3r3: narrowing the group (men 10.5 / 13.5) + sy -0.22 / -0.25
    // FAILED gates (OCCL face-behind-display x245, CAPT faces into the
    // caption band) — the 9:16 width binds the fit, so sy alone just
    // trades ground for sky. REVERTED: r2 framing stands; the remaining
    // foreground emptiness is filled with dressing (FG_* in set.tsx).
    K(R.reveal, ['youngman', 'magee', 'pos:11.45,3.35,6.6,0.3', 'pos:10.7,2.5,6.6,0.3', 'pos:13.3,1.2,6.6,0.3', 'pos:12.1,0.95,6.6,0.3'], 'MCU', 0, 0, 40, {push: 1.05, arc: 0, sy: -0.15}),
    K(T('reveal', 'tebal'), ['youngman', 'magee', 'pos:12,2.0,6.7,0.3', 'pos:12.6,1.5,6.7,0.3'], 'MCU', 6, 0, 38, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.04, arc: 0, sy: -0.15})]},
  {name: 'daftar', why: 'wide over the piles of eaten things (front corners of each pile), then back to Michel', keys: [
    // v2: chandelier frame moved to (-7.2, 8.8) — its top corners; el 21
    // keeps the sky <25% and the ground edge out of the frame (v1 f1250's
    // pale band); az 25 looks diagonally across the yard, which compresses
    // the piles' screen span so the camera comes in from ~30 m to ~22 m.
    // arc: 0 + push 1.05 — the long hold's drift + creep pushed the frame's
    // left corner out of the frame (gates CROP daftar0 f1386).
    K(R.daftar, ['pos:-6.4,1.1,4.5,0.3', 'pos:-3.6,1.1,4.5,0.3', 'pos:-8.75,2.5,9.45,0.3', 'pos:-5.65,2.5,9.45,0.3', 'pos:-5.9,1.3,11.8,0.3', 'pos:-3.1,1.3,11.8,0.3', 'pos:3.3,1.1,11.8,0.3', 'pos:5.7,1.1,11.8,0.3'], 'FS', 25, 21, 54, {push: 1.05, arc: 0}),
    K(T('daftar', 'televisi'), 'youngman', 'MS', 20, 6, 44, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.05})]},
  {name: 'payoff', why: 'Michel walking away down the yard, wide then closer', keys: [
    K(R.payoff, 'youngman', 'WS', 25, 8, 46, {push: 1.04}),
    K(T('payoff', 'waktu'), 'youngman', 'FS', 15, 5, 44, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.03})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
// Camera shake comes ONLY from world events (Mill shake, adapted — see
// engine/camera/millcam.ts). shakeFromWorldEvents() only kicks for a
// physical hit (blast / slam / throw / quake); Lotito's events are
// 'cut' / 'reveal' / 'payoff' — a world change, not a hit — so this
// returns [] and the camera never shakes in this story, as STYLE.md says.
export const SHAKES: Shake[] = shakeFromWorldEvents(WORLD_EVENTS);
