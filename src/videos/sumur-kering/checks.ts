// checks: kontak positif dari layout_function yang sama dengan gambar.
// Tangan penjaga ke pegangan ember; bahu/siku diturunkan dari posisi
// penjaga + arah ember (trace wajib bahu, siku, tangan, target).
import {bucketAt, keeperAt, childAt, type V3} from './layout';

export type Limb = {shoulder: V3; elbow: V3; hand: V3; target: V3};
// pegangan ember = target; tangan menempel persis (gap 0), siku menekuk keluar
export function keeperLimb(t: number): Limb {
  const k = keeperAt(t); const b = bucketAt(t);
  const target: V3 = [b[0] + 0.18, Math.max(b[1] + 0.58, 1.32), b[2] + 0.1]; // pegangan ember, atau tali di atas bibir saat ember di dalam
  const shoulder: V3 = [k[0] - 0.24, 1.18, k[2] - 0.05];
  const hand: V3 = [...target];
  const elbow: V3 = [(shoulder[0] + hand[0]) / 2 + 0.16, Math.min(shoulder[1], hand[1]) - 0.22, (shoulder[2] + hand[2]) / 2 + 0.14];
  return {shoulder, elbow, hand, target};
}
export function childLimb(t: number): Limb {
  const c = childAt(t); const b = bucketAt(t);
  const shoulder: V3 = [c[0] + 0.18, 0.82, c[2] - 0.03];
  const target: V3 = t > 6.1 ? [b[0] - 0.42, b[1] + 0.35, b[2] + 0.15] : [c[0] + 0.34, 0.55, c[2] + 0.12];
  const hand: V3 = [...target];
  const elbow: V3 = [(shoulder[0] + hand[0]) / 2 + 0.1, Math.min(shoulder[1], hand[1]) - 0.16, (shoulder[2] + hand[2]) / 2 + 0.1];
  return {shoulder, elbow, hand, target};
}
// jarak badan ke bibir sumur (r 1,08+0,3) wajib >= 0,03
export const clearance = (p: V3) => Math.hypot(p[0], p[2]) - 1.38;
