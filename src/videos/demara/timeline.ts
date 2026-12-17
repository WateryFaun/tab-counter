// koboi-rick timeline: 420 frame / 14 detik, 5 beat shot-plan.
// Film koboi dirender komposisi KoboiRick720 (KoboiRick.tsx);
// modul ini memenuhi kontrak @story engine untuk bundle.
export const FPS = 30;
export const OLD_TOTAL = 420;
export const WORDS: [string, number, number][] = [];
export const CAPS: [number, number][] = [];
export const SHOT_START: Record<string, number> = {b1: 0, b2: 84, b3: 168, b4: 252, b5: 336};
export const SHOT_REAL: Record<string, number> = {b1: 0, b2: 2.8, b3: 5.6, b4: 8.4, b5: 11.2};
export const WORDS_REAL = WORDS;
export const END_REAL = 14.0;
export const VOICE_END = 14.0;
export const WARP: [number, number][] = [[0, 0], [14, 14]];
export const warp = (t: number) => t;
