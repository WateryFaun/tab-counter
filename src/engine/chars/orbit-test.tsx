// OrbitTest720: karakter diam di tengah, kamera mengorbit 360deg pelan.
// Membuktikan figur 2D morph mengikuti sudut kamera (depan->samping->belakang->samping->depan).
// Composition mandiri: TIDAK memakai @story/VIDEO default (bukan Lotito/template).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {LibraryCharacter, PHINEAS} from './library';

export const ORBIT_FRAMES = 300;
const smoother = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (t * 6 - 15) + 10); };
export const orbitAngle = (f: number) => Math.PI * 2 * smoother(f / (ORBIT_FRAMES - 1));
const R = 4.3;
const camAt = (f: number) => { const a = orbitAngle(f); return new THREE.Vector3(Math.sin(a) * R, 0.25, Math.cos(a) * R); };

const CamRig: React.FC<{f: number}> = ({f}) => {
  const {camera} = useThree();
  camera.layers.enable(3);
  camera.position.copy(camAt(f));
  camera.lookAt(0, -0.05, 0);
  return null;
};

// penanda arah di sekeliling: tiap arah beda bentuk+warna supaya orbit terbaca
const Markers: React.FC = () => (<>
  {/* utara (+Z, belakang kamera saat mulai): tiang merah */}
  <mesh position={[0, 0.4, 5.9]}><cylinderGeometry args={[0.09, 0.09, 3.4, 10]} /><meshBasicMaterial color="#c0392b" /></mesh>
  <mesh position={[0, 2.25, 5.9]}><sphereGeometry args={[0.3, 14, 10]} /><meshBasicMaterial color="#e74c3c" /></mesh>
  {/* timur (+X): pohon */}
  <mesh position={[5.9, -0.3, 0]}><cylinderGeometry args={[0.16, 0.24, 1.6, 8]} /><meshBasicMaterial color="#6b4a2f" /></mesh>
  <mesh position={[5.9, 1.1, 0]}><coneGeometry args={[1.0, 2.6, 10]} /><meshBasicMaterial color="#2e7d4f" /></mesh>
  {/* selatan (-Z): rumah kecil biru */}
  <mesh position={[0, -0.25, -6.1]}><boxGeometry args={[2.0, 1.6, 1.6]} /><meshBasicMaterial color="#3f6f9f" /></mesh>
  <mesh position={[0, 0.95, -6.1]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[1.55, 1.0, 4]} /><meshBasicMaterial color="#7a3b2e" /></mesh>
  {/* barat (-X): batu abu */}
  <mesh position={[-5.9, -0.45, 0]} rotation={[0.4, 0.7, 0.2]}><dodecahedronGeometry args={[0.85, 0]} /><meshBasicMaterial color="#8a8f96" /></mesh>
  {/* diagonal: semak + peti */}
  <mesh position={[4.3, -0.55, -4.3]}><sphereGeometry args={[0.6, 12, 9]} /><meshBasicMaterial color="#4a9a5f" /></mesh>
  <mesh position={[-4.3, -0.6, 4.3]}><boxGeometry args={[0.9, 0.8, 0.9]} /><meshBasicMaterial color="#a8742c" /></mesh>
</>);

export const OrbitTest720: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  return (
    <AbsoluteFill style={{background: '#8fc3dd'}}>
      <ThreeCanvas width={720} height={1280} camera={{position: [0, 0.25, R], fov: 42}}>
        <CamRig f={f} />
        <color attach="background" args={['#8fc3dd']} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.0, 0]}><circleGeometry args={[10, 40]} /><meshBasicMaterial color="#7fae5a" /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.995, 0]}><ringGeometry args={[1.55, 1.68, 48]} /><meshBasicMaterial color="#e8dcc4" /></mesh>
        <Markers />
        <LibraryCharacter id="phineas" identity={{...PHINEAS, scale: 1.12}} build="normal" posture="upright"
          p={[0, -1.0, 0]} f={f} cam={cam} act="idle" expr="neutral" orbit={orbitAngle(f)} gaze="cam" lf={999} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// Contact sheet 8 sudut (still): karakter sama, orbit 0..315deg, kamera depan tetap.
const AnglesRig: React.FC = () => { const {camera} = useThree(); camera.layers.enable(3); camera.position.set(0, 0, 6.2); camera.lookAt(0, 0, 0); return null; };
const ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const CAM = new THREE.Vector3(0, 0, 9);
export const OrbitAngles: React.FC = () => (
  <AbsoluteFill style={{background: '#8fc3dd', fontFamily: 'sans-serif'}}>
    <ThreeCanvas width={1600} height={620} camera={{position: [0, 0, 6.2], fov: 36}}>
      <AnglesRig />
      <color attach="background" args={['#8fc3dd']} />
      <mesh position={[0, -1.02, -0.4]}><planeGeometry args={[11, 0.5]} /><meshBasicMaterial color="#7fae5a" /></mesh>
      {ANGLES.map((deg, i) => (
        <LibraryCharacter key={deg} id="phineas" identity={{...PHINEAS, scale: 1.12}} build="normal" posture="upright"
          p={[-2.45 + i * 0.7, -0.95, 0]} f={40} cam={CAM} act="idle" expr="neutral"
          orbit={(deg * Math.PI) / 180} gaze="cam" lf={999} />
      ))}
    </ThreeCanvas>
    {ANGLES.map((deg, i) => (
      <div key={deg} style={{position: 'absolute', bottom: 14, left: `${((-2.45 + i * 0.7) / 5.19 + 1) * 50}%`, transform: 'translateX(-50%)', color: '#17303d', fontSize: 26, fontWeight: 700}}>{deg}°</div>
    ))}
    <div style={{position: 'absolute', top: 12, width: '100%', textAlign: 'center', color: '#17303d', fontSize: 26, fontWeight: 700}}>
      Orbit morph — 0° depan · 90° samping · 180° belakang · 270° samping lain
    </div>
  </AbsoluteFill>
);
