// TEMPLATE staging: who / what is where per frame (old frame = real frame for identity timelines).
import {TOTAL, shotAt, W, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import {millFace} from '../../engine/chars/face';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {WorldEvent} from '../../engine/world/state';
export {TOTAL, shotAt};
// World state over story time (Mill pattern — see engine/world/state.ts):
// the door opens when the 'wave' shot starts (2.5 s, the same moment the
// camera cuts to the wave). set.tsx reads these events and moves the
// world's pieces; the world is a function of story time, not a fixed set.
// A real video replaces these with its own turning points (lights up,
// planks nailed, before/after the blast) — keep it to 2 states + lights.
export const WORLD_EVENTS: WorldEvent[] = [
  {name: 'door', at: 2.5, dur: 0.6},
  // The template's small demo blast at the far tower (1.8 s): far from
  // the hero and the camera, so it never covers a face — a blast close
  // to the camera fills the frame with puffs and fireball (verified
  // 2026-12-11, then moved back here). The Flash + camera shake come
  // from this event via shakeFromWorldEvents() in takes.ts.
  {name: 'blast', at: 1.8, dur: 0.5},
];
// Stage keeps the engine's upstream shape (camera.ts reads st.cars,
// st.meters and st.carts) — but a fresh video leaves those lists EMPTY
// unless the story itself builds that prop fresh in its own files.
// No reused-kit cars, meters or carts are staged here.
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], K: CarP[] = [], Mt: MeterP[] = [];
  switch (s.name) {
    case 'intro': P.push({who: 'youngman', p: [-0.6, 0, 7.4], ...seq(lf, [[0, 'idle', 'happy'], [20, 'raise', millFace('determined')]]), gaze: 'cam'}); P.push({who: 'grandma', p: [0.8, 0, 7.6], act: 'idle', expr: 'smug'}); break;
    case 'wave': P.push({who: 'youngman', p: [-0.6, 0, 7.4], ...seq(lf, [[0, 'wave', 'happy'], [W('wave', 'wave') + 10, 'cheer', millFace('laugh')]]), gaze: 'cam'}); P.push({who: 'grandma', p: [0.8, 0, 7.6], act: 'idle', expr: millFace('sleepy')}); break;
  }
  // Characters stay in story position. Their SHAPE follows the camera (see
  // references/animation.md): the rig picks front / side / back view from the
  // camera angle — nobody turns to face the camera.
  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: K, meters: Mt, things: {}, clock: 9 + f / 30 / 120, nStoryCars: K.length};
}
