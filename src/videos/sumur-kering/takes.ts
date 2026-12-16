// TEMPLATE camera: one continuous take per beat; keys name a subject + size + angle, the engine solves the framing.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Shake} from '../../engine/camera/takes_api';
import {keyPath, shakeFromWorldEvents} from '../../engine/camera/millcam';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {WORLD_EVENTS} from './stage';
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'intro', why: 'two people on the downtown sidewalk, push in on him', keys: [
    K(R.intro, ['youngman', 'grandma'], 'FS', 20, 8, 44, {push: 1.05}),
    K(T('intro', 'test'), 'youngman', 'MS', 15, 4, 40, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.05})]},
  {name: 'wave', why: 'cut: close on the wave', keys: [K(R.wave, 'arms:youngman', 'MCU', -20, 2, 40, {push: 1.06})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
// Camera shake comes ONLY from world events (Mill shake, adapted — see
// engine/camera/millcam.ts). The template's door event at 2.5 s is a
// slam, so it kicks the camera once, decaying after; a door merely
// opening, lanterns lighting, or planks appearing would get no shake.
// SHAKES and the world change share the same timestamp (2.5 s).
export const SHAKES: Shake[] = shakeFromWorldEvents(WORLD_EVENTS);
// Mill keyPath, for a director-planned long take (oner): a continuous
// camera through keyframes — Catmull-Rom positions/targets on
// monotone-cubic timing, no jerks at the joins. This example flies from
// the yard into the cottage door (through the wall opening — see
// crossZ in millcam.ts); a real video replaces the keys with its own
// shot list. It is a planning tool: the take above is what runs.
export const ONER_EXAMPLE = keyPath([
  {t: 0.0, pos: [2.2, 1.6, 12.0], tgt: [0, 1.2, 7.5], fov: 50},
  {t: 1.0, pos: [1.2, 1.5, 9.0], tgt: [-0.6, 1.2, 7.4], fov: 44},
  {t: 2.0, pos: [0.4, 1.4, 5.0], tgt: [0, 1.1, 2.0], fov: 48},
  {t: 2.5, pos: [0.1, 1.3, 2.6], tgt: [0, 1.0, 2.0], fov: 52},
]);
