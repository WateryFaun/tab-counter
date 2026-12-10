// State-driven world — Mill pattern, adapted to RCM.
//
// Mill's world is not a diorama: it changes with the story time.
// `lanternState(i, t)` decides per lantern whether it is shown / lit /
// swinging; the door bursts open when Mole is thrown out and slams after;
// the window planks appear one by one on the hammer hits; after the blast
// the broken-mill group replaces the intact top and the walls get soot.
// The world is a function of story time, not a fixed set.
//
// RCM version: small pure helpers. A video's set.tsx calls
// `worldStateAt(f, EVENTS)` (f = old frame, same clock as stage.ts) and
// uses the returned numbers to show / hide / move world pieces. Keep it
// to 2 states per world (before / after the story's turning point) plus
// lights — Mill's full lantern timeline is overkill for a first version.
import {clamp01, smoothstep} from './rng';

export type WorldEvent = {
  /** name of the moment, e.g. 'doorOpens', 'lanternsUp', 'blast' */
  name: string;
  /** story time in seconds (real time, like W in film timelines) */
  at: number;
  /** how long the change takes, seconds */
  dur?: number;
};

/** 0 before the event, 1 after it, eased over `dur`. */
export const eventK = (t: number, ev: WorldEvent): number =>
  smoothstep(ev.at, ev.at + (ev.dur ?? 0.5), t);

export type WorldState = {
  /** seconds of story time */
  t: number;
  /** per-event 0..1 progress, keyed by event name */
  k: Record<string, number>;
  /** door angle factor 0 (shut) .. 1 (open), from a 'door' event if present */
  door: number;
  /** lanterns lit fraction 0..1, from a 'lanterns' event if present */
  lanterns: number;
  /** 1 after the 'after' / 'blast' event — swap to the broken version */
  after: number;
};

/** Compute the world's state at story time t (seconds). */
export function worldStateAt(t: number, events: WorldEvent[] = []): WorldState {
  const k: Record<string, number> = {};
  for (const ev of events) k[ev.name] = eventK(t, ev);
  return {
    t,
    k,
    door: k.door ?? 0,
    lanterns: k.lanterns ?? 1,
    after: k.after ?? k.blast ?? 0,
  };
}

/** Flicker for a lit lantern / lamp: 0.85..1, deterministic per time.
 *  Mill's lanterns flicker per lantern; this is the cheap version. */
export const flicker = (t: number, seed = 0): number =>
  0.92 + 0.08 * Math.sin(t * 13 + seed * 7) * Math.sin(t * 7.3 + seed * 3);

/** Swing angle (radians) for a hanging lantern after its swing starts.
 *  0 before `at`, then a decaying sway — Mill's swinging lantern that
 *  starts the explosion. */
export const swingAngle = (t: number, at: number, amp = 0.35): number => {
  if (t < at) return 0;
  const dt = t - at;
  return amp * Math.sin(dt * 2.2) * Math.exp(-dt * 0.35);
};

export {clamp01};
