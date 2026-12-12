// Sheet pembuktian character library (Blok 2 Alex): 6 varian utuh + pose/ekspresi/sudut kamera.
// Composition 'CharacterSheet' di Root.tsx; render still saja, bukan bagian video mana pun.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {LibraryCharacter, PHINEAS, DOCTOR, CAPTAIN, MINER, GRANDMA_LIB, SAILOR} from './library';

const Rig: React.FC = () => { const {camera} = useThree(); camera.layers.enable(3); return null; };   // NOINK layer (rig.tsx)
const CAM = new THREE.Vector3(0, -0.75, 13.0);
const F = 40;
const VARIANTS = [
  {id: 'phineas', identity: PHINEAS, build: 'normal' as const, posture: 'worker' as const, expr: 'determined' as const, label: 'Phineas Gage — mandor rel 1848'},
  {id: 'doctor', identity: DOCTOR, build: 'tall-thin' as const, posture: 'stiff' as const, expr: 'worried' as const, label: 'Dokter — tinggi-kurus, kaku'},
  {id: 'captain', identity: CAPTAIN, build: 'short-wide' as const, posture: 'proud' as const, expr: 'proud' as const, label: 'Kapten — pendek-lebar, bangga'},
  {id: 'miner', identity: MINER, build: 'short-wide' as const, posture: 'hunched' as const, expr: 'tired' as const, label: 'Penambang — membungkuk'},
  {id: 'grandma', identity: GRANDMA_LIB, build: 'normal' as const, posture: 'upright' as const, expr: 'happy' as const, label: 'Nenek — sanggul, renda'},
  {id: 'sailor', identity: SAILOR, build: 'tall-thin' as const, posture: 'upright' as const, expr: 'smirk' as const, label: 'Pelaut — syal, boater'},
];
const POSES = [
  {id: 'phineas', identity: PHINEAS, act: 'bend' as const, view: 'side' as const, expr: 'determined' as const, label: 'Menekuk pinggang 55° (samping)'},
  {id: 'captain', identity: CAPTAIN, act: 'point' as const, view: 'front' as const, expr: 'angry' as const, label: 'Menunjuk — badan ikut miring'},
  {id: 'sailor', identity: SAILOR, act: 'walk' as const, view: 'side' as const, expr: 'neutral' as const, label: 'Jalan (samping)'},
  {id: 'miner', identity: MINER, act: 'laugh' as const, view: 'front' as const, expr: 'laugh' as const, label: 'Tertawa — terlempar ke belakang'},
  {id: 'doctor', identity: DOCTOR, act: 'idle' as const, view: 'back' as const, expr: 'neutral' as const, label: 'Belakang (kamera di belakang)'},
  {id: 'grandma', identity: GRANDMA_LIB, act: 'talk' as const, view: 'front' as const, expr: 'surprised' as const, label: 'Bicara — ekspresi kaget'},
];

const FACES = [
  {id: 'face-neutral', identity: PHINEAS, expr: 'neutral' as const, label: 'Neutral — mata setengah tertutup'},
  {id: 'face-worried', identity: DOCTOR, expr: 'worried' as const, label: 'Worried — khawatir'},
  {id: 'face-rage', identity: CAPTAIN, expr: 'rage' as const, label: 'Rage — ungu dari dagu ke atas'},
  {id: 'face-laugh', identity: MINER, expr: 'laugh' as const, label: 'Laugh — tooth-grid'},
  {id: 'face-shock', identity: SAILOR, expr: 'shock' as const, act: 'startle' as const, label: 'Shock/startle — bundle'},
  {id: 'face-blink', identity: GRANDMA_LIB, expr: 'neutral' as const, seed: 0.7, label: 'Blink — kedip'},
];

const BACKS = [
  {id: 'phineas', identity: PHINEAS, label: 'Belakang Phineas — cap + strap overall'},
  {id: 'doctor', identity: DOCTOR, build: 'tall-thin' as const, label: 'Belakang dokter — fedora + rambut abu'},
  {id: 'grandma', identity: GRANDMA_LIB, label: 'Belakang nenek — sanggul + pita'},
  {id: 'captain', identity: CAPTAIN, build: 'short-wide' as const, label: 'Belakang kapten — flat cap'},
  {id: 'sailor', identity: SAILOR, build: 'tall-thin' as const, label: 'Belakang pelaut — boater + syal'},
  {id: 'miner', identity: MINER, build: 'short-wide' as const, label: 'Belakang penambang — cap + sabuk'},
];
const xs = [-1.65, -0.99, -0.33, 0.33, 0.99, 1.65];
const pxs = [-1.98, -0.98, -0.34, 0.34, 1.02, 1.68];   // bend pose leans right: extra room so it does not overlap point
export const CharacterSheet: React.FC = () => (
  <AbsoluteFill style={{background: '#2e3a42', fontFamily: 'sans-serif'}}>
    <ThreeCanvas width={1280} height={2280} camera={{position: [0, -0.75, 13.0], fov: 36}}>
      <Rig />
      <color attach="background" args={['#2e3a42']} />
      <mesh position={[0, 1.32, -0.4]}><planeGeometry args={[7, 0.06]} /><meshBasicMaterial color="#1f282e" /></mesh>
      <mesh position={[0, -0.62, -0.4]}><planeGeometry args={[7, 0.06]} /><meshBasicMaterial color="#1f282e" /></mesh>
      {VARIANTS.map((v, i) => (
        <LibraryCharacter key={v.id} id={v.id} identity={v.identity} build={v.build} posture={v.posture}
          p={[xs[i], 1.35, 0]} f={F} cam={CAM} expr={v.expr} view="front" gaze="cam" />
      ))}
      {POSES.map((v, i) => (
        <LibraryCharacter key={v.label} id={v.id} identity={v.identity}
          p={[pxs[i], -0.59, 0]} f={F} cam={CAM} act={v.act} expr={v.expr} view={v.view} dir={1} />
      ))}
      <mesh position={[0, -2.48, -0.4]}><planeGeometry args={[7, 0.06]} /><meshBasicMaterial color="#1f282e" /></mesh>
      <mesh position={[0, -4.34, -0.4]}><planeGeometry args={[7, 0.06]} /><meshBasicMaterial color="#1f282e" /></mesh>
      {BACKS.map((v, i) => (
        <LibraryCharacter key={v.label} id={v.id} identity={v.identity} build={'build' in v ? v.build : 'normal'}
          p={[xs[i], -4.31, 0]} f={F} cam={CAM} act="idle" expr="neutral" view="back" dir={1} />
      ))}
      {FACES.map((v, i) => (
        <LibraryCharacter key={v.id} id={v.id} identity={{...v.identity, scale: 1.18}}
          p={[xs[i], -2.45, 0]} f={F} cam={CAM} act={'act' in v ? v.act : 'idle'} expr={v.expr} view="front" gaze="cam"
          seed={'seed' in v ? v.seed : undefined} lf={8} />
      ))}
    </ThreeCanvas>
    <div style={{position: 'absolute', top: 18, width: '100%', textAlign: 'center', color: '#f4ead6', fontSize: 34, fontWeight: 700}}>
      Character library — Blok 2 Alex (8 sub-aturan)
    </div>
    {VARIANTS.map((v, i) => (
      <div key={v.id} style={{position: 'absolute', top: 625, left: `${(i + 0.5) * 100 / 6}%`, transform: 'translateX(-50%)', width: 205, textAlign: 'center', color: '#e8dcc4', fontSize: 19}}>{v.label}</div>
    ))}
    {POSES.map((v, i) => (
      <div key={v.label} style={{position: 'absolute', top: 1125, left: `${(i + 0.5) * 100 / 6}%`, transform: 'translateX(-50%)', width: 205, textAlign: 'center', color: '#e8dcc4', fontSize: 19}}>{v.label}</div>
    ))}
    {BACKS.map((v, i) => (
      <div key={v.label} style={{position: 'absolute', top: 2100, left: `${(i + 0.5) * 100 / 6}%`, transform: 'translateX(-50%)', width: 205, textAlign: 'center', color: '#e8dcc4', fontSize: 19}}>{v.label}</div>
    ))}
    {FACES.map((v, i) => (
      <div key={v.id} style={{position: 'absolute', top: 1620, left: `${(i + 0.5) * 100 / 6}%`, transform: 'translateX(-50%)', width: 205, textAlign: 'center', color: '#e8dcc4', fontSize: 19}}>{v.label}</div>
    ))}
  </AbsoluteFill>
);
