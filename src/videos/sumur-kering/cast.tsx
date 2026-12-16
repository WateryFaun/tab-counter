// cast: karakter sistem Wink utuh (LibraryCharacter: rig 2-bone IK +
// komponen ekspresi face + orbit morph bentuk ikut sudut kamera + gaze).
// Penyimpangan nama fungsi kit dinyatakan sebelum build di production sheet.
import React from 'react';
import * as THREE from 'three';
import {LibraryCharacter, type Identity} from '../../engine/chars/library';
import {keeperAt, childAt, type V3} from './layout';
import {keeperActing, childActing, VILLAGERS, villagerAt} from './acting';

const KEEPER_ID: Identity = {outfit: 'overalls', main: '#e8dcc0', second: '#5d7a52', accent: '#b2391f', hat: 'cap', hatCol: '#6b4a2f', hair: '#2a1f1a', mustache: true, belly: 0.14};
const CHILD_ID: Identity = {outfit: 'vest', main: '#d0532f', second: '#f4ead6', accent: '#2f6f73', pants: '#3a4a6b', hair: '#1e1612', hairStyle: 'part', height: 1.08};
const VILLAGER_IDS: Identity[] = [
  {outfit: 'dress', main: '#7a9e7e', second: '#f7f0e2', accent: '#b2391f', hair: '#3a2a1a', hairStyle: 'bob'},
  {outfit: 'vest', main: '#4f6f8f', second: '#e8d8b8', accent: '#c8a040', hat: 'cap', hatCol: '#4a4238', hair: '#1e1612'},
  {outfit: 'overalls', main: '#ece0c6', second: '#8a5a32', accent: '#2f6f73', hair: '#dedbe4', hairStyle: 'bun', glasses: true},
];

const orbitOf = (p: V3, facing: number, cam: THREE.Vector3) => {
  let a = Math.atan2(cam.x - p[0], cam.z - p[2]) - facing;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a <= -Math.PI) a += Math.PI * 2;
  return a;
};
export const Cast: React.FC<{t: number; f: number; cam: THREE.Vector3}> = ({t, f, cam}) => {
  const ka = keeperActing(t), ca = childActing(t);
  return (<>
    <LibraryCharacter id="sumur-penjaga" identity={KEEPER_ID} build="normal" posture="worker"
      p={keeperAt(t)} f={f} cam={cam} act={ka.act} expr={ka.expr} orbit={orbitOf(keeperAt(t), -0.7, cam)}
      gaze={ka.gaze} lf={ka.lf} emanata={ka.emanata} sweat={ka.sweat} seed={4.4} />
    <LibraryCharacter id="sumur-anak" identity={CHILD_ID} build="short-wide" posture="upright"
      p={childAt(t)} f={f} cam={cam} act={ca.act} expr={ca.expr} orbit={orbitOf(childAt(t), 0.65, cam)}
      gaze={ca.gaze} lf={ca.lf} emanata={ca.emanata} seed={9.1} />
    {VILLAGERS.map((v, i) => (
      <LibraryCharacter key={i} id={`sumur-warga${i}`} identity={VILLAGER_IDS[i]}
        p={villagerAt(i, t) as V3} f={f} cam={cam} act={v.act} expr={v.expr}
        orbit={orbitOf(villagerAt(i, t) as V3, v.facing, cam)} seed={v.seed} />
    ))}
  </>);
};
