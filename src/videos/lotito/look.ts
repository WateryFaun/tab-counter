// Lotito light story: day throughout; the reveal shot is a practical-lit
// interior (the stomach display, centre [12, 6]) — see engine/render/Video.tsx.
// TOD stays 'day': the 'workshop' rig is the same day rig, and the
// interior lamp pool is what makes the reveal read cool/blue inside.
import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: ['reveal'] as string[], centre: [12, 6] as [number, number], pool: [12, 0.8, 6] as [number, number, number],
  lamp: [12, 3.2, 6] as [number, number, number], lampPt: [12, 2.4, 6] as [number, number, number], cool: [10, 2.2, 8] as [number, number, number], warm: [12, 2.7, 6] as [number, number, number]};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
