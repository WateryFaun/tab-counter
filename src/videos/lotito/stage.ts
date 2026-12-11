// Lotito staging: who / what is where per frame (old frame = real frame for identity timelines).
import {TOTAL, shotAt, W, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import {millFace} from '../../engine/chars/face';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {WorldEvent} from '../../engine/world/state';
export {TOTAL, shotAt};
// World state over story time (Mill pattern — see engine/world/state.ts):
// 'cut' (10.0 s, makan starts): the metal sheet on the bench shrinks and
// cut bits + dust appear. 'reveal' (30.9 s): the display lamp over the
// stomach cross-section lights up and the metal bits inside dissolve.
// 'payoff' (51.5 s): the hangar door slides open behind the yard.
// None of these is a physical hit, so none shakes the camera.
export const WORLD_EVENTS: WorldEvent[] = [
  {name: 'cut', at: 10.0, dur: 1.0},
  {name: 'reveal', at: 30.9, dur: 1.0},
  {name: 'payoff', at: 51.5, dur: 1.5},
];
// Stage keeps the engine's upstream shape (camera.ts reads st.cars,
// st.meters and st.carts) — but a fresh video leaves those lists EMPTY
// unless the story itself builds that prop fresh in its own files.
// No reused-kit cars, meters or carts are staged here.
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], K: CarP[] = [], Mt: MeterP[] = [];
  // Michel = 'youngman' (slick hair, vest, boater, scarf — PILES: 1970s
  // Frenchman). Doctor = 'magee' (grey hair, glasses, suit — the closest
  // look to a doctor; there is no white-coat look in the rig).
  switch (s.name) {
    case 'hook':
      // Beside the Cessna, presenting his plane. v2: 0.7 m closer to the
      // plane's right wing root so the hook framing is tighter.
      P.push({who: 'youngman', p: [5.0, 0, -0.6], ...seq(lf, [[0, 'idle', millFace('smug')], [40, 'present', millFace('smug')]]), gaze: [0, 1.2, -2] as V3});
      break;
    case 'konteks':
      P.push({who: 'youngman', p: [0, 0, 7.5], ...seq(lf, [[0, 'talk', millFace('neutral')], [70, 'talk', millFace('smug')]]), gaze: 'cam', talk: true});
      break;
    case 'makan':
      // At the workbench, cutting metal (hammer = cutting) and telling it.
      P.push({who: 'youngman', p: [0, 0, 7.5], ...seq(lf, [[0, 'hammer', millFace('determined')], [120, 'talk', millFace('neutral')], [300, 'hammer', millFace('determined')], [400, 'talk', millFace('smug')]]), gaze: 'cam', talk: true});
      break;
    case 'tanya':
      P.push({who: 'youngman', p: [0, 0, 7.5], ...seq(lf, [[0, 'think', millFace('worried')], [70, 'shrug', millFace('worried')]]), gaze: 'cam', talk: true});
      break;
    case 'reveal':
      // Beside the stomach display; the doctor tells the mechanism.
      // Both men stand OUTSIDE the display's x-range (10.75..13.25) so a
      // front-on camera sees each face past the stomach, not through it.
      // v3r3 tried 10.5 / 13.5 to narrow the group — FAILED gates:
      // Michel's face turns toward the stomach (+0.16 m look offset),
      // so his face ray clipped the display solid (OCCL x245) and the
      // bigger sy shift pushed both faces into the caption band (CAPT).
      // The men stay at 10.2 / 13.8; the foreground is filled with
      // dressing instead (see FG_* in set.tsx).
      // v3: the doctor stands in SIDE profile facing the stomach
      // (dir -1 = screen-left, toward it) and POINTS at the thick wall
      // from "tebal" (lf 60) to the end of the shot — in front view his
      // right-arm point would aim at the camera, not at the stomach.
      P.push({who: 'youngman', p: [10.2, 0, 6], ...seq(lf, [[0, 'present', millFace('neutral')], [140, 'point', millFace('determined')]]), gaze: [12, 1.4, 6] as V3, talk: true});
      P.push({who: 'magee', p: [13.8, 0, 6], view: 'side', dir: -1, ...seq(lf, [[0, 'talk', millFace('neutral')], [60, 'point', millFace('determined')]]), gaze: [12, 1.4, 6] as V3, talk: true});
      break;
    case 'daftar':
      P.push({who: 'youngman', p: [0, 0, 7.5], ...seq(lf, [[0, 'talk', millFace('smug')], [160, 'present', millFace('smug')]]), gaze: 'cam', talk: true});
      break;
    case 'payoff':
      // Walking slowly away from the bench, down the yard (walk in place
      // at a slow pace — the rig has no travelling walk in this kit).
      // v5: seed + phase are set explicitly (they only drive the alive
      // sway / blink / glance timing, never the look). Measured with the
      // engine's own charPts: with the default seed/phase Michel's head
      // rotates at up to 4.29 deg/s in the last 12 frames, and the
      // gauge's global-motion fit locks onto his head (he fills the
      // frame, strongest edges) — that sway alone reads as ~7.6 %/s of
      // "camera" edge speed, which is why v4's P027 was 9.11 even though
      // the camera itself was nearly still. seed 5.6 / phase 1.12 align
      // the sway's still point with the final frames: max head-rot
      // 0.35 deg/s over f1911-1922 (neighbours 0.55-1.17 — a broad
      // valley, not a sharp fluke). The sway still runs through the
      // rest of the shot — only its phase is shifted.
      P.push({who: 'youngman', p: [-2, 0, 12], ...seq(lf, [[0, 'walk', millFace('neutral')], [200, 'idle', millFace('sleepy')]]), pace: 0.6, seed: 5.6, phase: 1.12});
      break;
  }
  // Characters stay in story position. Their SHAPE follows the camera (see
  // references/animation.md): the rig picks front / side / back view from the
  // camera angle — nobody turns to face the camera.
  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: K, meters: Mt, things: {}, clock: 9 + f / 30 / 120, nStoryCars: K.length};
}
