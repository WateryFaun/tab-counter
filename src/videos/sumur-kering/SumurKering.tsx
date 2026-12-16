// SumurKering720: bukti maker 10 detik (film 9,6 dtk mengikuti VO).
// Kamera dekat-lebar-dekat satu perjalanan, caption analisis Rick,
// suara mix-final (VO TTS Muse + satu bed musik + SFX CC0) di staticFile.
import '@fontsource/archivo-black/400.css';
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, delayRender, continueRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {TOTAL, FPS, WORDS, camAt} from './layout';
import {World} from './world';
import {Cast} from './cast';
import {Lights} from './lights';
export {TOTAL, FPS};

const Rig: React.FC<{t: number}> = ({t}) => {
  const {camera} = useThree();
  const c = camAt(t);
  const cam = camera as THREE.PerspectiveCamera;
  camera.layers.enable(3); // NOINK: layer karakter Wink
  cam.position.set(...c.pos);
  cam.lookAt(...c.look);
  if (Math.abs(cam.fov - c.fov) > 0.01) { cam.fov = c.fov; cam.updateProjectionMatrix(); }
  return null;
};

const Caption: React.FC<{t: number; width: number; height: number}> = ({t, width, height}) => {
  let word = WORDS[0][0];
  for (const [w, start] of WORDS) if (t >= start) word = w;
  const k = width / 1080;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.706, transform: 'translateY(-50%)',
      textAlign: 'center', fontFamily: '"Archivo Black", Impact, sans-serif', fontSize: 92 * k,
      lineHeight: 1.1, color: '#fff', letterSpacing: 0.5 * k,
      WebkitTextStroke: `${13 * k}px #000`, paintOrder: 'stroke fill',
      textShadow: `0 ${7 * k}px 0 rgba(0,0,0,.55)`, padding: `0 ${40 * k}px`}}>{word}</div>
  );
};

const fontsReady = typeof document !== 'undefined'
  ? document.fonts.load('400 80px "Archivo Black"').then(() => document.fonts.ready)
  : Promise.resolve();

export const SumurKering: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { fontsReady.then(() => { setReady(true); continueRender(h); }); }, [h]);
  if (!ready) return null;
  const t = f / FPS;
  const camPos = new THREE.Vector3(...camAt(t).pos);
  return (
    <AbsoluteFill style={{backgroundColor: '#c9dcf0'}}>
      <Audio src={staticFile('sumur-kering/mix.wav')} />
      <ThreeCanvas width={width} height={height} shadows gl={{antialias: true}}
        camera={{fov: 36, near: 0.05, far: 120}}>
        <fog attach="fog" args={['#e8d9bc', 18, 46]} />
        <Rig t={t} />
        <Lights />
        <World t={t} />
        <Cast t={t} f={f} cam={camPos} />
      </ThreeCanvas>
      <Caption t={t} width={width} height={height} />
    </AbsoluteFill>
  );
};
