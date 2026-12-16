// world: sumur batu hero parametric (batu per batu melengkung, bukan tumpukan
// kotak), material painted, 5 lapisan: rumput foreground / halaman+jalan /
// sumur+rumah / pohon / bukit+langit kecil. Papan tulisan besar di world.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {paintToon} from '../../engine/world/paint';
import {drawSign} from '../../engine/look/draw';
import {bucketAt, bucketWet, keyVisible, keeperAt, childAt, SIGN, type V3} from './layout';

const rng = (s: number) => { let x = s; return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; };
let MATS: Record<string, THREE.Material> | null = null;
function mats() {
  if (MATS) return MATS;
  const toon = (c: string) => new THREE.MeshToonMaterial({color: c});
  MATS = {
    stone: toon('#a89a83'),
    stoneDark: toon('#7a6e5e'),
    wood: paintToon('wood', {base: '#8a5a32', seed: 3}),
    woodDark: paintToon('wood', {base: '#5d3d22', seed: 5}),
    plaster: paintToon('plaster', {base: '#e8d8b8', seed: 9}),
    ground: paintToon('ground', {base: '#67954a', seed: 13}),
    road: paintToon('ground', {base: '#b08d5a', seed: 17}),
    roof: toon('#a8502f'),
    leaf: toon('#4e7d3a'), leaf2: toon('#679a48'), leaf3: toon('#3d6630'),
    hill: toon('#6b8f6e'), hill2: toon('#87a87e'),
    dark: new THREE.MeshBasicMaterial({color: '#14101f'}),
    iron: toon('#3c3f4a'), brass: new THREE.MeshToonMaterial({color: '#d8a83a', emissive: '#6b4a08', emissiveIntensity: 0.35}),
    water: new THREE.MeshToonMaterial({color: '#7fc4d8', transparent: true, opacity: 0.9}),
    rope: toon('#b89a68'), white: toon('#f7f0e2'),
    contact: new THREE.MeshBasicMaterial({color: '#2a2440', transparent: true, opacity: 0.42, depthWrite: false}),
  };
  return MATS;
}
const shadowed = {castShadow: true, receiveShadow: true} as const;

// cincin batu: tiap batu balok membulat (sphere gepeng) ukuran/putaran bervariasi
const StoneRing: React.FC<{r: number; y: number; n: number; s: number; seed: number}> = ({r, y, n, s, seed}) => {
  const m = mats(); const R = rng(seed);
  const stones = useMemo(() => Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return {p: [Math.cos(a) * r, y + (R() - 0.5) * 0.03, Math.sin(a) * r] as V3,
      sc: [s * (0.9 + R() * 0.45), s * 0.46, s * 0.55] as V3, ry: -a + (R() - 0.5) * 0.15, dark: R() > 0.72};
  }), [r, y, n, s, seed]);
  return <>{stones.map((st, i) => (
    <mesh key={i} {...shadowed} material={st.dark ? m.stoneDark : m.stone} position={st.p} rotation={[0, st.ry, 0]} scale={st.sc}>
      <sphereGeometry args={[0.5, 10, 8]} />
    </mesh>))}</>;
};

const Well: React.FC = () => {
  const m = mats();
  return (<group>
    <mesh {...shadowed} material={m.stoneDark} position={[0, 0.48, 0]}><cylinderGeometry args={[0.98, 1.05, 0.98, 24]} /></mesh>
    {[0.14, 0.38, 0.62, 0.84].map((y, i) => <StoneRing key={i} r={1.02} y={y} n={15} s={0.5} seed={31 + i * 7} />)}
    <StoneRing r={1.08} y={0.96} n={13} s={0.6} seed={53} />{/* bibir tebal */}
    <mesh material={m.dark} position={[0, 0.55, 0]}><cylinderGeometry args={[0.8, 0.8, 1.15, 24, 1, true]} /></mesh>
    <mesh material={m.dark} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}><circleGeometry args={[0.8, 24]} /></mesh>
    {/* tiang + palang + roda tali */}
    {[-1.28, 1.28].map((x) => (
      <mesh key={x} {...shadowed} material={m.woodDark} position={[x, 1.3, 0]} rotation={[0, 0, x > 0 ? -0.05 : 0.05]}>
        <cylinderGeometry args={[0.09, 0.12, 2.6, 8]} /></mesh>))}
    <mesh {...shadowed} material={m.wood} position={[0, 2.52, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.07, 0.07, 2.9, 8]} /></mesh>
    <group position={[0, 2.52, 0]} rotation={[0, 0, 0]}>
      <mesh {...shadowed} material={m.woodDark} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.3, 0.055, 8, 20]} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} material={m.wood} rotation={[0, 0, (i * Math.PI) / 3]}>
        <boxGeometry args={[0.56, 0.05, 0.05]} /></mesh>)}
    </group>
    {/* atap kecil sumur: genteng dua sisi berusuk */}
    {[-1, 1].map((s) => (
      <group key={s} position={[0, 3.05, s * 0.42]} rotation={[s * 0.62, 0, 0]}>
        <mesh {...shadowed} material={m.roof}><boxGeometry args={[3.1, 0.07, 1.05]} /></mesh>
        {[-1.2, -0.6, 0, 0.6, 1.2].map((x) => <mesh key={x} material={m.woodDark} position={[x, 0.05, 0]}>
          <boxGeometry args={[0.06, 0.04, 1.05]} /></mesh>)}
        {[-0.35, 0, 0.35].map((z) => <mesh key={'r' + z} material={m.woodDark} position={[0, 0.045, z]}>
          <boxGeometry args={[3.1, 0.035, 0.05]} /></mesh>)}
      </group>))}
  </group>);
};

const Bucket: React.FC<{t: number}> = ({t}) => {
  const m = mats(); const p = bucketAt(t); const wet = bucketWet(t); const kv = keyVisible(t);
  const tilt = kv * 0.27; // payoff: ember miring ke kamera, kunci terlihat
  const top: V3 = [0, 2.52, 0];
  const handle: V3 = [p[0], p[1] + 0.62, p[2]];
  const mid: V3 = [(top[0] + handle[0]) / 2, (top[1] + handle[1]) / 2, (top[2] + handle[2]) / 2];
  const dir = new THREE.Vector3(handle[0] - top[0], handle[1] - top[1], handle[2] - top[2]);
  const len = dir.length();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const staves = useMemo(() => Array.from({length: 10}, (_, i) => (i / 10) * Math.PI * 2), []);
  return (<group>
    <mesh material={m.rope} position={mid} quaternion={quat}><cylinderGeometry args={[0.022, 0.022, len, 6]} /></mesh>
    <group position={p} rotation={[tilt, Math.sin(t * 1.7) * 0.06, Math.sin(t * 2.3) * 0.05]}>
      <mesh material={m.woodDark} position={[0, 0.26, 0]}><cylinderGeometry args={[0.285, 0.24, 0.5, 16]} /></mesh>
      {staves.map((a, i) => (
        <mesh key={i} {...shadowed} material={wet > 0.5 && i % 2 ? m.woodDark : m.wood}
          position={[Math.cos(a) * 0.3, 0.25, Math.sin(a) * 0.3]} rotation={[Math.sin(a) * 0.16, -a, -Math.cos(a) * 0.16]}>
          <boxGeometry args={[0.23, 0.52, 0.06]} /></mesh>))}
      {[0.1, 0.42].map((y) => <mesh key={y} material={m.iron} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[y < 0.2 ? 0.29 : 0.335, 0.028, 6, 24]} /></mesh>)}
      <mesh material={m.woodDark} position={[0, 0.03, 0]}><cylinderGeometry args={[0.27, 0.27, 0.05, 16]} /></mesh>
      {wet > 0.05 && <mesh material={m.water} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.4, 0]}>
        <circleGeometry args={[0.3, 20]} /></mesh>}
      {/* pegangan besi: target tangan penjaga */}
      <mesh material={m.iron} position={[0, 0.52, 0]} rotation={[0, 0.5, 0]}>
        <torusGeometry args={[0.3, 0.025, 6, 20, Math.PI]} /></mesh>
      {/* kunci kuningan besar di dalam ember */}
      <group position={[0.02, 0.3 + kv * 0.34, 0.1]} rotation={[-0.55 + kv * 0.25, 0.25, 0.65]} scale={0.9 + kv * 0.45}>
        <mesh material={m.brass}><torusGeometry args={[0.11, 0.035, 8, 18]} /></mesh>
        <mesh material={m.brass} position={[0, -0.2, 0]}><cylinderGeometry args={[0.032, 0.032, 0.26, 8]} /></mesh>
        <mesh material={m.brass} position={[0.06, -0.3, 0]}><boxGeometry args={[0.12, 0.05, 0.04]} /></mesh>
        <mesh material={m.brass} position={[0.05, -0.2, 0]}><boxGeometry args={[0.1, 0.045, 0.04]} /></mesh>
      </group>
      {/* tetes air sesudah basah */}
      {wet > 0.4 && [0, 1, 2].map((i) => {
        const ph = (t * 1.6 + i * 0.37) % 1;
        return <mesh key={i} material={m.water} position={[Math.cos(i * 2.2) * 0.3, -ph * 0.55, Math.sin(i * 2.2) * 0.3]} scale={[0.035, 0.07, 0.035]}>
          <sphereGeometry args={[0.5, 8, 8]} /></mesh>;
      })}
    </group>
  </group>);
};

const House: React.FC = () => {
  const m = mats();
  return (<group position={[-3.85, 0, -3.1]} rotation={[0, 0.5, 0]}>
    <mesh {...shadowed} material={m.plaster} position={[0, 1.25, 0]}><boxGeometry args={[3.2, 2.5, 2.6]} /></mesh>
    {[-1.45, 1.45].map((x) => <mesh key={x} material={m.woodDark} position={[x, 1.25, 1.32]}><boxGeometry args={[0.16, 2.5, 0.08]} /></mesh>)}
    <mesh material={m.woodDark} position={[0, 2.45, 1.32]}><boxGeometry args={[3.2, 0.16, 0.08]} /></mesh>
    {[-1, 1].map((s) => <group key={s} position={[0, 3.15, s * 0.85]} rotation={[s * 0.72, 0, 0]}>
      <mesh {...shadowed} material={m.roof}><boxGeometry args={[3.9, 0.09, 2.1]} /></mesh>
      {[-1.5, -0.75, 0, 0.75, 1.5].map((x) => <mesh key={x} material={m.woodDark} position={[x, 0.06, 0]}>
        <boxGeometry args={[0.07, 0.05, 2.1]} /></mesh>)}
    </group>)}
    <mesh material={m.woodDark} position={[-0.7, 0.85, 1.33]}><boxGeometry args={[0.85, 1.7, 0.07]} /></mesh>
    <mesh material={new THREE.MeshBasicMaterial({color: '#ffd98a'})} position={[0.85, 1.55, 1.33]}>
      <planeGeometry args={[0.8, 0.8]} /></mesh>
    <mesh material={m.woodDark} position={[0.85, 1.55, 1.35]}><boxGeometry args={[0.07, 0.8, 0.04]} /></mesh>
    <mesh material={m.woodDark} position={[0.85, 1.55, 1.35]}><boxGeometry args={[0.8, 0.07, 0.04]} /></mesh>
  </group>);
};

const Tree: React.FC<{p: V3; s: number; seed: number}> = ({p, s, seed}) => {
  const m = mats(); const R = rng(seed);
  const blobs = useMemo(() => Array.from({length: 9}, () => ({
    p: [(R() - 0.5) * 1.7, 2.5 + R() * 1.1, (R() - 0.5) * 1.4] as V3,
    sc: [0.75 + R() * 0.65, 0.6 + R() * 0.5, 0.75 + R() * 0.6] as V3, k: Math.floor(R() * 3),
  })), [seed]);
  return (<group position={p} scale={s}>
    <mesh {...shadowed} material={m.woodDark} position={[0, 1.25, 0]} rotation={[0.04, 0, 0.07]}>
      <cylinderGeometry args={[0.17, 0.3, 2.5, 8]} /></mesh>
    {[-0.5, 0.45].map((x, i) => <mesh key={i} material={m.woodDark} position={[x * 0.7, 2.3, 0]} rotation={[0, 0, x > 0 ? -0.8 : 0.8]}>
      <cylinderGeometry args={[0.07, 0.11, 1.3, 7]} /></mesh>)}
    {blobs.map((b, i) => <mesh key={i} {...shadowed} material={[m.leaf, m.leaf2, m.leaf3][b.k]} position={b.p} scale={b.sc}>
      <sphereGeometry args={[0.62, 10, 8]} /></mesh>)}
  </group>);
};

const Sign: React.FC = () => {
  const m = mats();
  const tex = useMemo(() => drawSign(['SUMUR KERING'], {w: 1024, h: 256, bg: '#6b4a2f', fg: '#f7f0e2'}), []);
  return (<group position={SIGN} rotation={[0, -0.35, 0]}>
    {[-0.45, 0.45].map((x) => <mesh key={x} {...shadowed} material={m.woodDark} position={[x, 0.75, 0]}>
      <cylinderGeometry args={[0.055, 0.07, 1.5, 7]} /></mesh>)}
    <mesh {...shadowed} position={[0, 1.65, 0.03]}>
      <planeGeometry args={[1.95, 0.49]} />
      <meshToonMaterial map={tex} />
    </mesh>
    <mesh material={m.woodDark} position={[0, 1.65, -0.02]}><boxGeometry args={[2.0, 0.55, 0.05]} /></mesh>
  </group>);
};

export const World: React.FC<{t: number}> = ({t}) => {
  const m = mats(); const R = rng(97);
  const grass = useMemo(() => Array.from({length: 70}, () => {
    const a = R() * Math.PI * 2, r = 2.2 + R() * 6;
    return {p: [Math.cos(a) * r, 0.14, Math.sin(a) * r * 0.8 + 1.2] as V3, s: 0.5 + R() * 0.9, ry: R() * 3};
  }), []);
  const fgGrass = useMemo(() => Array.from({length: 26}, (_, i) => ({
    p: [-3.4 + i * 0.28 + (R() - 0.5) * 0.15, 0.32, 4.6 + (R() - 0.5) * 0.5] as V3, s: 1.1 + R() * 1.1,
  })), []);
  const kp = keeperAt(t), cp = childAt(t), bp = bucketAt(t);
  return (<group>
    {/* tanah + jalan tanah melengkung ke rumah */}
    <mesh receiveShadow material={m.ground} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -2]}>
      <planeGeometry args={[46, 34]} /></mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <mesh key={i} receiveShadow material={m.road} rotation={[-Math.PI / 2, 0, 0.5 + i * 0.16]}
        position={[1.6 - i * 1.05, 0.005 + i * 0.001, 3.4 - i * 1.15]} scale={[1.5, 2.1, 1]}>
        <circleGeometry args={[0.85, 18]} /></mesh>))}
    <mesh receiveShadow material={m.road} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0.4]} scale={[1.35, 1.1, 1]}>
      <circleGeometry args={[2.1, 26]} /></mesh>
    {/* bukit jauh berlapis */}
    <mesh material={m.hill2} position={[-7, 0, -17]} scale={[11, 4.2, 4]}><sphereGeometry args={[1, 18, 12]} /></mesh>
    <mesh material={m.hill} position={[6.5, 0, -15]} scale={[9, 3.4, 4]}><sphereGeometry args={[1, 18, 12]} /></mesh>
    <mesh material={m.hill2} position={[0, 0, -21]} scale={[14, 5.2, 4]}><sphereGeometry args={[1, 18, 12]} /></mesh>
    <House />
    <Tree p={[4.5, 0, -2.7]} s={1.25} seed={41} />
    <Tree p={[-6.8, 0, -6.5]} s={1.0} seed={43} />
    <Tree p={[7.2, 0, -6]} s={1.1} seed={47} />
    <Well />
    <Bucket t={t} />
    <Sign />
    {/* pagar + kendi + batu scatter */}
    {[-3.2, -2.4, 3.1, 3.9].map((x) => <mesh key={x} {...shadowed} material={m.wood} position={[x, 0.45, -2.2]}>
      <boxGeometry args={[0.09, 0.9, 0.09]} /></mesh>)}
    <mesh material={m.wood} position={[-2.8, 0.62, -2.2]}><boxGeometry args={[1.7, 0.07, 0.06]} /></mesh>
    <mesh material={m.wood} position={[3.5, 0.62, -2.2]}><boxGeometry args={[1.7, 0.07, 0.06]} /></mesh>
    {[[1.9, 1.9], [-2.1, 0.4]].map(([x, z], i) => (
      <mesh key={i} {...shadowed} material={m.roof} position={[x, 0.24, z]} scale={[0.3, 0.42, 0.3]}>
        <sphereGeometry args={[0.62, 12, 10]} /></mesh>))}
    {grass.map((g, i) => <mesh key={i} material={i % 3 ? m.leaf2 : m.leaf} position={g.p} rotation={[0, g.ry, 0.12]} scale={[0.09, 0.34 * g.s, 0.09]}>
      <coneGeometry args={[0.5, 1, 5]} /></mesh>)}
    {/* rumput foreground besar terpotong tepi (parallax) */}
    {fgGrass.map((g, i) => <mesh key={'fg' + i} material={m.leaf3} position={g.p} rotation={[0.15, 0, (i % 5 - 2) * 0.09]} scale={[0.13, 0.75 * g.s, 0.13]}>
      <coneGeometry args={[0.5, 1, 5]} /></mesh>)}

    {/* ronde6: awan, pinus bukit, semak bunga, batu jalan, bercak tanah */}
    {[[-6,7.5,-16,2.6],[3,8.6,-18,3.4],[8,6.8,-15,2.2]].map(([x,y,z,sc],i)=>(
      <group key={'cl'+i} position={[x,y,z]}>
        {[0,1,2].map(j=><mesh key={j} material={m.white} position={[(j-1)*sc*0.55,j%2*0.22,0]} scale={[sc,sc*0.34,sc*0.5]}><sphereGeometry args={[0.62,12,10]} /></mesh>)}
      </group>))}
    {[[-8,-13.5],[-5.5,-14.5],[5,-13],[7.5,-14],[0.5,-15.5]].map(([x,z],i)=>(
      <group key={'pine'+i} position={[x,1.1,z]}>
        <mesh material={m.leaf3} position={[0,0.9,0]} scale={[0.55,1.5,0.55]}><coneGeometry args={[0.62,1.6,8]} /></mesh>
        <mesh material={m.woodDark} position={[0,-0.1,0]}><cylinderGeometry args={[0.07,0.09,0.5,6]} /></mesh>
      </group>))}
    {[[-2.6,2.9],[2.8,2.4],[-3.4,-0.8],[3.6,0.6],[-1.9,-2.5]].map(([x,z],i)=>(
      <group key={'bush'+i} position={[x,0.28,z]}>
        <mesh {...shadowed} material={i%2?m.leaf:m.leaf2} scale={[0.62,0.45,0.55]}><sphereGeometry args={[0.62,10,8]} /></mesh>
        {[0,1,2,3].map(j=><mesh key={j} material={j%2?m.roof:m.white} position={[Math.cos(j*1.7)*0.3,0.22+((j*37)%10)/40,Math.sin(j*1.7)*0.28]} scale={0.07}><sphereGeometry args={[0.62,8,8]} /></mesh>)}
      </group>))}
    {[0,1,2,3,4].map(i=>(
      <mesh key={'step'+i} receiveShadow material={m.stone} rotation={[-Math.PI/2,0,i*0.4]} position={[1.9-i*0.85,0.02,3.9-i*0.95]} scale={[0.55,0.42,1]}><circleGeometry args={[0.62,10]} /></mesh>))}
    {[[-3,1.8,1.6],[3.2,-1.2,1.3],[0.5,-3.4,2.0]].map(([x,z,sc],i)=>(
      <mesh key={'patch'+i} receiveShadow material={m.leaf3} rotation={[-Math.PI/2,0,0]} position={[x,0.004,z]} scale={[sc,sc*0.6,1]}><circleGeometry args={[0.62,16]} /></mesh>))}
    {/* bayangan kontak biru-ungu */}
    {[[0, 0, 2.7], [kp[0], kp[2], 1.0], [cp[0], cp[2], 0.8], [bp[0], bp[2], 0.85]].map(([x, z, s], i) => (
      <mesh key={'cs' + i} material={m.contact} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.015 + i * 0.001, z]} scale={[s, s * 0.62, 1]}>
        <circleGeometry args={[0.62, 20]} /></mesh>))}
  </group>);
};
