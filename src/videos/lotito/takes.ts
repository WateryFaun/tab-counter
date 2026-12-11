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
    // v5: the 4.2 s opening hold is split by a mid key on "Bukan" so the
    // push / fov / arc rates stay high (a long hold dilutes them); arc
    // is 2 deg only — the default 5 deg drift + push creep pushed
    // Michel's cheek out of the frame over this long hold (gates CROP
    // hook0 f100-126 in v2).
    K(R.hook, ['youngman', 'pos:-2.0,1.2,1.05,0.3', 'pos:-2.1,2.05,0.75,0.3', 'pos:4.15,2.15,0.6,0.4', 'pos:-3.65,2.15,-5.25,0.4', 'pos:1.8,2.95,-4.35,0.4'], 'FS', 28, 17, 50, {push: 1.06, arc: 2, fov1: 48}),
    K(T('hook', 'Bukan', 2), ['youngman', 'pos:-2.0,1.2,1.05,0.3', 'pos:-2.1,2.05,0.75,0.3', 'pos:4.15,2.15,0.6,0.4', 'pos:-3.65,2.15,-5.25,0.4', 'pos:1.8,2.95,-4.35,0.4'], 'FS', 30, 16, 49, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.06, arc: 2, fov1: 47}),
    // v5: dolly-out sharpened to 0.6 s (18 frames, inside the 9-23 frame
    // signature) + a small settle bump so it lands instead of drifting.
    K(T('hook', 'pesawat', 2), ['youngman', 'pos:-2.0,1.2,1.05,0.3', 'pos:-2.1,2.05,0.75,0.3', 'pos:4.15,2.15,0.6,0.4', 'pos:-3.65,2.15,-5.25,0.4', 'pos:1.8,2.95,-4.35,0.4'], 'FS', 32, 18, 52, {move: 'dolly', dur: 0.6, push: 0.95, arc: 0, settle: [0.06, 0.45]})]},
  {name: 'konteks', why: 'Michel introduces himself at the bench, push in', keys: [
    // v5: push 1.08 (max effective creep) + arc 4 + fov 44->41 + crane -2.
    // This shot was already fast in v4 (edge 26.3) — keep it that way.
    K(R.konteks, 'youngman', 'MS', 25, 6, 44, {push: 1.08, arc: 4, fov1: 41, crane: -2}),
    K(T('konteks', 'Monsieur'), 'youngman', 'MCU', -15, 4, 42, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.08, arc: 4, fov1: 40})]},
  {name: 'makan', why: 'cutting metal at the bench, then close on the eating', keys: [
    // v2: straight down the path (az 0) — v1's az 30 put the shopping-cart
    // pile in the foreground, a white box over the bottom third; bench
    // moved to (1.5, 5.5), corners just outside its solid.
    // v5: the two long holds (7.6 s + 7.3 s) are split into four ~3 s
    // holds — MS -> MCU -> MCU -> MCU, each with push 1.08 + fov
    // narrowing + arc 3, so the push-in rate stays up instead of
    // diluting over a 7 s hold. The close-on-the-eating beat still lands
    // on 'memotong' (key 2 here, same MCU az 10 / el 6 / fov 42 as v4).
    K(R.makan, ['youngman', 'pos:0.3,1.0,6.05,0.3', 'pos:2.7,1.0,6.05,0.3'], 'MS', 0, 14, 46, {push: 1.08, arc: 3, fov1: 42, crane: -2}),
    K(T('makan', 'potong'), 'youngman', 'MCU', 6, 10, 44, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.08, arc: 3, fov1: 41}),
    K(T('makan', 'kecil', 2), 'youngman', 'MCU', 10, 6, 42, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.08, arc: 3, fov1: 40}),
    K(T('makan', 'Setiap'), 'youngman', 'MCU', 14, 5, 40, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.08, arc: 3, fov1: 38})]},
  {name: 'tanya', why: 'the question, close on his worried face', keys: [
    // v5: push 1.08 / arc 4 on the MCU; the CU keeps push 1.06 — at CU a
    // 1.08 creep puts the cheeks at 0.96 NDC, only 0.03 from the CROP
    // line, and the camera would sit ~0.54 m from his head (CAMFACE is
    // 0.5 m). fov 40->38 + arc 3 carry the speed instead.
    K(R.tanya, 'youngman', 'MCU', -20, 5, 42, {push: 1.08, arc: 4, fov1: 39, crane: -2}),
    K(T('tanya', 'robek'), 'youngman', 'CU', -10, 3, 40, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.06, arc: 3, fov1: 38})]},
  {name: 'reveal', why: 'the stomach display + doctor, front-on so neither face is behind the stomach, then close on the thick wall', keys: [
    // v3: CLOSER + LOWER than v2 (MS el 6 -> MCU el 2, fov 44 -> 40) so
    // the stomach fills the frame, the men read bigger, and the empty
    // foreground ground drops below 20% of the frame. Framing points
    // are the new J-shape's extremities just OUTSIDE its solid
    // (esophagus top, fundus left, pylorus right, body bottom).
    // v3r2: el 2 -> 0 (camera at subject height, ground foreshortened)
    // + sy -0.15 (framing rect shifted down, so the subjects sit lower
    // in frame and the bare ground below their feet shrinks).
    // v3r3: narrowing the group (men 10.5 / 13.5) + sy -0.22 / -0.25
    // FAILED gates (OCCL face-behind-display x245, CAPT faces into the
    // caption band) — the 9:16 width binds the fit, so sy alone just
    // trades ground for sky. REVERTED: r2 framing stands; the remaining
    // foreground emptiness is filled with dressing (FG_* in set.tsx).
    // v5: the 7.2 s 'tebal' hold — the slowest shot in v4 (edge 3.3) —
    // is split into three ~2.5 s holds that dolly in on the stomach wall
    // as the doctor explains it (az 6->3->0, fov 38->37->36). Same
    // subject list + size throughout, push 1.06 (group framing: the
    // rect edge is the CROP line, so no 1.08 here), arc 2 only.
    K(R.reveal, ['youngman', 'magee', 'pos:11.45,3.35,6.6,0.3', 'pos:10.7,2.5,6.6,0.3', 'pos:13.3,1.2,6.6,0.3', 'pos:12.1,0.95,6.6,0.3'], 'MCU', 0, 0, 40, {push: 1.06, arc: 2, fov1: 38, sy: -0.15}),
    K(T('reveal', 'tebal'), ['youngman', 'magee', 'pos:12,2.0,6.7,0.3', 'pos:12.6,1.5,6.7,0.3'], 'MCU', 6, 0, 38, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.06, arc: 2, fov1: 36, sy: -0.15}),
    K(T('reveal', 'Logam'), ['youngman', 'magee', 'pos:12,2.0,6.7,0.3', 'pos:12.6,1.5,6.7,0.3'], 'MCU', 3, 0, 37, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.06, arc: 2, fov1: 35, sy: -0.15}),
    K(T('reveal', 'hancur,'), ['youngman', 'magee', 'pos:12,2.0,6.7,0.3', 'pos:12.6,1.5,6.7,0.3'], 'MCU', 0, 0, 36, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.06, arc: 2, fov1: 34, sy: -0.15})]},
  {name: 'daftar', why: 'wide over the piles of eaten things (front corners of each pile), then back to Michel', keys: [
    // v2: chandelier frame moved to (-7.2, 8.8) — its top corners; el 21
    // keeps the sky <25% and the ground edge out of the frame (v1 f1250's
    // pale band); az 25 looks diagonally across the yard, which compresses
    // the piles' screen span so the camera comes in from ~30 m to ~22 m.
    // v5: the wide hold is split on 'delapan' and the Michel hold on
    // 'Semuanya' (MS -> MCU); arc 2 on the wides — v2's arc 5 + push
    // 1.08 cropped a pile corner out of frame (gates CROP daftar0
    // f1386), so the wide drift stays small and the speed comes from
    // push + fov + the extra moves instead.
    K(R.daftar, ['pos:-6.4,1.1,4.5,0.3', 'pos:-3.6,1.1,4.5,0.3', 'pos:-8.75,2.5,9.45,0.3', 'pos:-5.65,2.5,9.45,0.3', 'pos:-5.9,1.3,11.8,0.3', 'pos:-3.1,1.3,11.8,0.3', 'pos:3.3,1.1,11.8,0.3', 'pos:5.7,1.1,11.8,0.3'], 'FS', 25, 21, 54, {push: 1.06, arc: 2, fov1: 52}),
    K(T('daftar', 'delapan'), ['pos:-6.4,1.1,4.5,0.3', 'pos:-3.6,1.1,4.5,0.3', 'pos:-8.75,2.5,9.45,0.3', 'pos:-5.65,2.5,9.45,0.3', 'pos:-5.9,1.3,11.8,0.3', 'pos:-3.1,1.3,11.8,0.3', 'pos:3.3,1.1,11.8,0.3', 'pos:5.7,1.1,11.8,0.3'], 'FS', 22, 20, 52, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.06, arc: 2, fov1: 50}),
    K(T('daftar', 'televisi'), 'youngman', 'MS', 20, 6, 44, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.08, arc: 4, fov1: 41}),
    K(T('daftar', 'Semuanya'), 'youngman', 'MCU', 16, 5, 42, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.08, arc: 4, fov1: 39})]},
  {name: 'payoff', why: 'Michel walking away down the yard, wide then closer', keys: [
    // v5: the 8.2 s opening hold is split into three (WS -> FS -> FS) on
    // 'meninggal' and 'Pesawat', each push 1.08 + fov narrowing + arc 3.
    // The last key is the SETTLE (P027/P142): at 62.1 s, in the silent
    // tail after the last word (61.1 s), the camera dollies gently back
    // to the 'waktu' framing with push 1.0 / arc 0 — no creep, no drift
    // — and holds it for the last ~1.2 s. Michel is idle by then (his
    // walk ends at 58.2 s), so the final picture is genuinely still.
    K(R.payoff, 'youngman', 'WS', 25, 8, 46, {push: 1.08, arc: 3, fov1: 43}),
    K(T('payoff', 'meninggal'), 'youngman', 'FS', 20, 6, 44, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.08, arc: 3, fov1: 41}),
    K(T('payoff', 'Pesawat'), 'youngman', 'FS', 17, 5, 43, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.08, arc: 3, fov1: 40}),
    K(T('payoff', 'waktu'), 'youngman', 'FS', 15, 5, 42, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.08, arc: 3, fov1: 41}),
    // v6 (FINAL): the settle key reframes to TWO SUBJECTS — Michel +
    // the Cessna together. v5's settle was Michel alone (the plane sat
    // directly behind him, only a sliver at the frame edge).
    // v6r5: sx 0.15 — in r4 Michel still sat at the frame's left edge
    // (in perspective he IS the projected left extreme: near + left,
    // so dropping far points never moves him inward). Shifting the
    // framing rect right moves the whole group right in frame, Michel
    // toward one-third, the plane's right wingtip toward (but inside)
    // the right edge. Same subjects/size/angles as r4.
    K(62.1, ['youngman', 'pos:-2.0,1.2,1.05,0.3', 'pos:-2.1,2.05,0.75,0.3', 'pos:4.15,2.15,0.6,0.4'], 'FS', 15, 5, 42, {move: 'dolly', lead: 0.15, dur: 1.0, push: 1.0, arc: 0, sx: 0.15, sy: -0.1})]},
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
