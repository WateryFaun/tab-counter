// SEMENTARA: klip uji vertikal character library untuk ricks-clips-check. Bukan bagian video.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {LibraryCharacter, PHINEAS, CAPTAIN} from './library';

const CamRig: React.FC<{f: number}> = ({f}) => {
  const {camera} = useThree();
  camera.layers.enable(3);
  const t = f / 149;
  camera.position.set(-0.35 + 0.7 * t, 0.15 + 0.1 * Math.sin(t * Math.PI), 5.4 - 0.9 * t);
  camera.lookAt(0, 0.05, 0);
  return null;
};
const SEGS = [
  {act: 'bend', view: 'side', expr: 'determined'},
  {act: 'point', view: 'front', expr: 'angry'},
  {act: 'walk', view: 'side', expr: 'neutral'},
  {act: 'laugh', view: 'front', expr: 'laugh'},
  {act: 'startle', view: 'front', expr: 'shock'},
] as const;
export const CharacterGaugeTest: React.FC = () => {
  const f = useCurrentFrame();
  const seg = SEGS[Math.min(4, Math.floor(f / 30))];
  const cam = new THREE.Vector3(-0.35 + 0.7 * (f / 149), 0.15, 5.4 - 0.9 * (f / 149));
  const walkX = seg.act === 'walk' ? -0.5 + (f % 30) / 30 : 0;
  return (
    <AbsoluteFill style={{background: '#7fa6b8'}}>
      <ThreeCanvas width={720} height={1280} camera={{position: [0, 0.15, 5.4], fov: 42}}>
        <CamRig f={f} />
        <color attach="background" args={['#7fa6b8']} />
        <mesh position={[0, 1.5, -2.2]}><planeGeometry args={[9, 3.4]} /><meshBasicMaterial color="#a8c8d4" /></mesh>
        <mesh position={[-1.8, 0.7, -1.6]}><planeGeometry args={[2.2, 2.6]} /><meshBasicMaterial color="#4a5a4a" /></mesh>
        <mesh position={[1.9, 0.55, -1.4]}><planeGeometry args={[1.8, 2.3]} /><meshBasicMaterial color="#6b4a2f" /></mesh>
        <mesh position={[0, -1.25, -0.6]}><planeGeometry args={[9, 1.6]} /><meshBasicMaterial color="#8a7a5a" /></mesh>
        <mesh position={[0, -0.62, 0.9]}><planeGeometry args={[9, 0.5]} /><meshBasicMaterial color="#5a4a38" /></mesh>
        <LibraryCharacter id="captain" identity={CAPTAIN} build="short-wide" posture="proud"
          p={[0.95, -0.55, -0.7]} f={f} cam={cam} expr="proud" view="front" gaze="cam" />
        <LibraryCharacter id="phineas" identity={PHINEAS} build="normal" posture="worker"
          p={[walkX - 0.15, -0.62, 0]} f={f} cam={cam} act={seg.act} expr={seg.expr} view={seg.view} dir={1} gaze="cam" lf={f % 30} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
