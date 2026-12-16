// layout: satu sumber posisi untuk gambar DAN trace (fungsi yang sama).
// Bukti maker sumur kering 2026-12-16. VO TTS Muse dibuat dulu (9,25 dtk,
// 19 kata tempo alami Indonesia); timing kata di bawah dari segmentasi
// hening file VO = jam film. Durasi film 9,6 dtk, kata terakhir selesai
// 9,09 dtk (0,51 dtk sebelum akhir, tanpa ekor musik).
export const FPS = 30;
export const TOTAL = 288; // 9,6 dtk
export type V3 = [number, number, number];
// [kata, mulai, selesai] detik
export const WORDS: [string, number, number][] = [
  ['Semua', 0.0, 0.394], ['mengira', 0.394, 0.947], ['sumur', 0.947, 1.341],
  ['ini', 1.341, 1.578], ['kering.', 1.578, 2.13], ['Tapi', 2.571, 2.943],
  ['embernya', 3.334, 3.892], ['kembali', 3.892, 4.381], ['basah,', 4.381, 4.8],
  ['membawa', 5.312, 5.808], ['kunci', 5.808, 6.162], ['kuningan', 6.162, 6.729],
  ['yang', 6.729, 7.012], ['tidak', 7.188, 7.604], ['pernah', 7.604, 8.104],
  ['jatuh', 8.237, 8.503], ['ke', 8.503, 8.609], ['dalamnya.', 8.609, 9.087],
];
// caption Rick: kebanyakan 1 kata, 2 kata pendek digabung ("ke dalamnya." tetap 1+1 agar terbaca)
export const CAPS: [number, number][] = WORDS.map((_, i) => [i, i] as [number, number]);

const cl = (x: number) => Math.min(1, Math.max(0, x));
export const smoother = (t: number) => { t = cl(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export function track(keys: [number, number][], t: number): number {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1] = keys[i];
      return lerp(v0, v1, smoother((t - t0) / Math.max(0.001, t1 - t0)));
    }
  }
  return keys[keys.length - 1][1];
}
const trackV = (keys: [number, V3][], t: number): V3 =>
  [0, 1, 2].map((i) => track(keys.map(([tt, v]) => [tt, v[i]] as [number, number]), t)) as V3;

// ---- denah (meter, jangkar tinggi penjaga 1,52) ----
export const WELL: V3 = [0, 0, 0];
export const KEEPER: V3 = [1.38, 0, 1.32];
export const CHILD: V3 = [-1.42, 0, 1.38];
export const SIGN: V3 = [3.05, 0, -1.85];
export const SUN_POS: V3 = [-5.6, 3.3, -10];

// ember: kering di bibir -> turun lubang -> naik basah -> payoff dekat
// y = dasar ember. Beat kata: kering 1,578 / embernya 3,334 / basah 4,381 / kunci 5,808
export function bucketAt(t: number): V3 {
  const sway = Math.sin(t * 2.1) * 0.03;
  const p = trackV([
    [0, [0.42, 1.06, 0.55]],       // kering di bibir sumur, foreground besar
    [2.3, [0.1, 1.12, 0.2]],
    [3.1, [0, 0.35, 0]],           // turun masuk lubang (sebelum "embernya" 3,334 sudah bergerak)
    [3.9, [0, -0.55, 0]],          // di dalam gelap
    [4.55, [0.15, 1.1, 0.35]],     // naik basah, besar sebelum "basah" 4,381 terlewati saat naik
    [5.6, [0.55, 1.18, 0.75]],     // payoff: kunci terlihat sebelum "kunci" 5,808
    [9.6, [0.62, 1.22, 0.82]],
  ], t);
  return [p[0] + sway * (t > 2.3 && t < 4.6 ? 1 : 0.3), p[1] + Math.sin(t * 3.7) * 0.008, p[2]];
}
export const bucketWet = (t: number) => cl((t - 4.0) / 0.5); // basah sesudah naik
export const keyVisible = (t: number) => cl((t - 4.9) / 0.4);

// kamera satu perjalanan kontinu dekat-lebar-dekat, subjek besar sebelum kata
const CAM_POS: [number, V3][] = [
  [0, [2.05, 2.0, 6.7]],      // dekat: mulut sumur+ember kering+penjaga besar
  [2.3, [1.1, 2.05, 6.3]],
  [3.5, [-2.15, 3.05, 8.9]],     // lebar: sumur hero, rumah/pohon/bukit/matahari
  [4.5, [2.0, 1.95, 6.2]],     // dekat lagi ke ember basah sebelum "basah"
  [5.7, [1.65, 1.85, 5.3]],    // kunci besar sebelum kata
  [6.9, [1.2, 1.8, 5.5]],
  [7.7, [-0.9, 1.6, 5.4]],    // geser ke wajah anak sesudah bukti
  [9.6, [-1.5, 1.85, 6.2]],    // menjauh pelan, framing sumur mengulang hook
];
const CAM_LOOK: [number, V3][] = [
  [0, [0.45, 1.05, 0.45]], [2.3, [0.15, 1.05, 0.15]], [3.5, [0.25, 1.25, -0.4]],
  [4.5, [0.3, 1.15, 0.4]], [5.7, [0.55, 1.3, 0.75]], [6.9, [0.4, 1.25, 0.8]], [7.7, [-1.05, 1.0, 1.2]],
  [9.6, [-0.4, 1.1, 0.6]],
];
export const camAt = (t: number) => ({
  pos: trackV(CAM_POS, t),
  look: trackV(CAM_LOOK, t),
  fov: track([[0, 36], [2.3, 38], [3.5, 47], [4.5, 37], [5.7, 34], [7.7, 36], [9.6, 40]], t),
});
// penjaga sedikit bergeser mengikuti ember, anak melangkah kecil saat payoff
export const keeperAt = (t: number): V3 => [KEEPER[0] - track([[0, 0], [4.5, 0.12], [9.6, 0.18]], t), 0, KEEPER[2]];
export const childAt = (t: number): V3 => [CHILD[0] + track([[0, 0], [6.2, 0], [7.2, 0.35], [9.6, 0.4]], t), 0, CHILD[2] - track([[6.2, 0], [7.2, 0.15]], t)];
