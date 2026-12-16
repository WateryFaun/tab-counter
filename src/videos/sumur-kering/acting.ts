// acting: gerak = kata kerja kalimat; ekspresi berubah, bukan PNG diam.
import type {ActName} from '../../engine/chars/rig';
import type {Expr} from '../../engine/chars/charparts';
import {bucketAt, type V3} from './layout';

export type Acting = {act: ActName; expr: Expr; gaze: V3; lf: number; emanata: number; sweat?: boolean};
// penjaga: menarik tali lelah -> menunduk lihat ember turun -> kaget lihat kunci
export function keeperActing(t: number): Acting {
  const b = bucketAt(t);
  if (t < 2.4) return {act: 'present', expr: t < 1.2 ? 'tired' : 'worried', gaze: b, lf: Math.floor(t * 30), emanata: 0, sweat: t > 0.8};
  if (t < 4.45) return {act: 'bend', expr: 'worried', gaze: [0, 0.6, 0], lf: Math.floor((t - 2.4) * 30), emanata: 0};
  if (t < 5.9) return {act: 'present', expr: 'surprised', gaze: b, lf: Math.floor((t - 4.45) * 30), emanata: 0.4};
  return {act: 'point', expr: 'shock', gaze: b, lf: Math.floor((t - 5.9) * 30), emanata: 0.8};
}
// anak: mengikuti ember dengan mata -> terkejut sesudah kunci terlihat
export function childActing(t: number): Acting {
  const b = bucketAt(t);
  if (t < 4.3) return {act: 'lookSide', expr: 'neutral', gaze: b, lf: Math.floor(t * 30), emanata: 0};
  if (t < 6.1) return {act: 'present', expr: 'surprised', gaze: b, lf: Math.floor((t - 4.3) * 30), emanata: 0.3};
  return {act: 'startle', expr: t < 7.8 ? 'shock' : 'grin', gaze: b, lf: Math.floor((t - 6.1) * 30), emanata: 1};
}
// warga latar bergerak (kerumunan kecil halaman; >10 dinyatakan tidak dipakai)
export const VILLAGERS: {p: V3; act: ActName; expr: Expr; facing: number; seed: number}[] = [
  {p: [-3.1, 0, -0.9], act: 'walk', expr: 'neutral', facing: Math.PI / 2, seed: 3.1},
  {p: [3.9, 0, -0.6], act: 'idle', expr: 'happy', facing: -Math.PI / 2, seed: 5.7},
  {p: [-2.9, 0, 2.6], act: 'idle', expr: 'neutral', facing: 0.4, seed: 8.2},
];
export const villagerAt = (i: number, t: number): V3 => {
  const v = VILLAGERS[i];
  if (i === 0) return [v.p[0] + Math.sin(t * 0.35) * 0.9, 0, v.p[2] + Math.cos(t * 0.35) * 0.25];
  return [v.p[0], Math.abs(Math.sin(t * 2.2 + v.seed)) * 0.015, v.p[2]];
};
