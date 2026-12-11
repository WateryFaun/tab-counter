// Lotito light story: day throughout; the reveal shot is a practical-lit
// interior (the stomach display, centre [12, 6]) — see engine/render/Video.tsx.
// v2: TOD 'workshop' — the SAME day light rig, but the calmer workshop
// grade (mid saturation 1.4 -> 1.05, warm hues desaturated, stronger
// vignette). v1's wides were too bright / too colourful (colourfulness
// 127 vs reference 40-81); 'golden' was rejected — its low orange sun
// would warm the already-orange path further and clash with the blue sky.
import type {Tod} from '../../engine/look/look';
export const TOD: [number, Tod][] = [[0, 'workshop']];
export const INTERIOR = {shots: ['reveal'] as string[], centre: [12, 6] as [number, number], pool: [12, 0.8, 6] as [number, number, number],
  lamp: [12, 3.2, 6] as [number, number, number], lampPt: [12, 2.4, 6] as [number, number, number], cool: [10, 2.2, 8] as [number, number, number], warm: [12, 2.7, 6] as [number, number, number]};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
