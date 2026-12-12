// CHARACTER LIBRARY (setup sekali, dipakai semua episode) — mengikuti Blok 2 Characters Alex
// (video 32 menit, 08:52-14:53; ~/workspace/custom-skills/alex-shorts/references/block2-characters.md).
//
// Satu figur dasar ber-rig (rig.tsx 2-bone IK + face.ts) yang memenuhi 8 sub-aturan Alex di still:
//  1 kepala bukan lingkaran (SHAPES: pipi menggembung, dagu rata, meleset <=~4%)
//  2 outline mengikuti cahaya (ink ribbon charparts: sisi bayangan+bawah dagu ~2x sisi terang)
//  3 badan menekuk (act 'bend' pinggang 55deg, 'point' seluruh badan miring, kepala roll 10-30deg, 'laugh')
//  4 crescent lilac ~1/5 wajah digambar ke dalam figur (headTex), wajah tetap putih di cahaya apa pun
//  5 tiga tone berlawanan arah topi vs baju (toneBands charparts)
//  6 detail pakaian (kancing/kantong terjahit/gesper/epaulet di bodyTex per outfit)
//  7 glint tepi terang (glintEdge charparts, dibakar ke figur seperti crescent)
//  8 satu gaya wajah (mata setengah tertutup, alis tebal tetap) + tiap karakter build/postur/gerak khas
// Aturan Watery: bentuk menyesuaikan sudut kamera (view front/side/back dari rig, 'auto' dari gerak),
// anti-kaku: foot lock (ground solve rig), follow-through (topi/napas lag), batas sendi (IK 2-bone).
//
// Episode berikutnya TIDAK menggambar karakter baru: cukup definisikan identitas + panggil komponennya.
//   <LibraryCharacter id="phineas" identity={PHINEAS} build="normal" posture="worker"
//     p={[0,0,0]} f={frame} cam={camPos} act="bend" expr="worried" view="side" dir={1} />
// id harus unik per identitas (tekstur di-cache per id); ganti warna/pakaian = id baru.
import React from 'react';
import * as THREE from 'three';
import {LOOKS, SHAPES, Look, Shape, View, Expr} from './charparts';
import {Character, ActName} from './rig';

export type Build = 'tall-thin' | 'short-wide' | 'normal';
export type Posture = 'upright' | 'hunched' | 'proud' | 'stiff' | 'worker';
export type Identity = Partial<Look> & Pick<Look, 'outfit' | 'main' | 'second' | 'accent'>;

// v2 proportions (ricks-clips-check fix): figure 4.1-4.4 head heights like the originals
// (was ~2.7-3): smaller head, longer+narrower bean torso, longer legs, shorter thinner arms.
const BUILDS: Record<Build, Partial<Look>> = {
  'tall-thin': {scale: 1.09, wide: 0.66, headK: 0.68, belly: 0, torsoK: 1.3, legK: 1.45, armK: 0.86, limbK: 0.76},
  'short-wide': {scale: 0.92, wide: 1.02, headK: 0.74, belly: 0.3, torsoK: 1.28, legK: 1.42, armK: 0.9, limbK: 0.82},
  normal: {scale: 1, wide: 0.8, headK: 0.72, belly: 0.08, torsoK: 1.3, legK: 1.45, armK: 0.88, limbK: 0.78},
};
// postur khas per karakter (Alex 2.8): act diam bawaan + seed fase alive yang beda
const POSTURES: Record<Posture, {act: ActName; seed: number}> = {
  upright: {act: 'idle', seed: 1.7},
  hunched: {act: 'slump', seed: 4.2},
  proud: {act: 'proud', seed: 7.9},
  stiff: {act: 'cross', seed: 11.3},
  worker: {act: 'tired', seed: 15.6},
};
// bentuk kepala bawaan library: pipi kanan menggembung (jaw+), dagu agak rata (sq>2), shear asimetris
const HEAD: Shape = {w: 1.02, h: 0.98, jaw: 0.1, sq: 2.3, sk: 0.03, lean: 0.012, tilt: 0.1};

const registered = new Set<string>();
export function registerIdentity(id: string, identity: Identity, build: Build = 'normal', head: Partial<Shape> = {}) {
  const key = `${id}:${build}`;
  if (registered.has(key)) return key;
  const look: Look = {
    skin: '#f2d6bd', hair: '#2a1f1a', hairStyle: 'part', shoe: '#3a2620', height: 1.52,
    ...BUILDS[build], ...identity,
  };
  (LOOKS as Record<string, Look>)[key] = look;
  (SHAPES as Record<string, Shape>)[key] = {...HEAD, ...head};
  registered.add(key);
  return key;
}

export const LibraryCharacter: React.FC<{
  id: string; identity: Identity; build?: Build; posture?: Posture; head?: Partial<Shape>;
  p: [number, number, number]; f: number; cam: THREE.Vector3;
  act?: ActName; expr?: Expr; view?: View | 'auto'; dir?: 1 | -1; orbit?: number;
  gaze?: [number, number, number] | 'cam'; talk?: boolean; seed?: number; sweat?: boolean; emanata?: number; lf?: number;
}> = ({id, identity, build = 'normal', posture = 'upright', head, p, f, cam, act, expr, view, dir, orbit, gaze, talk, seed, sweat, emanata, lf}) => {
  const who = registerIdentity(id, identity, build, head) as never;
  const post = POSTURES[posture];
  return <Character c={{who, p, act: act ?? post.act, expr, view, dir, orbit, gaze, talk, seed: seed ?? post.seed, sweat, emanata, lf: lf ?? 999}} f={f} cam={cam} />;
};

// ---- identitas siap pakai (tambah di sini per episode, figur dasarnya sama) ----
export const PHINEAS: Identity = {   // mandor rel 1848: kemeja krem, overall denim, topi kerja, kumis
  outfit: 'overalls', main: '#ece0c6', second: '#4f6f8f', accent: '#c8a040',
  hat: 'cap', hatCol: '#6b4a2f', hair: '#3a2a1a', mustache: true, wide: 0.86, belly: 0.1,
};
export const DOCTOR: Identity = {
  outfit: 'suit', main: '#33302e', second: '#f4ead6', accent: '#7a2f1c', pants: '#26221f',
  hat: 'fedora', hatCol: '#26221c', hatBand: '#7a2f1c', hair: '#8a8580', glasses: true,
};
export const CAPTAIN: Identity = {   // mantel biru dua baris kancing kuningan (detail Blok 2.6)
  outfit: 'suit', main: '#2e4470', second: '#f4ead6', accent: '#c8a040', pants: '#22304e',
  hat: 'cap', hatCol: '#22304e', hair: '#4a2a1a', mustache: true,
};
export const MINER: Identity = {
  outfit: 'vest', main: '#8a5a32', second: '#e8d8b8', accent: '#b2391f', pants: '#4a4238',
  hat: 'cap', hatCol: '#4a4238', hair: '#1e1612',
};
export const GRANDMA_LIB: Identity = {
  outfit: 'dress', main: '#8f6aa8', second: '#f7f0e2', accent: '#f2b234', lace: true,
  hair: '#dedbe4', hairStyle: 'bun', glasses: true, blush: true,
};
export const SAILOR: Identity = {
  outfit: 'vest', main: '#3f6f8f', second: '#f4ead6', accent: '#d0532f', pants: '#2c3449',
  hat: 'boater', hatCol: '#e8c878', hatBand: '#d0532f', scarf: '#c0472f', scarfDots: '#f3e6c8',
};
