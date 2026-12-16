// lights: cahaya pagi Version Six — tengah frame lebih terang, matahari
// rendah terlihat dan HANYA matahari yang glow, bayangan panjang biru-ungu.
// Material painted gloss 0 di world; kunci kuningan emissive kecil bukan glow.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {SUN_POS} from './layout';

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,244,200,1)');
  r.addColorStop(0.18, 'rgba(255,214,140,0.85)');
  r.addColorStop(0.45, 'rgba(255,170,90,0.28)');
  r.addColorStop(1, 'rgba(255,150,80,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function skyTexture() {
  const c = document.createElement('canvas'); c.width = 16; c.height = 256;
  const g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#7fb2e0'); gr.addColorStop(0.55, '#c9dcf0');
  gr.addColorStop(0.8, '#f6d9ae'); gr.addColorStop(1, '#f2c48d');
  g.fillStyle = gr; g.fillRect(0, 0, 16, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export const Lights: React.FC = () => {
  const glow = useMemo(glowTexture, []);
  const sky = useMemo(skyTexture, []);
  const target = useMemo(() => { const o = new THREE.Object3D(); o.position.set(0.6, 0.8, 0.6); return o; }, []);
  return (<>
    <mesh material={new THREE.MeshBasicMaterial({map: sky, side: THREE.BackSide, fog: false})} position={[0, 6, -14]}>
      <sphereGeometry args={[42, 24, 16]} />
    </mesh>
    {/* matahari: satu-satunya sumber glow */}
    <sprite position={SUN_POS} scale={[7.5, 7.5, 1]}>
      <spriteMaterial map={glow} transparent depthWrite={false} fog={false} />
    </sprite>
    <mesh position={SUN_POS} material={new THREE.MeshBasicMaterial({color: '#fff3cf', fog: false})}>
      <circleGeometry args={[0.85, 24]} />
    </mesh>
    <hemisphereLight args={['#ffe8c8', '#5a4a7a', 0.95]} />
    <ambientLight color="#8a7fc0" intensity={0.42} />
    <primitive object={target} />
    <directionalLight position={SUN_POS} target={target} color="#ffd9a0" intensity={2.6}
      castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-11} shadow-camera-right={11}
      shadow-camera-top={11} shadow-camera-bottom={-11} shadow-camera-near={1} shadow-camera-far={34}
      shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={4} />
    {/* pool tengah frame lebih terang */}
    <spotLight position={[0.4, 6.5, 5.5]} target={target} angle={0.55} penumbra={1}
      intensity={55} color="#ffe2b0" distance={22} decay={1.4} />
    <directionalLight position={[5, 3, 7]} color="#bcd2f2" intensity={0.5} />
  </>);
};
