// FERDINAND DEMARA DOKTER PALSU — scene + preview motion, storyboard pemilik 14 shot.
// Gaya terkunci chibi Rick + painted-3D, dunia kapal perang LUAS menjulang.
// Fondasi karakter/motion dari koboi-rick; scene berdiri sendiri. Shot-plan: CATATAN-SHOTPLAN.md
import React, { useEffect, useRef } from "react";
import { cancelRender, Composition, continueRender, delayRender, registerRoot, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { buildCharacter, type Style3 } from "./kit/character/build";
import { local, type Face, type Pose3 } from "./kit/character/skeleton";
import { faceChange, blinkAt } from "./kit/character/motion";
import { paintedWood } from "./kit/painted_wood";
import { inkOutline, INK as SET_INK } from "./kit/ink";

const INK = "#000000";
const OUTLINE = 0.092;
const SUN: [number, number, number] = [-0.55, 0.85, 0.65];
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const skin = { skin: "#fffaf2", skinShade: [1, 1, 1] as [number, number, number] };
// pakaian ikonik flat per peran; variasi muka di FACEVAR + mark kit
const STYLES: Record<string, Style3> = {
  demara: { stripeA: "#ffffff", stripeB: "#ffffff", bandana: "#ffffff", dots: "#fff", ...skin, seed: 11, hat: null, width: 0.99,
    clothes: [{ t: "plain", color: "#ffffff" }, { t: "panel", s0: 0.02, s1: 0.95, a: 0.42, color: "#0e7c86" }, { t: "band", s0: 0.95, s1: 1.06, color: "#20242e" }] },
  kapten: { stripeA: "#14264d", stripeB: "#14264d", bandana: "#14264d", dots: "#fff", ...skin, seed: 21, hat: null, width: 1.06,
    clothes: [{ t: "plain", color: "#14264d" }, { t: "band", s0: 0.05, s1: 0.3, color: "#0b1830" }, { t: "buttons", ang: 0, s0: 0.4, s1: 0.9, n: 3, r: 0.04, color: "#ffcf00" }] },
  perawat: { stripeA: "#ffffff", stripeB: "#ffffff", bandana: "#ffffff", dots: "#fff", ...skin, seed: 31, hat: null, width: 0.94,
    clothes: [{ t: "plain", color: "#ffffff" }, { t: "panel", s0: 0.0, s1: 0.55, a: 0.8, color: "#ff8fb8" }, { t: "band", s0: 0.9, s1: 1.02, color: "#f52a1c" }] },
  pasien: { stripeA: "#bfe3f7", stripeB: "#bfe3f7", bandana: "#bfe3f7", dots: "#fff", ...skin, seed: 41, hat: null, width: 0.97,
    clothes: [{ t: "plain", color: "#bfe3f7" }, { t: "band", s0: 0.3, s1: 0.48, color: "#5b8fc9" }, { t: "band", s0: 0.68, s1: 0.86, color: "#5b8fc9" }] },
  pelaut: { stripeA: "#1d4fd7", stripeB: "#1d4fd7", bandana: "#1d4fd7", dots: "#fff", ...skin, seed: 51, hat: null, width: 1.0,
    clothes: [{ t: "plain", color: "#1d4fd7" }, { t: "panel", s0: 0.05, s1: 0.9, a: 0.55, color: "#ffffff" }, { t: "band", s0: 0.94, s1: 1.05, color: "#f52a1c" }] },
  pelaut2: { stripeA: "#f4efe4", stripeB: "#f4efe4", bandana: "#f4efe4", dots: "#fff", ...skin, seed: 61, hat: null, width: 1.03,
    clothes: [{ t: "plain", color: "#f4efe4" }, { t: "band", s0: 0.9, s1: 1.03, color: "#14264d" }] },
  ibu: { stripeA: "#7b3fa0", stripeB: "#7b3fa0", bandana: "#7b3fa0", dots: "#fff", ...skin, seed: 71, hat: null, width: 0.95,
    clothes: [{ t: "plain", color: "#7b3fa0" }, { t: "panel", s0: 0.0, s1: 0.5, a: 0.75, color: "#f3e2b8" }, { t: "band", s0: 0.92, s1: 1.03, color: "#4a2566" }] },
  cyr: { stripeA: "#6e4a2f", stripeB: "#6e4a2f", bandana: "#6e4a2f", dots: "#fff", ...skin, seed: 81, hat: null, width: 0.96,
    clothes: [{ t: "plain", color: "#6e4a2f" }, { t: "panel", s0: 0.02, s1: 0.95, a: 0.4, color: "#fffaf0" }, { t: "band", s0: 0.95, s1: 1.06, color: "#3a2a1a" }] },
  polisi: { stripeA: "#1c2f5e", stripeB: "#1c2f5e", bandana: "#1c2f5e", dots: "#fff", ...skin, seed: 91, hat: null, width: 1.05,
    clothes: [{ t: "plain", color: "#1c2f5e" }, { t: "band", s0: 0.05, s1: 0.3, color: "#101c38" }, { t: "buttons", ang: 0, s0: 0.4, s1: 0.85, n: 3, r: 0.04, color: "#c0c8d8" }] },
  biarawan: { stripeA: "#5d4630", stripeB: "#5d4630", bandana: "#5d4630", dots: "#fff", ...skin, seed: 101, hat: null, width: 1.0,
    clothes: [{ t: "plain", color: "#5d4630" }, { t: "band", s0: 0.55, s1: 0.66, color: "#d9b47e" }] },
  guru: { stripeA: "#0e7c86", stripeB: "#0e7c86", bandana: "#0e7c86", dots: "#fff", ...skin, seed: 111, hat: null, width: 0.97,
    clothes: [{ t: "plain", color: "#0e7c86" }, { t: "band", s0: 0.92, s1: 1.03, color: "#20242e" }] },
  sipir: { stripeA: "#2e4a3a", stripeB: "#2e4a3a", bandana: "#2e4a3a", dots: "#fff", ...skin, seed: 121, hat: null, width: 1.04,
    clothes: [{ t: "plain", color: "#2e4a3a" }, { t: "band", s0: 0.05, s1: 0.3, color: "#1a2e22" }, { t: "buttons", ang: 0, s0: 0.4, s1: 0.85, n: 3, r: 0.04, color: "#ffcf00" }] },
  warga: { stripeA: "#e54826", stripeB: "#e54826", bandana: "#e54826", dots: "#fff", ...skin, seed: 131, hat: null, width: 1.0,
    clothes: [{ t: "plain", color: "#e54826" }, { t: "band", s0: 0.92, s1: 1.03, color: "#7a4a21" }] },
  warga2: { stripeA: "#14b84a", stripeB: "#14b84a", bandana: "#14b84a", dots: "#fff", ...skin, seed: 141, hat: null, width: 0.95,
    clothes: [{ t: "plain", color: "#14b84a" }, { t: "panel", s0: 0.0, s1: 0.6, a: 0.7, color: "#1663ff" }] },
};

const flat = (color: string, side: THREE.Side = THREE.FrontSide) =>
  new THREE.MeshBasicMaterial({ color, side, toneMapped: false });
const blackBack = () => flat(INK, THREE.BackSide);

function blackenTex(tex: THREE.Texture): THREE.Texture {
  const img = tex.image as HTMLCanvasElement;
  const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
  const x = c.getContext("2d")!; x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 12) continue;
    const r = p[i], g = p[i + 1], b = p[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (lum < 95 && Math.max(r, g, b) - Math.min(r, g, b) < 45) { p[i] = 0; p[i + 1] = 0; p[i + 2] = 0; }
  }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = tex.wrapS; t.wrapT = tex.wrapT; t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Cacat sisa v2 #1: stroke tungkai kit 0,062 D lebih tipis dari outline
 *  kepala/badan ~0,075-0,09 D. Tabung tungkai diperlebar radial 1,38x
 *  (diameter ~0,086 D), bola ujung & tangan ikut, supaya ketebalan garis
 *  lengan/tangan/kaki sama dengan outline kepala/badan. */
function thickenLimbs(c: THREE.Group) {
  const F = 1.58;
  c.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const geo = o.geometry as THREE.BufferGeometry & { parameters?: { radius?: number; tubularSegments?: number; radialSegments?: number } };
    const prm = geo.parameters;
    if (geo.type === "TubeGeometry" && prm?.radius && prm.radius > 0.026 && prm.radius < 0.04) {
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const ring = (prm.radialSegments ?? 8) + 1;
      const v = new THREE.Vector3(), ctr = new THREE.Vector3();
      for (let s = 0; s + ring <= pos.count; s += ring) {
        ctr.set(0, 0, 0);
        for (let i = 0; i < ring; i++) ctr.add(v.fromBufferAttribute(pos, s + i));
        ctr.multiplyScalar(1 / ring);
        for (let i = 0; i < ring; i++) {
          v.fromBufferAttribute(pos, s + i).sub(ctr).multiplyScalar(F).add(ctr);
          pos.setXYZ(s + i, v.x, v.y, v.z);
        }
      }
      pos.needsUpdate = true; geo.computeVertexNormals();
    } else if (geo.type === "SphereGeometry" && Math.abs(o.scale.x - 0.031) < 0.004) {
      o.scale.multiplyScalar(F); // bola ujung stroke
    } else if (geo.type === "SphereGeometry" && Math.abs(o.scale.x - 0.08) < 0.004) {
      o.scale.multiplyScalar(1.14); // bola tangan
    }
  });
}

function flattenCharacter(c: THREE.Group) {
  thickenLimbs(c);
  const meshes: THREE.Mesh[] = [];
  c.traverse((o) => { if (o instanceof THREE.Mesh) meshes.push(o); });
  for (const m of meshes) {
    const mat = m.material as THREE.Material & {
      isShaderMaterial?: boolean; isMeshBasicMaterial?: boolean;
      uniforms?: Record<string, { value: unknown }>; map?: THREE.Texture | null;
      color?: THREE.Color; transparent?: boolean;
    };
    if (mat.isShaderMaterial && mat.uniforms?.uColor) {
      const useMap = (mat.uniforms.uUseMap.value as number) > 0.5;
      const map = useMap ? blackenTex(mat.uniforms.uMap.value as THREE.Texture) : undefined;
      const col = mat.uniforms.uColor.value as THREE.Vector3;
      m.material = new THREE.MeshBasicMaterial({
        map, toneMapped: false, side: mat.side,
        color: map ? 0xffffff : new THREE.Color().setRGB(col.x, col.y, col.z, THREE.SRGBColorSpace),
      });
    } else if (mat.isMeshBasicMaterial && mat.transparent && mat.map && m.renderOrder < 5) {
      m.geometry = new THREE.CircleGeometry(0.55, 36).rotateX(-Math.PI / 2);
      m.material = new THREE.MeshBasicMaterial({ color: "#201108", transparent: true, opacity: 0.30, depthWrite: false, toneMapped: false });
    } else if (mat.isMeshBasicMaterial && mat.transparent && mat.map) {
      m.material = new THREE.MeshBasicMaterial({ map: blackenTex(mat.map), transparent: true, depthWrite: false, toneMapped: false });
    } else if (mat.isMeshBasicMaterial && mat.color) {
      const { r, g, b } = mat.color;
      if (0.299 * r + 0.587 * g + 0.114 * b < 0.09) m.material = flat(INK, mat.side);
    }
  }
  const shells = meshes.filter((m) =>
    (m.material as THREE.Material).side === THREE.BackSide && !m.userData.thick);
  for (const m of shells) {
    const clone = new THREE.Mesh(m.geometry, blackBack());
    clone.position.copy(m.position); clone.quaternion.copy(m.quaternion);
    if (m.parent === c) { clone.scale.set(1.07, 1.035, 1.07); clone.position.y = 1.02 * (1 - 1.035); }
    else clone.scale.set(1.05, 1.16, 1.05);
    clone.userData.thick = true;
    m.parent!.add(clone);
  }
}

function headOutline(c: THREE.Group, camLocal: [number, number, number]) {
  const jt = c.userData.joints;
  const cam = new THREE.Vector3(...camLocal);
  const toCam = cam.clone().sub(jt.head); const dist = toCam.length(); toCam.normalize();
  const kc = 1 - 0.42 / dist;
  const center = jt.head.clone().addScaledVector(toCam, 0.42);
  const yf = jt.headAxis.clone().addScaledVector(toCam, -jt.headAxis.dot(toCam)).normalize();
  const xf = new THREE.Vector3().crossVectors(yf, toCam);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 56), flat(INK));
  disc.scale.set(0.605 * kc, 0.568 * kc, 1);
  disc.position.copy(center).addScaledVector(toCam, -0.06);
  disc.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xf, yf, toCam));
  disc.userData.noShadow = true;
  c.add(disc);
}

// ---------- topi & prop ikonik: flat murni + shell outline ----------
function inkShell(mesh: THREE.Mesh, r: number): THREE.Group {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(mesh.geometry, blackBack());
  shell.scale.copy(mesh.scale).multiplyScalar(1 + OUTLINE / r);
  shell.position.copy(mesh.position); shell.rotation.copy(mesh.rotation);
  shell.userData.thick = true;
  g.add(shell, mesh);
  return g;
}
/** Cacat sisa v2 #2: topi koki & mangkuk flat murni satu warna persis,
 *  tanpa garis bayangan/gradasi apa pun. */
function chefHat(): THREE.Group {
  const g = new THREE.Group();
  const mat = flat("#fffaf0");
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.42, 0.52, 28), mat);
  band.position.y = 0.62; g.add(inkShell(band, 0.42));
  for (const [x, y, r] of [[-0.24, 0.98, 0.30], [0, 1.08, 0.36], [0.24, 0.98, 0.30]] as const) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), mat);
    puff.position.set(x, y, 0); puff.scale.y = 0.82; g.add(inkShell(puff, r));
  }
  return g;
}
function bowl(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.24, 0.30, 26), flat("#1663ff"));
  g.add(inkShell(body, 0.36));
  const rim = new THREE.Mesh(new THREE.CircleGeometry(0.405, 30).rotateX(-Math.PI / 2), flat(INK));
  rim.position.y = 0.152; g.add(rim);
  const isi = new THREE.Mesh(new THREE.CircleGeometry(0.335, 30).rotateX(-Math.PI / 2), flat("#ffb3c8"));
  isi.position.y = 0.16; g.add(isi);
  return g;
}
function capHat(color: string): THREE.Group {
  const g = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.47, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), flat(color));
  dome.position.y = 0.40; dome.scale.set(1, 0.82, 1); g.add(inkShell(dome, 0.47));
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.05, 24), flat(color));
  brim.position.set(0, 0.34, 0.52); brim.scale.set(1.05, 1, 0.95); brim.rotation.x = 0.16; g.add(inkShell(brim, 0.38));
  const btn = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), flat("#ffcf00"));
  btn.position.y = 0.70; g.add(inkShell(btn, 0.07));
  return g;
}
function sunHat(color: string, band: string): THREE.Group {
  const g = new THREE.Group();
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.76, 0.05, 32), flat(color));
  brim.position.y = 0.34; brim.rotation.z = 0.06; g.add(inkShell(brim, 0.74));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.44, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), flat(color));
  dome.position.y = 0.34; dome.scale.y = 0.8; g.add(inkShell(dome, 0.44));
  const pita = new THREE.Mesh(new THREE.CylinderGeometry(0.455, 0.465, 0.13, 26), flat(band));
  pita.position.y = 0.40; g.add(inkShell(pita, 0.46));
  return g;
}
function beanie(color: string): THREE.Group {
  const g = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.49, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), flat(color));
  dome.position.y = 0.26; dome.scale.y = 0.9; g.add(inkShell(dome, 0.49));
  const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.51, 0.15, 26), flat(color));
  lip.position.y = 0.30; g.add(inkShell(lip, 0.5));
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), flat("#fff3d6"));
  pom.position.y = 0.72; g.add(inkShell(pom, 0.13));
  return g;
}
function bun(color: string): THREE.Group {
  const g = new THREE.Group();
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.50, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), flat(color));
  hair.position.y = 0.28; hair.scale.set(1, 0.78, 1); hair.rotation.x = -0.35; g.add(inkShell(hair, 0.5));
  const sanggul = new THREE.Mesh(new THREE.SphereGeometry(0.20, 16, 12), flat(color));
  sanggul.position.set(0, 0.62, -0.30); g.add(inkShell(sanggul, 0.2));
  return g;
}
function iceCream(): THREE.Group {
  const g = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 16).rotateX(Math.PI), flat("#d99a4e"));
  cone.position.y = -0.05; g.add(inkShell(cone, 0.16));
  const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 14), flat("#ff8fb8"));
  scoop.position.y = 0.20; g.add(inkShell(scoop, 0.17));
  const cherry = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), flat("#f52a1c"));
  cherry.position.y = 0.37; g.add(cherry);
  return g;
}
function balloon(color: string): THREE.Group {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.34, 22, 18), flat(color));
  b.scale.y = 1.18; b.position.y = 1.05; g.add(inkShell(b, 0.34));
  const knot = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 10).rotateX(Math.PI), flat(color));
  knot.position.y = 0.62; g.add(knot);
  const pts = [new THREE.Vector3(0, 0.6, 0), new THREE.Vector3(0.08, 0.3, 0), new THREE.Vector3(0, 0, 0)];
  const tali = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.016, 6), flat(INK));
  g.add(tali);
  return g;
}


const FACES: Record<string, Face> = {
  datar: { eyes: "moon", mouth: "line", brows: { ang: 0.25, height: 0.02 } },
  senyum: { eyes: "moon", mouth: "smile" },
  tawa: { eyes: "arc", mouth: "laugh" },
  kaget: { eyes: "O", mouth: "o", brows: { ang: -0.4, height: 0.09 } },
  smug: { eyes: "moon", lid: 0.55, mouth: "smirk", brows: { ang: -0.3, height: 0.05 } },
  fokus: { eyes: "moon", lid: 0.35, mouth: "line", brows: { ang: 0.45, height: 0.0 } },
  kagum: { eyes: "O", mouth: "smile", mouthScale: 1.25, brows: { ang: -0.35, height: 0.08 } },
  // revisi 6: bukti B2 senang / B3 kagum mata melengkung jelas, tidak dramatis
  senangJelas: { eyes: "arc", mouth: "laugh", mouthScale: 1.3, brows: { ang: -0.25, height: 0.06 } },
  kagumJelas: { eyes: "arc", mouth: "o", mouthScale: 1.15, brows: { ang: -0.35, height: 0.08 } },
};

type PoseKind = "diri" | "lari" | "duduk" | "ayun" | "ayun2" | "lari2" | "pancing2" | "tunjuk2" | "pegangDua" | "tunjuk" | "pancing" | "angkat" | "jalan" | "tekan";
function makePose(kind: PoseKind, turn: number, face: Face): Pose3 {
  const L = (r: number, u: number, f: number) => local([0, 0, 0], turn, r, u, f);
  const base: Pose3 = { hips: [0, 1.02, 0], turn, face,
    footR: { p: L(0.17, 0.04, 0.10), heading: turn }, footL: { p: L(-0.17, 0.04, -0.08), heading: turn },
    handR: L(0.48, 0.82, 0.10), handL: L(-0.48, 0.82, 0.10) };
  switch (kind) {
    case "lari": return { ...base, lean: [0, 0.22],
      footR: { p: L(0.20, 0.30, 0.62), heading: turn }, footL: { p: L(-0.18, 0.06, -0.55), heading: turn },
      handR: L(0.42, 1.15, -0.25), handL: L(-0.42, 1.02, 0.45) };
    case "jalan": return { ...base, lean: [0, 0.08],
      footR: { p: L(0.18, 0.05, 0.42), heading: turn }, footL: { p: L(-0.18, 0.16, -0.38), heading: turn },
      handR: L(0.46, 0.92, -0.28), handL: L(-0.46, 0.95, 0.32) };
    case "duduk": return { ...base, hips: [0, 0.62, 0], lean: [0, 0.06],
      footR: { p: L(0.20, -0.30, 0.52), heading: turn }, footL: { p: L(-0.20, -0.30, 0.46), heading: turn },
      handR: L(0.44, 0.52, 0.34), handL: L(-0.44, 0.52, 0.34) };
    case "ayun": return { ...base, hips: [0, 0.78, 0], lean: [0, -0.10],
      footR: { p: L(0.18, 0.02, 0.78), heading: turn }, footL: { p: L(-0.18, 0.06, 0.70), heading: turn },
      handR: L(0.40, 1.62, 0.05), handL: L(-0.40, 1.62, 0.05) };
    case "ayun2": return { ...base, hips: [0, 0.78, 0], lean: [0, -0.12],
      footR: { p: L(0.20, 0.10, 0.85), heading: turn }, footL: { p: L(-0.20, 0.14, 0.76), heading: turn },
      handR: L(0.56, 1.92, 0.08), handL: L(-0.56, 1.92, 0.08) };
    case "lari2": return { ...base, lean: [0, 0.30],
      footR: { p: L(0.24, 0.55, 0.85), heading: turn }, footL: { p: L(-0.22, 0.28, -0.80), heading: turn },
      handR: L(0.55, 1.45, -0.45), handL: L(-0.55, 1.25, 0.65) };
    case "pancing2": return { ...base, lean: [0, 0.18],
      handR: L(0.38, 1.18, 0.52), handL: L(-0.05, 1.02, 0.58),
      footR: { p: L(0.24, 0.04, 0.34), heading: turn }, footL: { p: L(-0.22, 0.04, -0.32), heading: turn } };
    case "tunjuk2": return { ...base, lean: [0, -0.08],
      handR: L(0.78, 2.08, 0.35), handL: L(-0.52, 0.72, -0.15),
      footR: { p: L(0.26, 0.04, 0.30), heading: turn }, footL: { p: L(-0.24, 0.04, -0.28), heading: turn } };
    case "pegangDua": return { ...base, lean: [0.02, 0.10],
      handR: L(0.34, 1.08, 0.55), handL: L(-0.32, 1.04, 0.52),
      footR: { p: L(0.18, 0.04, 0.22), heading: turn }, footL: { p: L(-0.16, 0.04, -0.18), heading: turn } };
    case "tunjuk": return { ...base, lean: [0, 0.12],
      handR: L(0.44, 1.98, 0.50), handL: L(-0.46, 0.85, 0.05),
      footR: { p: L(0.16, 0.04, 0.30), heading: turn }, footL: { p: L(-0.18, 0.04, -0.22), heading: turn } };
    case "pancing": return { ...base, lean: [0, 0.14],
      handR: L(0.38, 1.18, 0.52), handL: L(-0.05, 1.02, 0.58),
      footR: { p: L(0.20, 0.04, 0.26), heading: turn }, footL: { p: L(-0.18, 0.04, -0.24), heading: turn } };
    case "angkat": return { ...base, lean: [0, -0.05],
      handR: L(0.55, 1.95, 0.15), handL: L(-0.50, 0.90, 0.10),
      footR: { p: L(0.22, 0.04, 0.12), heading: turn }, footL: { p: L(-0.22, 0.04, 0.12), heading: turn } };
    case "tekan": return { ...base, lean: [0, 0.10],
      handL: L(-0.99, 2.03, 0.0), handR: L(0.52, 0.85, -0.25),
      footR: { p: L(0.24, 0.04, 0.30), heading: turn }, footL: { p: L(-0.24, 0.04, -0.26), heading: turn } };
    default: return base;
  }
}

// ---------- SISTEM MOTION kontinu (standar Kapal Pesiar, 2026-12-17) ----------
// Pose fungsi waktu: blend pose-to-pose easing, gait kaki bergantian,
// anticipation->action->follow-through, ekspresi morph faceChange+blink.
const clampM = (v: number) => Math.max(0, Math.min(1, v));
const smoothM = (v: number) => { const u = clampM(v); return u * u * (3 - 2 * u); };
const rampM = (t: number, a: number, b: number) => smoothM((t - a) / (b - a));
const easeOutBack = (v: number) => { const u = clampM(v); return 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2); };
const lerpN = (a: number, b: number, u: number) => a + (b - a) * u;
const lerpV = (a: [number, number, number], b: [number, number, number], u: number): [number, number, number] =>
  [lerpN(a[0], b[0], u), lerpN(a[1], b[1], u), lerpN(a[2], b[2], u)];
function blendPose(a: Pose3, b: Pose3, u0: number): Pose3 {
  const u = smoothM(u0);
  const foot = (x: Pose3["footR"], y: Pose3["footR"]) => ({
    p: lerpV(x.p, y.p, u), heading: lerpN(x.heading, y.heading, u),
    toe: lerpN(x.toe ?? 0, y.toe ?? 0, u) });
  return {
    hips: lerpV(a.hips, b.hips, u), turn: lerpN(a.turn, b.turn, u),
    lean: [lerpN(a.lean?.[0] ?? 0, b.lean?.[0] ?? 0, u), lerpN(a.lean?.[1] ?? 0, b.lean?.[1] ?? 0, u)],
    head: { turn: lerpN(a.head?.turn ?? 0, b.head?.turn ?? 0, u),
      tilt: lerpN(a.head?.tilt ?? 0, b.head?.tilt ?? 0, u),
      dy: lerpN(a.head?.dy ?? 0, b.head?.dy ?? 0, u) },
    footR: foot(a.footR, b.footR), footL: foot(a.footL, b.footL),
    handR: lerpV(a.handR, b.handR, u), handL: lerpV(a.handL, b.handL, u),
    coat: lerpN(a.coat ?? 0, b.coat ?? 0, u),
    face: faceChange(a.face, b.face, u),
  };
}
/** gait: kaki/tangan bergantian sinus, pinggul bounce bobot, lean ikut langkah */
function gaitPose(base: Pose3, t: number, freq: number, amp: number, phase = 0): Pose3 {
  const p: Pose3 = { ...base, hips: [...base.hips] as [number, number, number],
    footR: { ...base.footR, p: [...base.footR.p] as [number, number, number] },
    footL: { ...base.footL, p: [...base.footL.p] as [number, number, number] },
    handR: [...base.handR] as [number, number, number], handL: [...base.handL] as [number, number, number] };
  const front: [number, number] = [Math.sin(p.turn), Math.cos(p.turn)];
  const ph = t * freq + phase;
  const swing = (foot: Pose3["footR"], s: number) => {
    const v = Math.sin(ph + s);
    foot.p[0] += front[0] * v * 0.42 * amp; foot.p[2] += front[1] * v * 0.42 * amp;
    foot.p[1] += Math.max(0, Math.cos(ph + s)) * 0.30 * amp;
    foot.toe = (foot.toe ?? 0) + Math.sin(ph + s - 0.7) * 0.35 * amp;
  };
  swing(p.footR, 0); swing(p.footL, Math.PI);
  const armSwing = (hand: [number, number, number], s: number) => {
    const v = Math.sin(ph + s);
    hand[0] += front[0] * v * 0.30 * amp; hand[2] += front[1] * v * 0.30 * amp;
    hand[1] += Math.abs(Math.cos(ph + s)) * 0.06 * amp;
  };
  armSwing(p.handR, Math.PI); armSwing(p.handL, 0);
  p.hips[1] += Math.abs(Math.sin(ph)) * 0.07 * amp - 0.02 * amp;
  p.lean = [(p.lean?.[0] ?? 0) + Math.sin(ph) * 0.035 * amp, (p.lean?.[1] ?? 0) + 0.03 * amp];
  p.coat = Math.sin(ph - 0.8) * 0.55 * amp;
  p.head = { ...(p.head ?? {}), tilt: (p.head?.tilt ?? 0) + Math.sin(ph) * 0.03 * amp,
    dy: (p.head?.dy ?? 0) + Math.abs(Math.sin(ph - 0.5)) * 0.025 * amp };
  return p;
}
/** wajah timeline: morph 0,32 dtk antar ekspresi + blink berkala */
function faceAt(keys: [number, Face][], t: number, blinkSeed: number): Face {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  const u = b[0] > a[0] ? rampM(t, b[0] - 0.32, b[0]) : 1;
  const f = i === keys.length - 1 ? a[1] : faceChange(a[1], b[1], u);
  const blinkFrames: number[] = [];
  for (let bf = blinkSeed; bf < 460; bf += 83 + (blinkSeed % 29)) blinkFrames.push(bf);
  return { ...f, blink: Math.max(f.blink ?? 0, blinkAt(Math.round(t * 30), blinkFrames)) };
}
/** idle hidup: napas, kepala menoleh pelan, tangan kecil bergerak */
function idlePose(base: Pose3, t: number, phase: number, amp = 1): Pose3 {
  const p: Pose3 = { ...base, hips: [...base.hips] as [number, number, number],
    handR: [...base.handR] as [number, number, number], handL: [...base.handL] as [number, number, number] };
  p.hips[1] += Math.sin(t * 2.4 + phase) * 0.016 * amp;
  p.hips[0] += Math.sin(t * 1.3 + phase * 2) * 0.012 * amp;
  p.handR[1] += Math.sin(t * 2.9 + phase) * 0.035 * amp;
  p.handL[1] += Math.sin(t * 2.9 + phase + Math.PI) * 0.035 * amp;
  p.lean = [(p.lean?.[0] ?? 0) + Math.sin(t * 1.6 + phase) * 0.02 * amp, p.lean?.[1] ?? 0];
  p.head = { ...(p.head ?? {}), turn: (p.head?.turn ?? 0) + Math.sin(t * 0.9 + phase) * 0.14 * amp,
    tilt: (p.head?.tilt ?? 0) + Math.sin(t * 1.9 + phase) * 0.035 * amp,
    dy: (p.head?.dy ?? 0) + Math.sin(t * 2.4 + phase - 0.4) * 0.014 * amp };
  p.coat = Math.sin(t * 1.8 + phase - 0.7) * 0.18 * amp;
  return p;
}

interface CharOpts {
  style: string; pose: PoseKind; face: Face; turn?: number;
  poseOverride?: Pose3; t?: number; phase?: number; swayAmp?: number;
  hat?: "chef" | "capMerah" | "capBiru" | "sun" | "beanie" | "bun" | null;
  prop?: "mangkuk" | "eskrim" | "balon" | null;
  pos: [number, number, number]; scale?: number;
}
function character(o: CharOpts, camPos: [number, number, number]): THREE.Group {
  const scale = o.scale ?? 0.58;
  const turn = o.turn ?? 0;
  const p = o.poseOverride ?? makePose(o.pose, turn, o.face);
  const camLocal: [number, number, number] = [(camPos[0] - o.pos[0]) / scale, (camPos[1] - o.pos[1]) / scale, (camPos[2] - o.pos[2]) / scale];
  const c = buildCharacter(p, STYLES[o.style], { cam: camLocal, light: SUN, ground: -o.pos[1] / scale, shadowStrength: 0.30 });
  flattenCharacter(c);
  headOutline(c, camLocal);
  const headY = (p.hips[1]) + 1.535;
  const addHat = (h: THREE.Group, dy: number) => {
    h.position.set(0, headY + dy, 0);
    if (o.t !== undefined) { // sekunder: topi melambai tertinggal gerak badan
      h.rotation.z = Math.sin(o.t * 5.2 + (o.phase ?? 0) - 0.9) * 0.055;
      h.rotation.x = Math.sin(o.t * 4.1 + (o.phase ?? 0) - 0.6) * 0.035;
      h.position.y += Math.abs(Math.sin(o.t * 6.3 + (o.phase ?? 0))) * 0.018;
    }
    c.add(h);
  };
  if (o.hat === "chef") addHat(chefHat(), -0.18);
  else if (o.hat === "capMerah") addHat(capHat("#ff2e1f"), -0.06);
  else if (o.hat === "capBiru") addHat(capHat("#1d4fd7"), -0.06);
  else if (o.hat === "sun") addHat(sunHat("#f6c453", "#f52a1c"), -0.08);
  else if (o.hat === "beanie") addHat(beanie("#8b3dff"), -0.04);
  else if (o.hat === "bun") addHat(bun("#4a3226"), -0.02);
  if (o.prop === "mangkuk") { const b = bowl(); b.position.set(0.02, 1.00, 0.60); b.rotation.x = 0.30; c.add(b); }
  if (o.prop === "eskrim") {
    const e = iceCream();
    const h = p.handR; e.position.set(h[0], h[1] + 0.05, h[2]); e.rotation.z = -0.15; c.add(e);
  }
  if (o.prop === "balon") {
    const b = balloon("#ff2e1f");
    const h = p.handR; b.position.set(h[0], h[1], h[2]); c.add(b);
  }
  c.scale.setScalar(scale);
  c.position.set(...o.pos);
  if (o.t !== undefined) { // napas/ayun badan selalu jalan, tidak membeku
    const amp = o.swayAmp ?? 1;
    c.rotation.z = Math.sin(o.t * 2.1 + (o.phase ?? 0)) * 0.016 * amp;
    c.rotation.x = Math.sin(o.t * 1.7 + (o.phase ?? 0) * 1.3) * 0.010 * amp;
  }
  c.traverse((m) => {
    if (m instanceof THREE.Mesh && !m.userData.noShadow && !(m.material as THREE.Material).transparent) m.castShadow = true;
  });
  return c;
}

// ---------- tekstur painted canvas (arah permukaan, bukan generate) ----------

// ---------- topi koboi + variasi muka unik per karakter ----------
function cowboyHat(color: string, band: string): THREE.Group {
  const g = new THREE.Group();
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.63, 0.67, 0.045, 36), flat(color));
  brim.position.y = 0.40; brim.scale.set(1, 1, 0.92); g.add(inkShell(brim, 0.76));
  for (const s of [-1, 1]) { // tepi brim naik kiri-kanan
    const lip = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.34, 0.04, 20), flat(color));
    lip.position.set(s * 0.53, 0.48, 0); lip.rotation.z = -s * 0.5; lip.scale.set(1, 1, 1.6); g.add(inkShell(lip, 0.32));
  }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.46, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), flat(color));
  dome.position.y = 0.40; dome.scale.set(0.92, 0.95, 1); g.add(inkShell(dome, 0.46));
  const pita = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.48, 0.14, 28), flat(band));
  pita.position.y = 0.46; pita.scale.set(0.94, 1, 1); g.add(inkShell(pita, 0.47));
  return g;
}
type FaceVar = "polos" | "kumisTebal" | "janggutPutih" | "janggutHitam" | "kacamata" | "bintik" | "gigiEmas" | "alisTebal" | "tahiLalat" | "kumisTipis";
/** fitur muka 3D di permukaan kepala, mengikuti arah kepala (gaze) */
function applyFaceVar(c: THREE.Group, p: Pose3, v: FaceVar | undefined) {
  if (!v || v === "polos") return;
  const headTurn = p.head?.turn ?? p.turn;
  const front = new THREE.Vector3(Math.sin(headTurn), 0, Math.cos(headTurn));
  const right = new THREE.Vector3(Math.cos(headTurn), 0, -Math.sin(headTurn));
  const center = new THREE.Vector3(0, p.hips[1] + 1.50, 0);
  const at = (r: number, u: number, f: number) =>
    center.clone().addScaledVector(right, r).add(new THREE.Vector3(0, u, 0)).addScaledVector(front, f);
  const add = (m: THREE.Mesh, r: number, u: number, f: number) => {
    m.position.copy(at(r, u, f));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), front);
    c.add(m);
  };
  const ball = (rad: number, color: string, sx = 1, sy = 1, sz = 0.45) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 18, 12), flat(color));
    m.scale.set(sx, sy, sz); return m;
  };
  if (v === "janggutPutih" || v === "janggutHitam") {
    const col = v === "janggutPutih" ? "#f4efe4" : "#2b2118";
    add(ball(0.30, col, 1.05, 1.25, 0.5), 0, -0.34, 0.36);
    add(ball(0.16, col, 1.5, 0.55, 0.5), 0, -0.13, 0.92); // kumis menyatu janggut
  } else if (v === "kumisTebal") {
    add(ball(0.15, "#2b2118", 1.9, 0.6, 0.5), 0, -0.14, 0.94);
  } else if (v === "kumisTipis") {
    add(ball(0.11, "#4a3226", 1.8, 0.35, 0.45), 0, -0.13, 0.95);
  } else if (v === "kacamata") {
    for (const s of [-1, 1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 8, 24), flat(INK));
      add(ring, s * 0.17, 0.05, 0.96);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.03), flat(INK));
    add(bridge, 0, 0.07, 0.97);
  } else if (v === "bintik") {
    for (let i = 0; i < 7; i++) add(ball(0.022, "#b06a35", 1, 1, 0.4), -0.24 + (i % 4) * 0.15, -0.06 - Math.floor(i / 4) * 0.09, 0.97);
  } else if (v === "gigiEmas") {
    add(ball(0.045, "#ffcf00", 1, 1.2, 0.4), 0.07, -0.20, 0.97);
  } else if (v === "alisTebal") {
    for (const s of [-1, 1]) {
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.055, 0.04), flat("#2b2118"));
      brow.rotation.z = s * 0.18; add(brow, s * 0.17, 0.20, 0.95);
    }
  } else if (v === "tahiLalat") {
    add(ball(0.035, "#2b2118", 1, 1, 0.4), 0.26, -0.10, 0.94);
  }
}

// ---------- tekstur painted + helper dunia ----------
function canvasTex(w: number, h: number, draw: (x: CanvasRenderingContext2D) => void, repeat = false): THREE.Texture {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  return t;
}
const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, ...o });
function woodTex(base: string, dark: string, vertical = true): THREE.Texture {
  return canvasTex(512, 512, (x) => {
    x.fillStyle = base; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 8; i++) {
      x.fillStyle = i % 2 ? "rgba(0,0,0,0.10)" : "rgba(255,235,200,0.10)";
      if (vertical) x.fillRect(i * 64, 0, 64, 512); else x.fillRect(0, i * 64, 512, 64);
      x.strokeStyle = dark; x.lineWidth = 5; x.beginPath();
      if (vertical) { x.moveTo(i * 64, 0); x.lineTo(i * 64, 512); } else { x.moveTo(0, i * 64); x.lineTo(512, i * 64); }
      x.stroke();
    }
    x.lineCap = "round";
    for (let i = 0; i < 130; i++) { // serat mengikuti arah papan
      x.strokeStyle = `rgba(70,40,18,${0.10 + rnd(i) * 0.16})`; x.lineWidth = 2 + rnd(i + 9) * 3;
      const a = rnd(i + 3) * 512, b = rnd(i + 5) * 512, len = 50 + rnd(i + 7) * 150;
      x.beginPath(); x.moveTo(a, b);
      if (vertical) x.quadraticCurveTo(a + 6 - rnd(i) * 12, b + len / 2, a + 4 - rnd(i + 1) * 8, b + len);
      else x.quadraticCurveTo(a + len / 2, b + 6 - rnd(i) * 12, a + len, b + 4 - rnd(i + 1) * 8);
      x.stroke();
    }
    for (let i = 0; i < 14; i++) { // mata kayu
      x.strokeStyle = "rgba(60,35,15,0.5)"; x.lineWidth = 3;
      x.beginPath(); x.ellipse(rnd(i + 50) * 512, rnd(i + 60) * 512, 7 + rnd(i) * 8, 5 + rnd(i + 2) * 6, 0, 0, 7); x.stroke();
    }
  }, true);
}
function sandTex(): THREE.Texture {
  return canvasTex(1024, 1024, (x) => {
    x.fillStyle = "#e0aa62"; x.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 110; i++) {
      x.fillStyle = ["rgba(200,140,70,0.35)", "rgba(245,200,130,0.32)", "rgba(180,115,55,0.30)", "rgba(250,220,165,0.25)"][i % 4];
      x.beginPath(); x.ellipse(rnd(i) * 1024, rnd(i + 40) * 1024, 80 + rnd(i + 80) * 240, 45 + rnd(i + 90) * 120, rnd(i + 3) * 3, 0, 7); x.fill();
    }
    for (let i = 0; i < 900; i++) {
      x.fillStyle = rnd(i) > 0.5 ? "rgba(150,95,45,0.5)" : "rgba(255,230,180,0.55)";
      x.beginPath(); x.ellipse(rnd(i + 200) * 1024, rnd(i + 300) * 1024, 2 + rnd(i) * 5, 1.5 + rnd(i + 4) * 3, rnd(i) * 3, 0, 7); x.fill();
    }
    x.strokeStyle = "rgba(170,110,55,0.35)"; x.lineCap = "round";
    for (let i = 0; i < 60; i++) { // riak angin pasir
      x.lineWidth = 3 + rnd(i) * 4; const y = rnd(i + 500) * 1024;
      x.beginPath(); x.moveTo(rnd(i + 600) * 700, y);
      x.quadraticCurveTo(rnd(i + 600) * 700 + 160, y - 18, rnd(i + 600) * 700 + 330, y + 6); x.stroke();
    }
  }, true);
}
function signTex(text: string, bg: string, fg: string): THREE.Texture {
  return canvasTex(1024, 256, (x) => {
    x.fillStyle = bg; x.fillRect(0, 0, 1024, 256);
    x.strokeStyle = fg; x.lineWidth = 14; x.strokeRect(18, 18, 988, 220);
    x.fillStyle = fg; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = `900 ${text.length > 7 ? 118 : 150}px Georgia, serif`;
    x.fillText(text, 512, 136);
    for (let i = 0; i < 40; i++) { x.fillStyle = "rgba(90,55,25,0.18)"; x.fillRect(rnd(i) * 1024, rnd(i + 9) * 256, 30 + rnd(i) * 90, 4); }
  });
}
function posterTex(): THREE.Texture {
  return canvasTex(512, 640, (x) => {
    x.fillStyle = "#f3e2b8"; x.fillRect(0, 0, 512, 640);
    x.strokeStyle = "#4a3226"; x.lineWidth = 12; x.strokeRect(16, 16, 480, 608);
    x.fillStyle = "#2b2118"; x.textAlign = "center";
    x.font = "900 92px Georgia, serif"; x.fillText("WANTED", 256, 105);
    // wajah buronan: kepala putih bulat + topi koboi + kumis (mirip hero)
    x.fillStyle = "#fffaf2"; x.strokeStyle = "#000"; x.lineWidth = 10;
    x.beginPath(); x.ellipse(256, 320, 118, 110, 0, 0, 7); x.fill(); x.stroke();
    x.fillStyle = "#7a4a21";
    x.beginPath(); x.ellipse(256, 232, 168, 34, 0, 0, 7); x.fill(); x.stroke();
    x.beginPath(); x.ellipse(256, 205, 92, 62, 0, Math.PI, 0); x.fill(); x.stroke();
    x.fillStyle = "#000";
    x.beginPath(); x.ellipse(212, 322, 15, 20, 0, 0, 7); x.fill();
    x.beginPath(); x.ellipse(300, 322, 15, 20, 0, 0, 7); x.fill();
    x.lineWidth = 9; x.beginPath(); x.moveTo(178, 282); x.lineTo(240, 296); x.stroke();
    x.beginPath(); x.moveTo(334, 282); x.lineTo(272, 296); x.stroke();
    x.fillStyle = "#2b2118"; x.beginPath(); x.ellipse(256, 392, 78, 22, 0, 0, 7); x.fill();
    x.font = "900 54px Georgia, serif"; x.fillStyle = "#2b2118";
    x.fillText("REWARD $500", 256, 520);
    x.font = "700 40px Georgia, serif"; x.fillText("DEAD OR ALIVE", 256, 578);
  });
}
function skyTex(): THREE.Texture {
  return canvasTex(1024, 512, (x) => {
    const gr = x.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#1c5fe8"); gr.addColorStop(0.45, "#4f9bf0");
    gr.addColorStop(0.78, "#bfe3f7"); gr.addColorStop(1, "#ffe9c4");
    x.fillStyle = gr; x.fillRect(0, 0, 1024, 512);
  });
}
const box = (w: number, h: number, d: number, mat: THREE.Material, px = 0, py = 0, pz = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(px, py, pz); m.castShadow = true; m.receiveShadow = true; return m;
};
const cyl = (rt: number, rb: number, h: number, mat: THREE.Material, px = 0, py = 0, pz = 0, seg = 20) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(px, py, pz); m.castShadow = true; m.receiveShadow = true; return m;
};
const sph = (r: number, mat: THREE.Material, px = 0, py = 0, pz = 0) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 22, 16), mat);
  m.position.set(px, py, pz); m.castShadow = true; return m;
};
function tube(pts: THREE.Vector3[], r: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, r, 7), mat);
  m.castShadow = true; return m;
}
const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);


// ---------- wajah + karakter Demara (variasi muka unik per peran) ----------
const FACES_K: Record<string, Face> = {
  ...FACES,
  marah: { eyes: "moon", lid: 0.3, mouth: "line", mouthTilt: 0.25, brows: { ang: 0.65, height: -0.02 } },
  ngantuk: { eyes: "line", mouth: "o", mouthScale: 0.7, brows: { ang: -0.1, height: 0.0 } },
  gigi: { eyes: "arc", mouth: "teeth", brows: { ang: -0.2, height: 0.05 } },
  melirik: { eyes: "moon", lid: 0.45, mouth: "smirk", brows: { ang: -0.35, height: 0.06 } },
  pucat: { eyes: "O", mouth: "o", mouthScale: 0.8, brows: { ang: -0.55, height: 0.10 } },
  panik: { eyes: "O", mouth: "teeth", brows: { ang: -0.6, height: 0.11 } },
  bingung: { eyes: "moon", lid: 0.25, mouth: "o", mouthScale: 0.75, brows: { ang: 0.5, height: 0.07 } },
  sedih: { eyes: "moon", lid: 0.4, mouth: "line", mouthTilt: -0.3, brows: { ang: -0.5, height: 0.06 } },
  tenang: { eyes: "moon", lid: 0.3, mouth: "smile", brows: { ang: 0.15, height: 0.02 } },
  tidakPercaya: { eyes: "O", mouth: "o", mouthScale: 1.1, brows: { ang: -0.45, height: 0.10 } },
};
const headingTo = (from: [number, number], to: [number, number]) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const angLerp = (a: number, b: number, u: number) => {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
  return a + d * u;
};
const handLocal = (w: [number, number, number], pos: [number, number, number], scale: number): [number, number, number] =>
  [(w[0] - pos[0]) / scale, (w[1] - pos[1]) / scale, (w[2] - pos[2]) / scale];
function gazePose(kind: PoseKind, turn: number, face: Face, headTurn: number, headTilt = 0): Pose3 {
  const p = makePose(kind, turn, face);
  p.head = { turn: headTurn, tilt: headTilt };
  return p;
}
type HatKind = "kapten" | "pelaut" | "perawat" | "polisi" | "sanggul" | "sanggulAbu" | "hood" | "peci" | "none";
function navalCap(color: string, band: string): THREE.Group {
  const g = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.50, 0.30, 28), flat(color));
  dome.position.y = 0.52; g.add(inkShell(dome, 0.48));
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.46, 0.10, 28), flat(color));
  top.position.y = 0.70; g.add(inkShell(top, 0.5));
  const pita = new THREE.Mesh(new THREE.CylinderGeometry(0.505, 0.51, 0.13, 28), flat(band));
  pita.position.y = 0.42; g.add(inkShell(pita, 0.5));
  const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.40, 0.05, 24), flat("#10131c"));
  visor.position.set(0, 0.36, 0.55); visor.scale.set(1.05, 1, 0.9); visor.rotation.x = 0.18; g.add(inkShell(visor, 0.4));
  const badge = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), flat("#ffcf00"));
  badge.position.set(0, 0.46, 0.52); badge.scale.z = 0.45; g.add(badge);
  return g;
}
function sailorHat(): THREE.Group {
  const g = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.48, 0.24, 26), flat("#ffffff"));
  dome.position.y = 0.50; g.add(inkShell(dome, 0.46));
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.06, 30), flat("#ffffff"));
  brim.position.y = 0.40; brim.rotation.x = 0.10; g.add(inkShell(brim, 0.57));
  return g;
}
function nurseCap(): THREE.Group {
  const g = new THREE.Group();
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.30), flat("#ffffff"));
  cap.position.set(0, 0.58, 0.18); cap.rotation.x = -0.22; g.add(inkShell(cap, 0.4));
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.26, 0.04), flat("#f52a1c"));
  crossV.position.set(0, 0.62, 0.36); crossV.rotation.x = -0.22; g.add(crossV);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.09, 0.04), flat("#f52a1c"));
  crossH.position.set(0, 0.62, 0.37); crossH.rotation.x = -0.22; g.add(crossH);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.50, 26, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), flat("#4a3226"));
  hair.position.y = 0.26; hair.scale.set(1, 0.78, 1); hair.rotation.x = -0.4; g.add(inkShell(hair, 0.5));
  const sanggul = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), flat("#4a3226"));
  sanggul.position.set(0, 0.58, -0.32); g.add(inkShell(sanggul, 0.19));
  return g;
}
function hoodHat(): THREE.Group {
  const g = new THREE.Group();
  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.58, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), flat("#5d4630"));
  hood.position.set(0, 0.24, -0.08); hood.scale.set(1, 1.05, 1); hood.rotation.x = -0.18; g.add(inkShell(hood, 0.58));
  return g;
}
type FaceVarD = FaceVar | "kumisAbu" | "janggutAbu" | "alisSedih" | "perban" | "kumisAbuKacamata";
function applyFaceVarD(c: THREE.Group, p: Pose3, v: FaceVarD | undefined) {
  if (!v) return;
  if (v !== "kumisAbu" && v !== "janggutAbu" && v !== "alisSedih" && v !== "perban" && v !== "kumisAbuKacamata") {
    applyFaceVar(c, p, v); return;
  }
  const headTurn = p.head?.turn ?? p.turn;
  const front = new THREE.Vector3(Math.sin(headTurn), 0, Math.cos(headTurn));
  const right = new THREE.Vector3(Math.cos(headTurn), 0, -Math.sin(headTurn));
  const center = new THREE.Vector3(0, p.hips[1] + 1.50, 0);
  const at = (r: number, u: number, f: number) =>
    center.clone().addScaledVector(right, r).add(new THREE.Vector3(0, u, 0)).addScaledVector(front, f);
  const add = (m: THREE.Mesh, r: number, u: number, f: number) => {
    m.position.copy(at(r, u, f));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), front);
    c.add(m);
  };
  const ball = (rad: number, color: string, sx = 1, sy = 1, sz = 0.45) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(rad, 18, 12), flat(color));
    m.scale.set(sx, sy, sz); return m;
  };
  if (v === "kumisAbu" || v === "kumisAbuKacamata")
    add(ball(0.15, "#9aa0a8", 1.9, 0.62, 0.5), 0, -0.14, 0.94);
  if (v === "kumisAbuKacamata") {
    for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 8, 24), flat(INK)), s * 0.17, 0.05, 0.96);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.03), flat(INK)), 0, 0.07, 0.97);
  }
  if (v === "janggutAbu") {
    add(ball(0.30, "#9aa0a8", 1.05, 1.3, 0.5), 0, -0.36, 0.36);
    add(ball(0.16, "#9aa0a8", 1.6, 0.55, 0.5), 0, -0.13, 0.92);
  }
  if (v === "alisSedih") {
    for (const s of [-1, 1]) {
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.045, 0.04), flat("#6e6258"));
      brow.rotation.z = -s * 0.42; add(brow, s * 0.17, 0.22, 0.95);
    }
  }
  if (v === "perban") {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.20, 26, 1, true), flat("#ffffff", THREE.DoubleSide));
    band.position.copy(center).add(new THREE.Vector3(0, 0.30, 0));
    band.rotation.z = 0.16; c.add(band);
    add(ball(0.10, "#ff8fb8", 1.2, 0.7, 0.4), 0.28, 0.30, 0.90);
  }
}
interface DChar {
  style: string; faceVar?: FaceVarD; hat?: HatKind;
  pos: [number, number, number]; scale?: number; pose: Pose3; t: number; phase: number;
}
function dchar(o: DChar, camPos: [number, number, number]): THREE.Group {
  const scale = o.scale ?? 0.62;
  const camLocal: [number, number, number] = [(camPos[0] - o.pos[0]) / scale, (camPos[1] - o.pos[1]) / scale, (camPos[2] - o.pos[2]) / scale];
  const camHeading = Math.atan2(camPos[0] - o.pos[0], camPos[2] - o.pos[2]);
  const rawHead = o.pose.head?.turn ?? o.pose.turn;
  o.pose.head = { ...(o.pose.head ?? {}), turn: angLerp(rawHead, camHeading, 0.42) };
  const c = buildCharacter(o.pose, STYLES[o.style], { cam: camLocal, light: SUN, ground: -o.pos[1] / scale, shadowStrength: 0.30 });
  flattenCharacter(c);
  headOutline(c, camLocal);
  applyFaceVarD(c, o.pose, o.faceVar);
  const headY = o.pose.hips[1] + 1.535;
  const headTurn = o.pose.head?.turn ?? o.pose.turn;
  let hat: THREE.Group | null = null;
  if (o.hat === "kapten") hat = navalCap("#ffffff", "#14264d");
  else if (o.hat === "polisi") hat = navalCap("#1c2f5e", "#101c38");
  else if (o.hat === "pelaut") hat = sailorHat();
  else if (o.hat === "perawat") hat = nurseCap();
  else if (o.hat === "sanggul") hat = bun("#4a3226");
  else if (o.hat === "sanggulAbu") hat = bun("#b8bcc2");
  else if (o.hat === "hood") hat = hoodHat();
  else if (o.hat === "peci") hat = beanie("#20242e");
  if (hat) {
    hat.position.set(0, headY - 0.10, 0);
    hat.rotation.y = headTurn;
    hat.rotation.z = Math.sin(o.t * 5.0 + o.phase - 0.9) * 0.04;
    hat.rotation.x = Math.sin(o.t * 4.0 + o.phase - 0.6) * 0.03;
    c.add(hat);
  }
  c.scale.setScalar(scale);
  c.position.set(...o.pos);
  c.rotation.z = Math.sin(o.t * 2.1 + o.phase) * 0.014;
  c.traverse((m) => { if (m instanceof THREE.Mesh && !m.userData.noShadow && !(m.material as THREE.Material).transparent) m.castShadow = true; });
  return c;
}
// keringat panik: tetes terbang dari kepala mengikuti gerak
function sweat(pos: [number, number, number], t: number, n = 5): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const u = (t * 1.6 + i / n) % 1;
    const ang = i * 2.4 + 0.6;
    const drop = sph(0.045 + u * 0.02, flat("#7fd4f7"),
      pos[0] + Math.sin(ang) * (0.32 + u * 0.45), pos[1] + 1.72 + u * 0.35 - u * u * 0.8,
      pos[2] + Math.cos(ang) * (0.32 + u * 0.45));
    drop.scale.y = 1.5; drop.castShadow = false; g.add(drop);
  }
  return g;
}

// ---------- tekstur painted dunia kapal/pelabuhan/klinik ----------
function deckTex(): THREE.Texture {
  return canvasTex(1024, 1024, (x) => {
    x.fillStyle = "#7d8894"; x.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 90; i++) {
      x.fillStyle = ["rgba(95,110,125,0.35)", "rgba(160,175,190,0.30)", "rgba(70,85,100,0.32)"][i % 3];
      x.beginPath(); x.ellipse(rnd(i) * 1024, rnd(i + 40) * 1024, 90 + rnd(i + 80) * 220, 50 + rnd(i + 90) * 110, rnd(i) * 3, 0, 7); x.fill();
    }
    x.strokeStyle = "rgba(40,52,66,0.65)"; x.lineWidth = 5;
    for (let i = 0; i <= 4; i++) {
      x.beginPath(); x.moveTo(i * 256, 0); x.lineTo(i * 256, 1024); x.stroke();
      x.beginPath(); x.moveTo(0, i * 256); x.lineTo(1024, i * 256); x.stroke();
    }
    x.fillStyle = "rgba(30,40,52,0.8)";
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++)
      for (const [dx, dy] of [[18, 18], [238, 18], [18, 238], [238, 238]] as const) {
        x.beginPath(); x.arc(i * 256 + dx, j * 256 + dy, 7, 0, 7); x.fill();
      }
    x.strokeStyle = "rgba(255,255,255,0.20)"; x.lineCap = "round";
    for (let i = 0; i < 70; i++) {
      x.lineWidth = 2 + rnd(i) * 3;
      const a = rnd(i + 200) * 1024, b = rnd(i + 300) * 1024;
      x.beginPath(); x.moveTo(a, b); x.lineTo(a + 60 + rnd(i) * 140, b + 8 - rnd(i + 3) * 16); x.stroke();
    }
  }, true);
}
function wallTex(base: string, dark: string): THREE.Texture {
  return canvasTex(1024, 512, (x) => {
    x.fillStyle = base; x.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 60; i++) {
      x.fillStyle = i % 2 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.08)";
      x.beginPath(); x.ellipse(rnd(i) * 1024, rnd(i + 40) * 512, 80 + rnd(i + 9) * 200, 40 + rnd(i + 8) * 90, 0, 0, 7); x.fill();
    }
    x.strokeStyle = dark; x.lineWidth = 6;
    for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 256, 0); x.lineTo(i * 256, 512); x.stroke(); }
    x.beginPath(); x.moveTo(0, 256); x.lineTo(1024, 256); x.stroke();
    x.fillStyle = "rgba(20,30,36,0.55)";
    for (let i = 0; i < 4; i++) for (const dx of [16, 240]) for (const dy of [16, 240, 272, 496]) {
      x.beginPath(); x.arc(i * 256 + dx, dy, 6, 0, 7); x.fill();
    }
  }, true);
}
function tileTex(): THREE.Texture {
  return canvasTex(512, 512, (x) => {
    x.fillStyle = "#cfe0e2"; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      x.fillStyle = (i + j) % 2 ? "#b9d2d6" : "#e4efee";
      x.fillRect(i * 128 + 3, j * 128 + 3, 122, 122);
      x.fillStyle = "rgba(255,255,255,0.25)"; x.fillRect(i * 128 + 8, j * 128 + 8, 60, 18);
    }
  }, true);
}
function seaTex(): THREE.Texture {
  return canvasTex(1024, 1024, (x) => {
    x.fillStyle = "#1a6fb8"; x.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 80; i++) {
      x.fillStyle = ["rgba(20,90,160,0.4)", "rgba(70,170,220,0.32)", "rgba(160,225,250,0.25)"][i % 3];
      x.beginPath(); x.ellipse(rnd(i) * 1024, rnd(i + 40) * 1024, 110 + rnd(i + 8) * 260, 34 + rnd(i + 9) * 70, rnd(i) * 0.6 - 0.3, 0, 7); x.fill();
    }
    x.strokeStyle = "rgba(230,250,255,0.55)"; x.lineCap = "round";
    for (let i = 0; i < 130; i++) {
      x.lineWidth = 2.5 + rnd(i) * 3.5;
      const a = rnd(i + 200) * 900, b = rnd(i + 300) * 1024, len = 36 + rnd(i + 5) * 90;
      x.beginPath(); x.moveTo(a, b);
      x.quadraticCurveTo(a + len / 2, b - 7, a + len, b); x.stroke();
    }
  }, true);
}
function facePhotoTex(kumis: boolean): THREE.Texture {
  return canvasTex(256, 320, (x) => {
    x.fillStyle = "#dfe9ee"; x.fillRect(0, 0, 256, 320);
    x.fillStyle = "#ffffff"; x.strokeStyle = "#000"; x.lineWidth = 8;
    x.beginPath(); x.ellipse(128, 140, 78, 84, 0, 0, 7); x.fill(); x.stroke();
    x.fillStyle = "#ffffff";
    x.beginPath(); x.moveTo(52, 320); x.lineTo(78, 228); x.lineTo(178, 228); x.lineTo(204, 320); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = "#0e7c86"; x.beginPath(); x.moveTo(104, 232); x.lineTo(152, 232); x.lineTo(128, 300); x.closePath(); x.fill();
    x.fillStyle = "#000";
    x.beginPath(); x.ellipse(98, 138, 10, 15, 0, 0, 7); x.fill();
    x.beginPath(); x.ellipse(158, 138, 10, 15, 0, 0, 7); x.fill();
    x.lineWidth = 7; x.beginPath(); x.moveTo(76, 108); x.lineTo(118, 100); x.stroke();
    x.beginPath(); x.moveTo(180, 108); x.lineTo(138, 100); x.stroke();
    if (kumis) { x.fillStyle = "#2b2118"; x.beginPath(); x.ellipse(128, 182, 46, 13, 0, 0, 7); x.fill(); }
    else { x.lineWidth = 6; x.beginPath(); x.arc(128, 176, 26, 0.25, Math.PI - 0.25); x.stroke(); }
  });
}
function diplomaTex(): THREE.Texture {
  return canvasTex(640, 480, (x) => {
    x.fillStyle = "#f7ecd2"; x.fillRect(0, 0, 640, 480);
    x.strokeStyle = "#8a6d2f"; x.lineWidth = 10; x.strokeRect(20, 20, 600, 440);
    x.lineWidth = 3; x.strokeRect(42, 42, 556, 396);
    x.fillStyle = "#3a2c14"; x.textAlign = "center";
    x.font = "900 52px Georgia, serif"; x.fillText("IJAZAH DOKTER", 320, 105);
    x.font = "700 34px Georgia, serif"; x.fillText("Dr. Joseph Cyr", 320, 170);
    x.font = "400 26px Georgia, serif";
    x.fillText("telah lulus ilmu kedokteran", 320, 225);
    x.fillText("dengan kehormatan", 320, 265);
    // foto miring: bukti palsu
    x.save(); x.translate(118, 345); x.rotate(-0.21);
    x.fillStyle = "#ffffff"; x.strokeStyle = "#000"; x.lineWidth = 5;
    x.fillRect(-52, -66, 104, 132); x.strokeRect(-52, -66, 104, 132);
    x.beginPath(); x.ellipse(0, -14, 32, 36, 0, 0, 7); x.fill(); x.stroke();
    x.fillStyle = "#000";
    x.beginPath(); x.arc(-12, -16, 4.5, 0, 7); x.fill();
    x.beginPath(); x.arc(12, -16, 4.5, 0, 7); x.fill();
    x.fillStyle = "#2b2118"; x.beginPath(); x.ellipse(0, 4, 20, 6, 0, 0, 7); x.fill();
    x.restore();
    x.fillStyle = "#c2182e"; x.beginPath(); x.arc(520, 360, 52, 0, 7); x.fill();
    x.fillStyle = "#f7ecd2"; x.font = "900 30px Georgia, serif"; x.fillText("SAH", 520, 371);
    x.strokeStyle = "#3a2c14"; x.lineWidth = 4;
    x.beginPath(); x.moveTo(300, 385); x.quadraticCurveTo(360, 340, 420, 388); x.stroke();
  });
}
function newspaperTex(): THREE.Texture {
  return canvasTex(640, 800, (x) => {
    x.fillStyle = "#f4efe0"; x.fillRect(0, 0, 640, 800);
    x.strokeStyle = "#2b2118"; x.lineWidth = 8; x.strokeRect(14, 14, 612, 772);
    x.fillStyle = "#2b2118"; x.textAlign = "center";
    x.font = "900 64px Georgia, serif"; x.fillText("HARIAN PAGI", 320, 82);
    x.fillRect(40, 104, 560, 6);
    x.font = "900 84px Georgia, serif";
    x.fillText("DOKTER", 320, 196); x.fillText("PAHLAWAN", 320, 284);
    // foto besar Demara
    x.save(); x.translate(320, 500);
    x.fillStyle = "#dfe9ee"; x.strokeStyle = "#000"; x.lineWidth = 7;
    x.fillRect(-170, -150, 340, 300); x.strokeRect(-170, -150, 340, 300);
    x.fillStyle = "#ffffff";
    x.beginPath(); x.ellipse(0, -30, 92, 98, 0, 0, 7); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(-96, 150); x.lineTo(-62, 62); x.lineTo(62, 62); x.lineTo(96, 150); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = "#0e7c86"; x.beginPath(); x.moveTo(-30, 66); x.lineTo(30, 66); x.lineTo(0, 140); x.closePath(); x.fill();
    x.fillStyle = "#000";
    x.beginPath(); x.ellipse(-36, -34, 12, 18, 0, 0, 7); x.fill();
    x.beginPath(); x.ellipse(36, -34, 12, 18, 0, 0, 7); x.fill();
    x.fillStyle = "#2b2118"; x.beginPath(); x.ellipse(0, 16, 54, 15, 0, 0, 7); x.fill();
    x.restore();
    x.fillStyle = "rgba(43,33,24,0.75)";
    for (let i = 0; i < 4; i++) x.fillRect(60, 678 + i * 26, 520 - (i % 2) * 90, 11);
  });
}
function bookPageTex(): THREE.Texture {
  return canvasTex(512, 640, (x) => {
    x.fillStyle = "#fbf3dc"; x.fillRect(0, 0, 512, 640);
    x.fillStyle = "#7d2e1e"; x.textAlign = "center";
    x.font = "900 44px Georgia, serif"; x.fillText("BEDAH", 256, 66);
    // gambar anatomi sederhana: lingkaran organ + garis
    x.strokeStyle = "#7d2e1e"; x.lineWidth = 6;
    x.beginPath(); x.ellipse(256, 235, 105, 135, 0, 0, 7); x.stroke();
    x.fillStyle = "#e54826"; x.beginPath(); x.ellipse(256, 215, 48, 58, 0.3, 0, 7); x.fill();
    x.strokeStyle = "#1663ff"; x.lineWidth = 7;
    x.beginPath(); x.moveTo(256, 160); x.quadraticCurveTo(180, 240, 205, 340); x.stroke();
    x.beginPath(); x.moveTo(256, 160); x.quadraticCurveTo(332, 240, 307, 340); x.stroke();
    x.fillStyle = "rgba(58,44,20,0.8)";
    for (let i = 0; i < 7; i++) x.fillRect(60, 420 + i * 30, 392 - (i % 3) * 70, 12);
  });
}
const MAT = {
  deck: std({ map: (() => { const t = deckTex(); t.repeat.set(6, 20); return t; })() }),
  hull: std({ map: wallTex("#4a5a6a", "rgba(20,30,40,0.7)") }),
  super: std({ map: wallTex("#8fa3b0", "rgba(50,70,85,0.65)") }),
  superDark: std({ map: wallTex("#5d7282", "rgba(30,45,58,0.7)") }),
  tealWall: std({ map: wallTex("#3f7d84", "rgba(18,50,55,0.7)") }),
  creamWall: std({ map: wallTex("#e8d9b8", "rgba(140,110,70,0.55)") }),
  tile: std({ map: (() => { const t = tileTex(); t.repeat.set(5, 5); return t; })() }),
  sea: std({ map: (() => { const t = seaTex(); t.repeat.set(26, 26); return t; })(), roughness: 0.55 }),
  wood: std({ map: woodTex("#a96a38", "#5d3a1a") }),
  woodDark: std({ map: woodTex("#7d4c24", "#472a10") }),
  woodPale: std({ map: woodTex("#d9b47e", "#96703e") }),
  iron: std({ color: "#3a3f4a", roughness: 0.5, metalness: 0.55 }),
  steel: std({ color: "#aebac4", roughness: 0.38, metalness: 0.65 }),
  red: std({ color: "#c23a22" }),
  white: std({ color: "#f7f9fa" }),
  cream: std({ color: "#f3e2b8" }),
  dark: std({ color: "#20242e" }),
  glass: std({ color: "#9fd4e8", emissive: "#3a6a7a", emissiveIntensity: 0.4 }),
  lampGlow: std({ color: "#fff3c4", emissive: "#ffdf8a", emissiveIntensity: 2.4 }),
};
function signPlane(text: string, w: number, bg: string, fg: string): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.25), std({ map: signTex(text, bg, fg) }));
  m.castShadow = false; return m;
}
function clouds(n: number, yBase: number, spread: number, tint = "#ffffff"): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const cloud = new THREE.Group();
    const cm = std({ color: tint, emissive: "#dfeaf5", emissiveIntensity: 0.5 });
    const cm2 = std({ color: "#c9d9ee", emissive: "#aebfd8", emissiveIntensity: 0.38 });
    for (let j = 0; j < 5; j++) {
      const puff = sph(1.8 + rnd(i * 7 + j) * 2.6, j % 2 ? cm2 : cm, j * 2.4 - 4.8 + rnd(j + i) * 1.6, rnd(j * 3 + i) * 1.0, rnd(j + i * 2) * 1.8);
      puff.scale.y = 0.52; puff.castShadow = false; cloud.add(puff);
    }
    cloud.position.set(-spread + rnd(i + 20) * spread * 2, yBase + rnd(i + 30) * 12, -70 + rnd(i + 40) * 55);
    g.add(cloud);
  }
  return g;
}
function skySea(sunset = false): THREE.Group {
  const g = new THREE.Group();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(220, 28, 16),
    new THREE.MeshBasicMaterial({ map: sunset ? canvasTex(1024, 512, (x) => {
      const gr = x.createLinearGradient(0, 0, 0, 512);
      gr.addColorStop(0, "#3a3f7d"); gr.addColorStop(0.42, "#b8546e");
      gr.addColorStop(0.72, "#ff9a4e"); gr.addColorStop(1, "#ffd98a");
      x.fillStyle = gr; x.fillRect(0, 0, 1024, 512);
    }) : skyTex(), side: THREE.BackSide, toneMapped: false, fog: false }));
  sky.position.y = 10; g.add(sky);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(460, 460), MAT.sea);
  sea.rotation.x = -Math.PI / 2; sea.position.y = -3.2; sea.receiveShadow = true; g.add(sea);
  if (sunset) {
    const sunDisc = sph(7, flat("#ffd98a"), -55, 9, -150);
    sunDisc.castShadow = false; g.add(sunDisc);
    const glow = sph(11, std({ color: "#ffb36b", transparent: true, opacity: 0.35, emissive: "#ff9a4e", emissiveIntensity: 1.2 }), -55, 9, -152);
    glow.castShadow = false; g.add(glow);
  }
  g.add(clouds(14, 30, 95, sunset ? "#ffb8a0" : "#ffffff"));
  // kapal jauh berkabut di horizon (skala dunia)
  for (const [sx, sz, ss] of [[-78, -120, 1], [66, -135, 1.3], [105, -70, 0.8]] as const) {
    const far = new THREE.Group();
    const hull = box(34 * ss, 4.5 * ss, 6 * ss, std({ color: "#7d94a8" }), 0, 0, 0); far.add(hull);
    far.add(box(10 * ss, 7 * ss, 5 * ss, std({ color: "#93a9bc" }), -4 * ss, 5.5 * ss, 0));
    far.add(cyl(1.4 * ss, 1.6 * ss, 9 * ss, std({ color: "#7d94a8" }), 5 * ss, 7 * ss, 0, 12));
    far.position.set(sx, -1.2, sz); far.rotation.y = 0.35;
    g.add(far);
  }
  return g;
}

// ---------- KAPAL PERANG RAKSASA: dek ±100 m, landmark 5-14x karakter ----------
function turret(x: number, z: number, yaw: number): THREE.Group {
  const g = new THREE.Group();
  g.add(cyl(2.6, 2.9, 1.5, MAT.superDark, 0, 0.75, 0, 22));
  const dome = sph(2.45, MAT.super, 0, 1.55, 0); dome.scale.set(1, 0.62, 1.15); g.add(dome);
  for (const dx of [-0.85, 0.85]) {
    const barrel = cyl(0.21, 0.30, 9.5, MAT.iron, dx, 2.15, 5.4, 14);
    barrel.rotation.x = Math.PI / 2 - 0.10; g.add(barrel);
    g.add(cyl(0.34, 0.34, 1.1, MAT.dark, dx, 2.62, 9.9, 14)).children;
    const muzzle = g.children[g.children.length - 1] as THREE.Mesh;
    muzzle.rotation.x = Math.PI / 2 - 0.10;
  }
  g.position.set(x, 0, z); g.rotation.y = yaw;
  return g;
}
function lifeboat(x: number, y: number, z: number): THREE.Group {
  const g = new THREE.Group();
  const hull = sph(1, MAT.white, 0, 0, 0); hull.scale.set(1.05, 0.55, 3.4); g.add(hull);
  const stripe = sph(1.01, MAT.red, 0, 0.16, 0); stripe.scale.set(1.05, 0.30, 3.4); g.add(stripe);
  for (const dz of [-2.6, 2.6]) {
    g.add(cyl(0.07, 0.07, 2.6, MAT.iron, 0, 1.5, dz, 8));
    g.add(tube([V3(0, 2.8, dz), V3(0, 1.2, dz * 0.82)], 0.03, MAT.iron));
  }
  g.position.set(x, y, z);
  return g;
}
function crate(x: number, z: number, s = 1, y = 0): THREE.Group {
  const g = new THREE.Group();
  g.add(box(1.15 * s, 1.15 * s, 1.15 * s, MAT.woodPale, 0, 0.58 * s, 0));
  for (const dy of [0.12, 1.04]) g.add(box(1.22 * s, 0.14 * s, 1.22 * s, MAT.woodDark, 0, dy * s, 0));
  g.position.set(x, y, z); g.rotation.y = rnd(x * 3 + z) * 0.7;
  return g;
}
function shipDeck(t: number): THREE.Group {
  const g = new THREE.Group();
  g.add(skySea(false));
  // dek utama panjang: foreground z=26 sampai menara z=-46, lebar 30
  const deck = box(30, 1.2, 104, MAT.deck, 0, -0.6, -12); g.add(deck);
  for (const sx of [-1, 1]) { // lambung menjulang sisi + pagar
    const hullSide = box(1.4, 7.5, 104, MAT.hull, sx * 15.2, -3.4, -12); g.add(hullSide);
    g.add(box(0.5, 0.35, 104, MAT.red, sx * 15.0, 0.18, -12));
    for (let i = 0; i < 34; i++) g.add(cyl(0.055, 0.055, 1.15, MAT.steel, sx * 14.4, 0.58, 36 - i * 2.9, 8));
    for (const ry of [1.16, 0.68]) {
      const rail = cyl(0.045, 0.045, 100, MAT.steel, sx * 14.4, ry, -12, 8);
      rail.rotation.x = Math.PI / 2; g.add(rail);
    }
    // lubang meriam kecil + jendela lambung berderet receding
    for (let i = 0; i < 16; i++) {
      const ph = cyl(0.42, 0.42, 0.2, MAT.glass, sx * 15.95, -1.6, 30 - i * 5.6, 16);
      ph.rotation.z = Math.PI / 2; g.add(ph);
    }
  }
  // haluan meruncing jauh depan + jangkar raksasa
  const bow = box(20, 1.2, 26, MAT.deck, 0, -0.6, 52); bow.rotation.y = 0.0; g.add(bow);
  const bowTip = cyl(0.4, 9.5, 1.2, MAT.deck, 0, -0.6, 66, 4); bowTip.rotation.y = Math.PI / 4; g.add(bowTip);
  // MENARA KOMANDO raksasa ±15 m (8x karakter) berlapis
  const tower = new THREE.Group();
  tower.add(box(19, 5.5, 13, MAT.super, 0, 2.75, 0));
  tower.add(box(16, 4.6, 11, MAT.superDark, 0, 7.8, -0.5));
  tower.add(box(13.5, 4.2, 9.5, MAT.super, 0, 12.2, -0.8));
  tower.add(box(15.5, 0.7, 11, MAT.dark, 0, 14.6, -0.8)); // atap anjungan
  for (let i = 0; i < 7; i++) // jendela anjungan menyala
    tower.add(box(1.55, 1.5, 0.18, MAT.glass, -5.4 + i * 1.8, 12.9, 4.05));
  for (let lvl = 0; lvl < 3; lvl++) for (let i = 0; i < 8; i++) {
    const tw = cyl(0.34, 0.34, 0.16, MAT.glass, -7 + i * 2, 2.6 + lvl * 4.6, 6.55 - lvl * 0.9, 14);
    tw.rotation.x = Math.PI / 2; tower.add(tw);
  }
  const towerSign = signPlane("HMS PAHLAWAN", 11, "#14264d", "#ffd98a");
  towerSign.position.set(0, 9.6, 5.15); tower.add(towerSign);
  // sayap anjungan + lampu sinyal
  for (const sx of [-1, 1]) {
    tower.add(box(4.5, 0.4, 5.5, MAT.superDark, sx * 8.6, 11.2, 1.5));
    tower.add(sph(0.30, sx < 0 ? flat("#f52a1c") : flat("#14b84a"), sx * 10.6, 11.9, 3.6));
  }
  tower.position.set(0, 0, -40); g.add(tower);
  // CEROBONG raksasa ±19 m (10x) + asap mengepul bergerak
  for (const [fx, fz] of [[5.5, -56], [-5.5, -56]] as const) {
    g.add(cyl(2.5, 3.0, 19, MAT.superDark, fx, 9.5, fz, 24));
    g.add(cyl(2.62, 2.62, 2.4, MAT.red, fx, 17.6, fz, 24));
    g.add(cyl(2.62, 2.62, 0.9, MAT.dark, fx, 19.2, fz, 24));
    for (let i = 0; i < 7; i++) {
      const u = (t * 0.16 + i / 7 + (fx > 0 ? 0.4 : 0)) % 1;
      const puff = sph(1.1 + u * 3.2, std({ color: "#ffffff", transparent: true, opacity: 0.75 - u * 0.55 }),
        fx - u * 9, 20.2 + u * 7.5, fz - u * 3);
      puff.castShadow = false; g.add(puff);
    }
  }
  // TIANG BENDERA ±27 m (14,5x) + bendera berkibar + tali rigging
  g.add(cyl(0.22, 0.42, 27, MAT.woodDark, 0, 13.5, -27, 12));
  g.add(cyl(0.09, 0.09, 9, MAT.woodDark, 0, 21.5, -27, 8)).children;
  const yard = g.children[g.children.length - 1] as THREE.Mesh; yard.rotation.z = Math.PI / 2;
  const flagWave = Math.sin(t * 6.5) * 0.16;
  for (let i = 0; i < 4; i++) {
    const seg = box(1.05, 1.5, 0.07, i % 2 ? MAT.white : MAT.red,
      0.55 + i * 1.02, 25.6 + Math.sin(t * 6.5 - i * 0.9) * 0.22, -27);
    seg.rotation.y = flagWave * (i + 1) * 0.55; seg.castShadow = false; g.add(seg);
  }
  for (const [rx, rz] of [[-14, 6], [14, 6], [-13, -34], [13, -34], [0, 58]] as const)
    g.add(tube([V3(0, 26.4, -27), V3(rx * 0.55, 13, (rz - 27) / 2), V3(rx, 1.2, rz)], 0.035, MAT.dark));
  // MERIAM turret foreground + midground (laras 9,5 m ≈ 5x)
  g.add(turret(-8.6, 15, 0.5)); g.add(turret(8.6, 15, -0.5));
  g.add(turret(0, 30, 0)); g.add(turret(-9.5, -18, 2.6)); g.add(turret(9.5, -18, -2.6));
  // sekoci, ventilator, peti, tong, gulungan tali, tiang lampu dek
  g.add(lifeboat(-12.6, 4.6, -8)); g.add(lifeboat(12.6, 4.6, -8));
  g.add(lifeboat(-12.6, 4.6, -20)); g.add(lifeboat(12.6, 4.6, -20));
  for (const [vx, vz] of [[-12.2, 2], [12.2, 2], [-12.2, -28], [12.2, -28], [-7.2, 24], [7.2, 24]] as const) {
    g.add(cyl(0.42, 0.5, 2.6, MAT.super, vx, 1.3, vz, 14));
    const mouth = sph(0.72, MAT.red, vx, 2.85, vz); mouth.scale.set(1, 0.8, 1); g.add(mouth);
  }
  g.add(crate(-11.7, 8, 1.3)); g.add(crate(-11.7, 8, 1.0, 1.5)); g.add(crate(11.8, 6, 1.2));
  g.add(crate(-5.5, -31, 1.4)); g.add(crate(6.2, -31.5, 1.1)); g.add(crate(11.8, -14, 1.3));
  for (const [bx, bz] of [[-12.1, -2], [12.2, 10], [-7.5, 25], [7.8, -24]] as const) {
    g.add(cyl(0.46, 0.42, 1.15, MAT.wood, bx, 0.58, bz, 14));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.04, 8, 22), MAT.iron);
    ring.rotation.x = Math.PI / 2; ring.position.set(bx, 0.85, bz); g.add(ring);
  }
  for (const [lx, lz] of [[-14.0, 18], [14.0, 18], [-14.0, -12], [14.0, -12], [-14.0, -32], [14.0, -32]] as const) {
    g.add(cyl(0.09, 0.12, 4.6, MAT.iron, lx, 2.3, lz, 10));
    g.add(sph(0.34, MAT.lampGlow, lx, 4.85, lz));
    g.add(cyl(0.05, 0.5, 0.4, MAT.dark, lx, 5.3, lz, 12));
  }
  // palka + tangga turun + papan DR. CYR di dekat gangway
  g.add(box(7, 0.14, 10, MAT.superDark, 0, 0.07, -6));
  for (let i = 0; i < 6; i++) g.add(box(7.2, 0.07, 0.5, MAT.woodDark, 0, 0.17, -10.2 + i * 1.7));
  return g;
}
function gangway(): THREE.Group {
  // tangga naik dari dermaga ke dek, papan DR. CYR besar
  const g = new THREE.Group();
  const ramp = box(3.2, 0.35, 17, MAT.wood, 0, 2.6, 0);
  ramp.rotation.x = 0.30; g.add(ramp);
  for (let i = 0; i < 12; i++) {
    const u = i / 11;
    g.add(box(3.3, 0.14, 0.55, MAT.woodDark, 0, 0.35 + u * 4.9, 7.6 - u * 15.2));
  }
  for (const sx of [-1, 1]) {
    g.add(tube([V3(sx * 1.65, 1.5, 8.2), V3(sx * 1.65, 4.0, 0), V3(sx * 1.65, 6.5, -8.2)], 0.06, MAT.steel));
    for (let i = 0; i < 6; i++) {
      const u = i / 5;
      g.add(cyl(0.05, 0.05, 1.15, MAT.steel, sx * 1.65, 0.9 + u * 4.9, 7.8 - u * 15.6, 8));
    }
  }
  const board = box(4.6, 3.1, 0.25, MAT.woodDark, 3.6, 2.2, 6.4);
  board.rotation.y = -0.35; g.add(board);
  const sign = signPlane("DR. CYR", 4.2, "#14264d", "#ffffff");
  sign.position.set(3.42, 2.75, 6.58); sign.rotation.y = -0.35; g.add(sign);
  const sign2 = signPlane("DOKTER KAPAL", 4.2, "#ffffff", "#14264d");
  sign2.position.set(3.50, 1.62, 6.52); sign2.rotation.y = -0.35; g.add(sign2);
  g.add(cyl(0.14, 0.18, 2.4, MAT.woodDark, 2.2, 0.6, 7.6, 10));
  g.add(cyl(0.14, 0.18, 2.4, MAT.woodDark, 5.0, 0.6, 5.2, 10));
  return g;
}

// ---------- interior berlapis kedalaman (operasi/kabin/bangsal) ----------
function porthole(x: number, y: number, z: number, r = 0.62): THREE.Group {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.11, 10, 28), MAT.steel);
  ring.position.set(x, y, z); g.add(ring);
  const glass = cyl(r, r, 0.08, MAT.glass, x, y, z, 24);
  glass.rotation.x = Math.PI / 2; g.add(glass);
  return g;
}

function opRoom(t: number, lampOn: number): THREE.Group {
  // SKALA DUA LAPIS v2: interior manusia — plafon 3,2 m (1,7x karakter 1,89 m),
  // pintu 2,3 m (1,22x), meja operasi panjang 2,2 m (1,16x) permukaan 1,42 m.
  const g = new THREE.Group();
  g.add(box(11, 0.3, 10, MAT.tile, 0, -0.15, 0));
  g.add(box(11, 3.1, 0.4, MAT.tealWall, 0, 1.55, -4.6));
  for (const sx of [-1, 1]) g.add(box(0.4, 3.1, 10, MAT.tealWall, sx * 5.3, 1.55, 0));
  g.add(box(11, 0.22, 10, MAT.white, 0, 3.22, 0));
  for (let i = 0; i < 4; i++) g.add(porthole(-3.9 + i * 2.6, 2.25, -4.35, 0.42));
  const crossSign = box(1.1, 1.1, 0.14, MAT.white, -4.35, 1.85, -4.35); g.add(crossSign);
  g.add(box(0.28, 0.85, 0.08, MAT.red, -4.35, 1.85, -4.25));
  g.add(box(0.85, 0.28, 0.08, MAT.red, -4.35, 1.85, -4.25));
  const opSign = signPlane("RUANG OPERASI", 3.4, "#0e4a52", "#ffffff");
  opSign.position.set(1.9, 2.72, -4.35); g.add(opSign);
  for (const cx of [-2.7, 4.0]) { // lemari obat setinggi orang
    g.add(box(1.7, 2.4, 0.55, MAT.white, cx, 1.2, -4.25));
    g.add(box(1.45, 1.9, 0.1, MAT.glass, cx, 1.35, -3.95));
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++)
      g.add(cyl(0.075, 0.075, 0.34, std({ color: ["#e54826", "#1663ff", "#14b84a", "#ffcf00", "#ff4f9a"][(r + i) % 5] }),
        cx - 0.5 + i * 0.34, 0.75 + r * 0.62, -4.02, 10));
  }
  // meja operasi skala pasien: panjang 2,2 lebar 1,05 permukaan 1,42
  g.add(box(1.05, 0.18, 2.2, MAT.steel, 0, 1.16, 0));
  g.add(box(0.95, 0.16, 2.05, std({ color: "#7fd4c9" }), 0, 1.33, 0));
  g.add(box(0.65, 0.18, 0.45, MAT.white, 0, 1.48, -0.82));
  for (const [lx, lz] of [[-0.42, -0.92], [0.42, -0.92], [-0.42, 0.92], [0.42, 0.92]] as const)
    g.add(cyl(0.055, 0.07, 1.1, MAT.iron, lx, 0.55, lz, 10));
  // lampu operasi dari plafon rendah, kepala di atas meja
  g.add(cyl(0.07, 0.07, 0.65, MAT.iron, 0, 2.95, -0.2, 10));
  const arm = cyl(0.055, 0.055, 1.15, MAT.iron, 0, 2.72, -0.05, 8);
  arm.rotation.x = 0.55; g.add(arm);
  g.add(cyl(0.85, 0.62, 0.34, MAT.white, 0, 2.55, 0.1, 28));
  g.add(cyl(0.72, 0.72, 0.08, lampOn > 0.5 ? MAT.lampGlow : std({ color: "#8a97a3" }), 0, 2.38, 0.1, 28));
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    g.add(sph(0.11, lampOn > 0.5 ? MAT.lampGlow : MAT.steel, Math.cos(a) * 0.45, 2.34, 0.1 + Math.sin(a) * 0.45));
  }
  if (lampOn > 0.03) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.35, 1.05, 28, 1, true),
      new THREE.MeshBasicMaterial({ color: "#ffeeb8", transparent: true, opacity: 0.16 * lampOn, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
    cone.position.set(0, 1.92, 0.1); cone.castShadow = false; g.add(cone);
    const pool = cyl(1.15, 1.15, 0.03, std({ color: "#fff3c4", transparent: true, opacity: 0.35 * lampOn, emissive: "#ffdf8a", emissiveIntensity: 0.9 }), 0, 1.44, 0.1, 28);
    pool.castShadow = false; g.add(pool);
  }
  g.add(box(1.05, 0.08, 0.65, MAT.steel, 1.85, 1.12, -0.7)); // meja instrumen
  for (const [lx, lz] of [[1.42, -0.95], [2.28, -0.95], [1.42, -0.45], [2.28, -0.45]] as const)
    g.add(cyl(0.035, 0.035, 1.1, MAT.iron, lx, 0.55, lz, 8));
  for (let i = 0; i < 5; i++) {
    const tool = box(0.06, 0.04, 0.42, MAT.steel, 1.55 + i * 0.16, 1.19, -0.7);
    tool.rotation.y = (i - 2) * 0.22; g.add(tool);
  }
  g.add(cyl(0.035, 0.035, 2.05, MAT.steel, -1.55, 1.03, -1.15, 8)); // tiang infus
  g.add(box(0.32, 0.46, 0.11, std({ color: "#ffe9ec", transparent: true, opacity: 0.9 }), -1.55, 1.85, -1.15));
  g.add(tube([V3(-1.55, 1.65, -1.15), V3(-1.0, 1.45, -1.0), V3(-0.45, 1.5, -0.85)], 0.018, MAT.white));
  // wastafel cuci tangan skala orang, kiri depan
  g.add(box(1.5, 0.82, 0.72, MAT.white, -3.7, 0.41, 2.2));
  g.add(box(1.3, 0.14, 0.58, MAT.steel, -3.7, 0.9, 2.2));
  g.add(tube([V3(-3.7, 0.95, 1.95), V3(-3.7, 1.52, 1.95), V3(-3.7, 1.52, 2.22)], 0.045, MAT.steel));
  g.add(sph(0.08, MAT.red, -3.42, 1.32, 1.95));
  // pintu ayun 2,3 m + jendela buram
  g.add(box(1.25, 2.3, 0.16, MAT.superDark, 2.9, 1.15, -4.38));
  const doorWin = cyl(0.3, 0.3, 0.08, MAT.glass, 2.9, 1.65, -4.28, 20);
  doorWin.rotation.x = Math.PI / 2; g.add(doorWin);
  g.add(crate(4.55, 2.4, 0.75)); g.add(crate(-4.7, -2.6, 0.7));
  g.add(cyl(0.27, 0.22, 0.5, MAT.steel, 2.7, 0.25, 2.0, 14));
  g.add(cyl(0.17, 0.2, 3.2, MAT.superDark, -4.95, 1.6, 3.6, 12)); // foreground tepi
  g.add(tube([V3(5.0, 3.0, 3.2), V3(4.7, 1.9, 3.7), V3(5.0, 0.9, 3.3)], 0.08, MAT.red));
  return g;
}

function cabin(t: number): THREE.Group {
  // kabin sempit manusia: plafon 3,2 m, ranjang panjang 2,2 m, rak 2,6 m
  const g = new THREE.Group();
  g.add(box(8.4, 0.3, 9, MAT.wood, 0, -0.15, 0));
  g.add(box(8.4, 3.1, 0.4, MAT.woodPale, 0, 1.55, -3.7));
  for (const sx of [-1, 1]) g.add(box(0.4, 3.1, 9, MAT.woodPale, sx * 4.0, 1.55, 0));
  g.add(box(8.4, 0.22, 9, MAT.woodPale, 0, 3.22, 0));
  g.add(porthole(2.5, 2.2, -3.45, 0.45));
  g.add(porthole(-3.1, 2.2, -3.45, 0.38));
  const frame = box(1.75, 1.35, 0.12, MAT.woodDark, -1.15, 2.0, -3.46); g.add(frame);
  const dip = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.16), std({ map: diplomaTex() }));
  dip.position.set(-1.15, 2.0, -3.38); g.add(dip);
  for (const rx of [-3.45, 3.45]) { // rak buku setinggi orang lebih sedikit
    g.add(box(0.85, 2.6, 3.6, MAT.woodDark, rx, 1.3, -1.2));
    for (let shelf = 0; shelf < 4; shelf++) {
      g.add(box(0.1, 0.08, 3.4, MAT.woodPale, rx + (rx < 0 ? 0.46 : -0.46), 0.42 + shelf * 0.62, -1.2));
      for (let i = 0; i < 8; i++)
        g.add(box(0.2, 0.44 + rnd(shelf * 13 + i + rx) * 0.14, 0.17,
          std({ color: ["#7d2e1e", "#14264d", "#0e7c86", "#c9962e", "#5d4630", "#7b3fa0"][(shelf + i) % 6] }),
          rx + (rx < 0 ? 0.46 : -0.46), 0.68 + shelf * 0.62, -2.65 + i * 0.4));
    }
  }
  g.add(box(2.6, 0.16, 1.4, MAT.woodDark, 0, 1.18, 0.9)); // meja baca
  for (const [lx, lz] of [[-1.15, 0.35], [1.15, 0.35], [-1.15, 1.45], [1.15, 1.45]] as const)
    g.add(box(0.13, 1.18, 0.13, MAT.woodDark, lx, 0.59, lz));
  g.add(cyl(0.04, 0.06, 0.72, MAT.iron, -1.0, 1.62, 0.55, 10));
  g.add(cyl(0.22, 0.36, 0.36, std({ color: "#1e7a4a", emissive: "#0e4a2a", emissiveIntensity: 0.7 }), -1.0, 2.08, 0.55, 18));
  g.add(sph(0.13, MAT.lampGlow, -1.0, 1.95, 0.55));
  for (let i = 0; i < 4; i++) {
    const bk = box(0.68 - i * 0.05, 0.14, 0.92 - i * 0.05,
      std({ color: ["#7d2e1e", "#14264d", "#0e7c86", "#5d4630"][i] }), 1.62, 1.33 + i * 0.15, 1.0);
    bk.rotation.y = (i - 1.5) * 0.16; g.add(bk);
  }
  // ranjang tingkat kanan: kasur 2,2 x 1,0
  g.add(box(1.05, 0.22, 2.25, MAT.woodDark, 3.15, 0.55, 2.7));
  g.add(box(0.95, 0.2, 2.15, std({ color: "#3a6ea8" }), 3.15, 0.76, 2.7));
  g.add(box(0.65, 0.18, 0.45, MAT.white, 3.15, 0.92, 1.85));
  g.add(box(1.0, 0.18, 2.25, MAT.woodDark, 3.15, 1.95, 2.7));
  g.add(box(0.9, 0.17, 2.15, std({ color: "#c23a22" }), 3.15, 2.12, 2.7));
  for (const [lx, lz] of [[2.7, 1.7], [3.6, 1.7], [2.7, 3.7], [3.6, 3.7]] as const)
    g.add(cyl(0.045, 0.045, 2.05, MAT.woodDark, lx, 1.02, lz, 8));
  g.add(box(0.95, 0.55, 0.45, std({ color: "#8a5a33" }), -2.9, 0.28, 2.9)); // koper
  g.add(box(0.98, 0.1, 0.48, MAT.woodDark, -2.9, 0.58, 2.9));
  const clock = cyl(0.34, 0.34, 0.1, MAT.white, 2.5, 2.78, -3.45, 24);
  clock.rotation.x = Math.PI / 2; g.add(clock);
  const handH = box(0.045, 0.24, 0.04, MAT.dark, 2.5, 2.84, -3.38);
  handH.rotation.z = -2.4 + t * 0.05; g.add(handH);
  const handM = box(0.035, 0.3, 0.04, MAT.dark, 2.5, 2.85, -3.37);
  handM.rotation.z = 0.7 + t * 0.6; g.add(handM);
  return g;
}

function bedUnit(x: number, z: number, blanket: string): THREE.Group {
  // kasur manusia: panjang 2,2 m (1,16x karakter), lebar 1,0 m pas badan
  const g = new THREE.Group();
  g.add(box(1.0, 0.2, 2.2, MAT.white, 0, 0.68, 0));
  g.add(box(0.94, 0.18, 1.55, std({ color: blanket }), 0, 0.84, 0.28));
  g.add(box(0.68, 0.18, 0.44, MAT.white, 0, 0.88, -0.82));
  g.add(box(1.0, 1.15, 0.1, MAT.steel, 0, 0.72, -1.12));
  g.add(box(1.0, 0.8, 0.1, MAT.steel, 0, 0.55, 1.12));
  for (const [lx, lz] of [[-0.42, -1.0], [0.42, -1.0], [-0.42, 1.0], [0.42, 1.0]] as const)
    g.add(cyl(0.04, 0.04, 0.62, MAT.iron, lx, 0.31, lz, 8));
  g.position.set(x, 0, z);
  return g;
}

function ward(): THREE.Group {
  // bangsal panjang tetapi plafon manusia 3,2 m; kasur bedUnit 2,2 m
  const g = new THREE.Group();
  g.add(box(10.5, 0.3, 30, MAT.tile, 0, -0.15, -6));
  g.add(box(10.5, 3.1, 0.4, MAT.tealWall, 0, 1.55, -20.5));
  for (const sx of [-1, 1]) g.add(box(0.4, 3.1, 30, MAT.tealWall, sx * 5.05, 1.55, -6));
  g.add(box(10.5, 0.3, 30, MAT.white, 0, 3.22, -6));
  for (let i = 0; i < 6; i++) {
    for (const sx of [-1, 1]) {
      g.add(box(0.12, 1.55, 1.5, MAT.glass, sx * 4.85, 1.95, 4.5 - i * 4.2));
      g.add(box(0.16, 1.65, 0.14, MAT.white, sx * 4.82, 1.95, 4.5 - i * 4.2));
    }
    g.add(cyl(0.04, 0.04, 0.55, MAT.iron, 0, 2.85, 4.5 - i * 4.2, 8));
    g.add(sph(0.24, MAT.lampGlow, 0, 2.52, 4.5 - i * 4.2));
  }
  const wardSign = signPlane("BANGSAL PASIEN", 4.6, "#0e4a52", "#ffffff");
  wardSign.position.set(0, 2.68, -20.2); g.add(wardSign);
  for (let i = 0; i < 8; i++) {
    g.add(bedUnit(-3.3, 4 - i * 3.0, ["#3a6ea8", "#7fd4c9", "#e8a0b8", "#5b8fc9"][i % 4]));
    g.add(bedUnit(3.3, 4 - i * 3.0, ["#5b8fc9", "#e8a0b8", "#3a6ea8", "#7fd4c9"][i % 4]));
    g.add(box(0.55, 0.72, 0.45, MAT.white, -4.55, 0.36, 2.9 - i * 3.0));
    g.add(box(0.55, 0.72, 0.45, MAT.white, 4.55, 0.36, 2.9 - i * 3.0));
  }
  return g;
}
function crane(x: number, z: number, yaw: number): THREE.Group {
  const g = new THREE.Group();
  for (const [lx, lz] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]] as const)
    g.add(cyl(0.28, 0.36, 17, MAT.iron, lx, 8.5, lz, 10));
  g.add(box(6.4, 1.1, 6.4, MAT.superDark, 0, 17.4, 0));
  const jib = box(0.7, 0.7, 21, MAT.red, 0, 19.6, 7.5);
  jib.rotation.x = -0.16; g.add(jib);
  g.add(box(4.2, 3.2, 4.2, MAT.cream, 0, 15.2, -1));
  g.add(box(3.4, 1.6, 0.16, MAT.glass, 0, 15.8, 1.15));
  g.add(tube([V3(0, 21.2, 15.5), V3(0, 12.5, 15.5)], 0.045, MAT.dark));
  g.add(crate(0, 15.5, 1.9, 10.2));
  g.position.set(x, 0, z); g.rotation.y = yaw;
  return g;
}
function port(t: number): THREE.Group {
  const g = new THREE.Group();
  g.add(skySea(false));
  const quayTex = deckTex(); quayTex.repeat.set(10, 8);
  const quay = box(90, 1.6, 46, std({ map: quayTex }), 0, -0.8, 6); g.add(quay);
  // lambung kapal raksasa menjulang di belakang dermaga (±16 m)
  const hull = box(95, 15, 7, MAT.hull, 0, 4.2, -24); g.add(hull);
  g.add(box(95, 1.4, 7.6, MAT.red, 0, -2.6, -24));
  g.add(box(60, 6.5, 6, MAT.super, -6, 14.8, -24.5));
  for (let i = 0; i < 18; i++) {
    const ph = cyl(0.55, 0.55, 0.18, MAT.glass, -42 + i * 4.9, 7.8, -20.4, 18);
    ph.rotation.x = Math.PI / 2; g.add(ph);
    const ph2 = cyl(0.45, 0.45, 0.18, MAT.glass, -42 + i * 4.9, 3.4, -20.4, 18);
    ph2.rotation.x = Math.PI / 2; g.add(ph2);
  }
  const shipName = signPlane("HMS PAHLAWAN", 20, "#14264d", "#ffd98a");
  shipName.position.set(14, 11.6, -20.35); g.add(shipName);
  g.add(cyl(2.4, 2.9, 13, MAT.superDark, 22, 20, -25, 22));
  g.add(cyl(2.5, 2.5, 2.0, MAT.red, 22, 25.6, -25, 22));
  g.add(cyl(0.2, 0.4, 24, MAT.woodDark, -26, 21, -25, 12));
  // derek raksasa + gudang pelabuhan + tumpukan peti receding
  g.add(crane(-19, -8, 0.25)); g.add(crane(21, -10, -0.3)); g.add(crane(38, 2, -0.7));
  for (const [wx, wz, ww, wh, label] of [[-30, 16, 20, 11, "GUDANG 1"], [30, 18, 22, 12, "GUDANG 2"], [0, 30, 26, 10, "PELABUHAN"]] as const) {
    g.add(box(ww, wh, 10, MAT.creamWall, wx, wh / 2, wz));
    const roof = cyl(0.2, ww * 0.36, 10.6, MAT.red, wx, wh + 1.6, wz, 3);
    roof.rotation.x = Math.PI / 2; roof.rotation.y = Math.PI; roof.scale.x = 1.5; g.add(roof);
    const s = signPlane(label, ww * 0.62, "#5d3a1a", "#ffd98a");
    s.position.set(wx, wh - 1.6, wz - 5.1); s.rotation.y = Math.PI; g.add(s);
    for (let i = 0; i < 5; i++) g.add(box(2.2, 3.2, 0.18, MAT.glass, wx - ww / 2 + 3 + i * (ww - 6) / 4, 4.2, wz - 5.05));
  }
  for (let i = 0; i < 22; i++) {
    const cx = -34 + rnd(i + 7) * 68, cz = -14 + rnd(i + 17) * 26;
    if (cz > -16 && cz < 10 && Math.abs(cx) < 15) continue;
    g.add(crate(cx, cz, 1.1 + rnd(i) * 0.9, rnd(i + 3) > 0.6 ? 1.5 : 0));
  }
  for (const [bx, bz] of [[-9, -13], [10, -14], [-15, 4], [16, 5], [7, 12]] as const)
    g.add(cyl(0.5, 0.45, 1.25, MAT.wood, bx, 0.63, bz, 14));
  // kios koran foreground
  g.add(box(3.6, 1.5, 1.6, MAT.woodDark, -4.6, 0.75, 5.5));
  g.add(box(4.0, 0.16, 2.1, MAT.red, -4.6, 2.85, 5.5));
  for (const dx of [-1.7, 1.7]) g.add(cyl(0.07, 0.07, 2.85, MAT.woodDark, -4.6 + dx, 1.43, 6.3, 8));
  const kioskSign = signPlane("KORAN", 3.2, "#ffffff", "#c23a22");
  kioskSign.position.set(-4.6, 2.35, 4.66); kioskSign.rotation.y = Math.PI; g.add(kioskSign);
  for (let i = 0; i < 4; i++) {
    const paper = box(0.85, 0.1, 1.1, MAT.white, -5.8 + i * 0.85, 1.56, 5.3);
    paper.rotation.y = (i - 1.5) * 0.2; g.add(paper);
  }
  return g;
}

function houseRoom(t: number): THREE.Group {
  // rumah ibu skala manusia: plafon 3,1 m, jendela/meja/kursi seukuran orang
  const g = new THREE.Group();
  const wallMat = std({ map: wallTex("#e8c9a8", "rgba(150,105,60,0.5)") });
  g.add(box(9.2, 0.3, 8.5, MAT.wood, 0, -0.15, 0));
  g.add(box(9.2, 3.0, 0.4, wallMat, 0, 1.5, -3.9));
  for (const sx of [-1, 1]) g.add(box(0.4, 3.0, 8.5, wallMat, sx * 4.4, 1.5, 0));
  g.add(box(9.2, 0.3, 8.5, MAT.white, 0, 3.12, 0));
  g.add(box(2.4, 2.0, 0.14, std({ color: "#ffd98a", emissive: "#c98a2e", emissiveIntensity: 0.85 }), 2.2, 1.85, -3.65));
  g.add(box(0.12, 2.0, 0.16, MAT.white, 2.2, 1.85, -3.6));
  g.add(box(2.4, 0.12, 0.16, MAT.white, 2.2, 1.85, -3.6));
  for (const dx of [-1.45, 1.45]) {
    const curtain = box(0.62, 2.35, 0.16, std({ color: "#b8546e" }), 2.2 + dx, 1.8, -3.55);
    curtain.rotation.z = dx > 0 ? -0.05 : 0.05; g.add(curtain);
  }
  for (let i = 0; i < 3; i++) {
    g.add(box(0.85, 1.05, 0.1, MAT.woodDark, -3.3 + i * 1.1, 2.05, -3.65));
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.88), std({ map: facePhotoTex(i === 1) }));
    ph.position.set(-3.3 + i * 1.1, 2.05, -3.58); g.add(ph);
  }
  g.add(box(1.9, 2.1, 0.75, std({ map: wallTex("#9a5a44", "rgba(90,45,30,0.6)") }), -3.85, 1.05, 0.9));
  g.add(box(1.0, 0.95, 0.22, MAT.dark, -3.42, 0.68, 0.9));
  const fire = sph(0.34, std({ color: "#ff9a4e", emissive: "#e56a10", emissiveIntensity: 2.0, transparent: true, opacity: 0.9 }),
    -3.35, 0.62 + Math.sin(t * 9) * 0.04, 0.9);
  fire.scale.set(0.55, 1.15 + Math.sin(t * 11) * 0.18, 1.1); fire.castShadow = false; g.add(fire);
  const rug = cyl(1.9, 1.9, 0.05, std({ color: "#8a3a4e" }), 0, 0.03, 0.6, 30);
  rug.scale.z = 0.78; g.add(rug);
  g.add(box(1.7, 0.13, 1.05, MAT.woodDark, 2.1, 0.95, 1.3));
  for (const [lx, lz] of [[1.4, 0.9], [2.8, 0.9], [1.4, 1.7], [2.8, 1.7]] as const)
    g.add(box(0.1, 0.95, 0.1, MAT.woodDark, lx, 0.48, lz));
  g.add(sph(0.22, MAT.steel, 1.85, 1.18, 1.2));
  g.add(cyl(0.1, 0.08, 0.14, MAT.white, 2.45, 1.08, 1.5, 12));
  g.add(cyl(0.045, 0.06, 1.95, MAT.iron, 3.7, 0.98, -1.9, 10));
  g.add(cyl(0.34, 0.5, 0.52, std({ color: "#ffd98a", emissive: "#c98a2e", emissiveIntensity: 0.8 }), 3.7, 2.15, -1.9, 18));
  g.add(crate(3.8, 3.2, 0.7));
  return g;
}
function clinicTown(t: number): THREE.Group {
  const g = new THREE.Group();
  // kota kecil luas di luar jendela klinik: jalan + bangunan 8-12 m + menara jam
  const sky = new THREE.Mesh(new THREE.SphereGeometry(190, 28, 16),
    new THREE.MeshBasicMaterial({ map: skyTex(), side: THREE.BackSide, toneMapped: false, fog: false }));
  sky.position.y = 10; g.add(sky);
  g.add(clouds(10, 28, 80));
  const groundTex = sandTex(); groundTex.repeat.set(12, 12);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), std({ map: groundTex, color: "#d9c9a8" }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.32; ground.receiveShadow = true; g.add(ground);
  g.add(box(11, 0.24, 90, std({ color: "#9a8a76" }), 14, -0.2, -18)); // jalan kota
  const townCols = ["#e8d9b8", "#d9a878", "#b8c9d9", "#e0b8a8", "#c9d9b8"];
  for (let i = 0; i < 9; i++) {
    const bx = 24 + (i % 2) * 13, bz = -48 + i * 11, bh = 8 + rnd(i + 4) * 4.5;
    g.add(box(10, bh, 9, std({ map: wallTex(townCols[i % 5], "rgba(110,85,60,0.5)") }), bx, bh / 2 - 0.3, bz));
    const roof = cyl(0.2, 6.2, 10.4, MAT.red, bx, bh + 1.2, bz, 3);
    roof.rotation.x = Math.PI / 2; roof.rotation.y = Math.PI; g.add(roof);
    for (let r = 0; r < 3; r++) for (let cIdx = 0; cIdx < 3; cIdx++)
      g.add(box(0.16, 1.5, 1.2, MAT.glass, bx - 5.05, 2.2 + r * 2.8, bz - 2.6 + cIdx * 2.6));
  }
  // menara jam kota ±21 m (11x karakter) landmark
  g.add(box(5.5, 19, 5.5, MAT.creamWall, 30, 9.2, -58));
  const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 6.5, 4), MAT.red);
  towerRoof.position.set(30, 22, -58); towerRoof.rotation.y = Math.PI / 4; towerRoof.castShadow = true; g.add(towerRoof);
  const bigClock = cyl(1.9, 1.9, 0.3, MAT.white, 27.1, 16.5, -58, 30);
  bigClock.rotation.z = Math.PI / 2; g.add(bigClock);
  for (let i = 0; i < 7; i++) { // pohon jalan
    const tx = 10.5, tz = -46 + i * 13;
    g.add(cyl(0.22, 0.34, 3.4, MAT.woodDark, tx, 1.4, tz, 10));
    const crown = sph(2.1 + rnd(i) * 0.7, std({ color: "#3f8f4f" }), tx, 5.1, tz);
    crown.scale.y = 0.85; g.add(crown);
    const crown2 = sph(1.5, std({ color: "#55a865" }), tx + 1.2, 4.2, tz + 0.7); g.add(crown2);
  }
  // INTERIOR klinik skala manusia: plafon 3,2 m, meja periksa 2,2 m;
  // kota di luar jendela tetap menjulang (tidak dikecilkan)
  g.add(box(10.4, 0.3, 9.5, MAT.tile, -0.5, -0.15, 0));
  g.add(box(10.4, 3.1, 0.4, MAT.creamWall, -0.5, 1.55, -4.0));
  g.add(box(0.4, 3.1, 9.5, MAT.tealWall, -5.5, 1.55, 0));
  g.add(box(10.4, 0.3, 9.5, MAT.white, -0.5, 3.22, 0));
  g.add(box(0.4, 1.15, 9.5, MAT.creamWall, 4.5, 0.58, 0)); // dinding jendela kota
  g.add(box(0.4, 0.65, 9.5, MAT.creamWall, 4.5, 2.85, 0));
  for (const wz of [-3.6, -1.2, 1.2, 3.6]) g.add(box(0.4, 1.45, 0.45, MAT.creamWall, 4.5, 1.85, wz));
  const clinicSign = signPlane("KLINIK DR. CYR", 4.6, "#0e7c86", "#ffffff");
  clinicSign.position.set(-0.7, 2.7, -3.75); g.add(clinicSign);
  g.add(box(1.0, 1.0, 0.12, MAT.white, -4.55, 2.0, -3.75));
  g.add(box(0.26, 0.78, 0.08, MAT.red, -4.55, 2.0, -3.66));
  g.add(box(0.78, 0.26, 0.08, MAT.red, -4.55, 2.0, -3.66));
  g.add(box(1.0, 0.16, 2.2, MAT.steel, -3.2, 1.08, -0.8)); // meja periksa
  g.add(box(0.92, 0.14, 2.05, std({ color: "#bfe3d9" }), -3.2, 1.24, -0.8));
  g.add(box(0.62, 0.17, 0.44, MAT.white, -3.2, 1.38, -1.62));
  for (const [lx, lz] of [[-3.6, -1.7], [-2.8, -1.7], [-3.6, 0.1], [-2.8, 0.1]] as const)
    g.add(cyl(0.05, 0.06, 1.02, MAT.iron, lx, 0.51, lz, 10));
  g.add(box(1.7, 2.4, 0.55, MAT.white, -0.5, 1.2, -3.65)); // lemari obat
  g.add(box(1.45, 1.9, 0.1, MAT.glass, -0.5, 1.35, -3.35));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++)
    g.add(cyl(0.07, 0.07, 0.32, std({ color: ["#e54826", "#1663ff", "#14b84a", "#ffcf00", "#ff4f9a"][(r + i) % 5] }),
      -1.0 + i * 0.34, 0.75 + r * 0.62, -3.42, 10));
  g.add(box(2.2, 0.14, 1.15, MAT.woodDark, 1.3, 1.02, 2.3)); // meja tulis
  for (const [lx, lz] of [[0.35, 1.85], [2.25, 1.85], [0.35, 2.75], [2.25, 2.75]] as const)
    g.add(box(0.11, 1.02, 0.11, MAT.woodDark, lx, 0.51, lz));
  for (let i = 0; i < 3; i++) g.add(box(0.58, 0.12, 0.8, std({ color: ["#7d2e1e", "#14264d", "#0e7c86"][i] }), 0.75, 1.15 + i * 0.13, 2.45));
  // telepon dinding setinggi dada-kepala orang
  g.add(box(0.55, 0.82, 0.3, MAT.dark, 3.75, 1.82, -3.78));
  for (const dx of [-0.16, 0.16]) g.add(sph(0.115, std({ color: "#c9962e", metalness: 0.6, roughness: 0.35 }), 3.75 + dx, 2.34, -3.68));
  const mouth = cyl(0.13, 0.16, 0.2, MAT.dark, 3.75, 1.74, -3.58, 14);
  mouth.rotation.x = Math.PI / 2; g.add(mouth);
  g.add(crate(-4.8, 3.4, 0.7));
  g.add(cyl(0.26, 0.21, 0.48, MAT.steel, 3.9, 0.24, 3.2, 14));
  return g;
}

function costumeSet(kind: "biarawan" | "guru" | "sipir", t: number): THREE.Group {
  // interior kostum skala manusia; biara/penjara boleh lebih tinggi dari kamar
  // biasa tetapi perabot/pintu/sel tetap seukuran orang
  const g = new THREE.Group();
  if (kind === "biarawan") {
    g.add(box(15, 0.3, 13, std({ map: wallTex("#b8a888", "rgba(100,85,60,0.6)") }), 0, -0.15, 0));
    g.add(box(15, 4.3, 0.5, std({ map: wallTex("#c9b896", "rgba(100,85,60,0.6)") }), 0, 2.15, -5.2));
    g.add(box(15, 0.3, 13, MAT.creamWall, 0, 4.45, 0));
    for (let i = 0; i < 5; i++) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.2, 10, 24, Math.PI), MAT.cream);
      arch.position.set(-5.6 + i * 2.8, 2.55, -4.85); arch.castShadow = true; g.add(arch);
      g.add(box(0.42, 2.55, 0.42, MAT.cream, -6.75 + i * 2.8, 1.28, -4.85));
      g.add(box(1.35, 2.5, 0.12, std({ color: "#ffd98a", emissive: "#c98a2e", emissiveIntensity: 0.7 }), -5.6 + i * 2.8, 1.85, -4.95));
    }
    const s = signPlane("BIARA", 3.2, "#5d4630", "#f3e2b8"); s.position.set(0, 3.85, -4.9); g.add(s);
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++)
      g.add(box(2.2, 0.5, 0.62, MAT.woodDark, sx * 3.1, 0.42, 2.2 - i * 1.7));
    for (let i = 0; i < 8; i++) {
      g.add(cyl(0.055, 0.07, 0.95, MAT.white, -2.1 + i * 0.6, 0.48, -3.9, 10));
      g.add(sph(0.085, MAT.lampGlow, -2.1 + i * 0.6, 1.05 + Math.sin(t * 10 + i) * 0.03, -3.9));
    }
  } else if (kind === "guru") {
    g.add(box(13, 0.3, 11, MAT.wood, 0, -0.15, 0));
    g.add(box(13, 3.1, 0.4, MAT.creamWall, 0, 1.55, -4.2));
    for (const sx of [-1, 1]) g.add(box(0.4, 3.1, 11, MAT.creamWall, sx * 6.3, 1.55, 0));
    g.add(box(13, 0.3, 11, MAT.white, 0, 3.22, 0));
    g.add(box(6.2, 2.25, 0.2, MAT.woodDark, 0, 1.95, -3.95)); // papan tulis kelas
    const boardTex = canvasTex(1024, 460, (x) => {
      x.fillStyle = "#1e4a3a"; x.fillRect(0, 0, 1024, 460);
      for (let i = 0; i < 40; i++) { x.fillStyle = "rgba(255,255,255,0.06)"; x.beginPath(); x.ellipse(rnd(i) * 1024, rnd(i + 9) * 460, 90, 30, 0, 0, 7); x.fill(); }
      x.fillStyle = "#ffffff"; x.textAlign = "center";
      x.font = "900 92px Georgia, serif"; x.fillText("2 + 2 = 4", 512, 140);
      x.font = "700 64px Georgia, serif"; x.fillText("A B C D E", 512, 260);
      x.fillText("BELAJAR ITU SERU!", 512, 375);
    });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(5.9, 2.0), std({ map: boardTex }));
    board.position.set(0, 1.95, -3.83); g.add(board);
    g.add(box(6.2, 0.12, 0.32, MAT.woodPale, 0, 0.78, -3.8));
    for (let r = 0; r < 3; r++) for (let cIdx = 0; cIdx < 4; cIdx++) {
      const dx = -4.35 + cIdx * 2.9, dz = 0.4 + r * 2.0;
      g.add(box(1.5, 0.12, 0.85, MAT.woodPale, dx, 0.78, dz));
      g.add(box(1.5, 0.5, 0.1, MAT.woodDark, dx, 0.42, dz + 0.38));
      g.add(box(1.25, 0.11, 0.42, MAT.wood, dx, 0.45, dz + 0.88));
    }
    for (let i = 0; i < 3; i++) g.add(box(0.12, 1.7, 1.4, MAT.glass, 6.08, 1.95, -2.4 + i * 2.4));
    const s = signPlane("KELAS 3B", 2.8, "#0e7c86", "#ffffff"); s.position.set(-4.7, 2.75, -3.9); g.add(s);
  } else {
    g.add(box(15, 0.3, 12, std({ map: deckTex() }), 0, -0.15, 0));
    g.add(box(15, 5.4, 0.5, std({ map: wallTex("#6e7a84", "rgba(40,50,60,0.7)") }), 0, 2.7, -5.75));
    for (let lvl = 0; lvl < 2; lvl++) for (let i = 0; i < 6; i++) { // sel pintu 2,3 m
      const cx = -6.25 + i * 2.5, cy = 1.18 + lvl * 2.55;
      g.add(box(1.75, 2.3, 0.16, MAT.dark, cx, cy, -5.42));
      for (let b = 0; b < 5; b++) g.add(cyl(0.032, 0.032, 2.3, MAT.iron, cx - 0.68 + b * 0.34, cy, -4.55, 8));
      g.add(box(2.1, 0.14, 1.0, MAT.iron, cx, cy - 1.22, -4.55));
    }
    const s = signPlane("PENJARA", 4.2, "#20242e", "#f4efe4"); s.position.set(0, 5.0, -5.42); g.add(s);
    for (const sx of [-1, 1]) {
      g.add(cyl(0.1, 0.13, 3.4, MAT.iron, sx * 5.6, 1.7, 2.6, 12));
      g.add(sph(0.26, MAT.lampGlow, sx * 5.6, 3.55, 2.6));
    }
  }
  return g;
}
function sunsetShip(t: number): THREE.Group {
  const g = new THREE.Group();
  g.add(skySea(true));
  // kapal utuh dari samping berlayar: lambung 95 m, menara+cerobong+tiang
  const ship = new THREE.Group();
  const hull = box(95, 11, 13, MAT.hull, 0, 1.5, 0); ship.add(hull);
  const bow = cyl(0.5, 6.4, 11, MAT.hull, 52, 1.5, 0, 4);
  bow.rotation.y = Math.PI / 4; bow.scale.x = 2.6; ship.add(bow);
  ship.add(box(95, 1.5, 13.6, MAT.red, 0, -3.6, 0));
  ship.add(box(96, 1.1, 14, MAT.deck, 0, 7.4, 0));
  ship.add(box(30, 7, 11, MAT.super, -8, 11.4, 0));
  ship.add(box(22, 6, 10, MAT.superDark, -8, 17.6, 0));
  ship.add(box(16, 5, 9, MAT.super, -8, 22.8, 0));
  for (let i = 0; i < 8; i++) ship.add(box(1.6, 1.7, 0.2, MAT.lampGlow, -14.5 + i * 1.9, 23.6, 4.6));
  for (let i = 0; i < 16; i++) {
    const ph = cyl(0.55, 0.55, 0.2, MAT.lampGlow, -42 + i * 5.4, 3.6, 6.6, 16);
    ph.rotation.x = Math.PI / 2; ship.add(ph);
  }
  for (const fx of [4, -20]) {
    ship.add(cyl(3.0, 3.6, 15, MAT.superDark, fx, 21, 0, 24));
    ship.add(cyl(3.15, 3.15, 2.6, MAT.red, fx, 27.4, 0, 24));
    for (let i = 0; i < 6; i++) {
      const u = (t * 0.15 + i / 6) % 1;
      const puff = sph(1.4 + u * 4, std({ color: "#ffd9c9", transparent: true, opacity: 0.7 - u * 0.5 }),
        fx - 6 - u * 26, 29.5 + u * 8, 0);
      puff.castShadow = false; ship.add(puff);
    }
  }
  ship.add(cyl(0.3, 0.55, 34, MAT.woodDark, 26, 23, 0, 12));
  for (let i = 0; i < 4; i++) {
    const seg = box(1.3, 2.0, 0.08, i % 2 ? MAT.white : MAT.red, 26.8 + i * 1.28, 37.5 + Math.sin(t * 6 - i) * 0.3, 0);
    seg.rotation.y = Math.sin(t * 6 - i * 0.9) * 0.3; ship.add(seg);
  }
  const tur = turret(36, 0, Math.PI / 2); tur.position.y = 7.9; tur.scale.setScalar(1.35); ship.add(tur);
  const tur2 = turret(-38, 0, -Math.PI / 2); tur2.position.y = 7.9; tur2.scale.setScalar(1.35); ship.add(tur2);
  // gelombang haluan + jejak busa bergerak
  for (let i = 0; i < 12; i++) {
    const u = (t * 0.5 + i / 12) % 1;
    const foam = sph(1 + u * 3.4, std({ color: "#ffffff", transparent: true, opacity: 0.65 - u * 0.5 }),
      56 - u * 30, -3.4, 5 + u * 9);
    foam.scale.y = 0.28; foam.castShadow = false; ship.add(foam);
    const foam2 = foam.clone(); foam2.position.z = -5 - u * 9; ship.add(foam2);
  }
  ship.position.set(Math.sin(t * 0.5) * 1.2, Math.sin(t * 0.9) * 0.35, 0);
  ship.rotation.z = Math.sin(t * 0.7) * 0.008;
  g.add(ship);
  return g;
}

// ---------- cast: kontak dari satu sumber angka, gaze ke interaksi ----------
const HS = 0.62;
function patientInBed(g: THREE.Group, x: number, z: number, t: number, cam: [number, number, number],
  o: { face?: Face; wave?: number; thumb?: number; lookAt?: [number, number]; phase?: number; blanket?: string } = {}) {
  const pos: [number, number, number] = [x, 0.42, z - 0.72];
  const look = o.lookAt ? headingTo([x, z], o.lookAt) : 0;
  const p = idlePose(gazePose("duduk", look * 0.4, o.face ?? FACES.senyum, look), t, o.phase ?? x, 0.55);
  p.head = { turn: look };
  p.lean = [0, -0.18];
  if (o.wave) p.handR = handLocal([x + 0.55, 2.15 + Math.sin(t * 7 + (o.phase ?? 0)) * 0.16 * o.wave, z - 0.75], pos, 0.60);
  if (o.thumb) {
    p.handR = handLocal([x + 0.52, 1.95, z - 0.55], pos, 0.60);
    const thumb = cyl(0.055, 0.055, 0.30, flat("#fffaf2"), x + 0.52, 2.18, z - 0.55, 10);
    g.add(thumb);
    g.add(sph(0.11, flat("#fffaf2"), x + 0.52, 1.98, z - 0.55));
  }
  g.add(dchar({ style: "pasien", faceVar: (o.phase ?? 0) % 2 ? "perban" : "bintik", hat: "none",
    pos, scale: 0.60, pose: p, t, phase: o.phase ?? x }, cam));
  const blanket = box(0.96, 0.16, 1.25, std({ color: o.blanket ?? "#3a6ea8" }), x, 0.90, z + 0.58);
  g.add(blanket);
}
function tablePatient(g: THREE.Group, t: number, cam: [number, number, number], face: Face, cx = 0, cz = 0, topY = 1.42) {
  const pos: [number, number, number] = [cx, topY - 0.18, cz - 0.82];
  const p = idlePose(gazePose("duduk", 0, face, 0.5, 0.12), t, 4.4, 0.35);
  p.head = { turn: 0.5, tilt: 0.12 };
  p.lean = [0, -0.42];
  g.add(dchar({ style: "pasien", faceVar: "perban", hat: "none", pos, scale: 0.60, pose: p, t, phase: 4.4 }, cam));
  g.add(box(0.94, 0.12, 1.15, std({ color: "#7fd4c9" }), cx, topY - 0.04, cz + 0.62));
  // perban dada + bercak luka kecil terbaca
  g.add(box(0.62, 0.13, 0.5, MAT.white, cx, topY + 0.26, cz - 0.38));
  g.add(sph(0.1, flat("#e54826"), cx + 0.1, topY + 0.33, cz - 0.38));
}
function deckNPCs(g: THREE.Group, t: number, cam: [number, number, number], focus?: [number, number]) {
  // pelaut tersebar aktivitas berbeda, arah badan/kaki/gaze sinkron
  const walkers: { lane: number; speed: number; off: number; dir: 1 | -1; style: string; fv: FaceVarD }[] = [
    { lane: -13.0, speed: 0.030, off: 0.15, dir: 1, style: "pelaut", fv: "kumisTebal" },
    { lane: 13.0, speed: 0.026, off: 0.55, dir: -1, style: "pelaut2", fv: "alisTebal" },
    { lane: -5.4, speed: 0.022, off: 0.75, dir: -1, style: "pelaut2", fv: "bintik" },
    { lane: 5.4, speed: 0.034, off: 0.35, dir: 1, style: "pelaut", fv: "janggutHitam" },
    { lane: -13.0, speed: 0.020, off: 0.9, dir: 1, style: "pelaut", fv: "polos" },
    { lane: 13.0, speed: 0.024, off: 0.05, dir: -1, style: "pelaut2", fv: "kumisTipis" },
  ];
  walkers.forEach((w, i) => {
    const u = (t * w.speed + w.off) % 1;
    const z = w.dir > 0 ? lerpN(24, -30, u) : lerpN(-30, 24, u);
    const heading = w.dir > 0 ? Math.PI : 0;
    const look = focus && Math.abs(z - focus[1]) < 14 ? headingTo([w.lane, z], focus) : heading;
    const p = gaitPose(gazePose("jalan", heading, faceAt([[0, FACES.datar], [60, FACES.senyum]], t, 40 + i * 17), look), t, 7.4, 0.8, i * 1.7);
    p.head = { turn: look };
    g.add(dchar({ style: w.style, faceVar: w.fv, hat: "pelaut", pos: [w.lane, 0, z], scale: 0.60, pose: p, t, phase: i * 1.7 }, cam));
  });
  // penyapu dek: tangan di gagang sapu, sapu menyentuh dek, gaze ke sapu
  {
    const pos: [number, number, number] = [-7.0, 0, 9.5];
    const sweep = Math.sin(t * 2.6) * 0.55;
    const broomTip: [number, number, number] = [-7.0 + sweep, 0.06, 10.65];
    const grip: [number, number, number] = [-7.0 + sweep * 0.45, 1.18, 10.05];
    const p = idlePose(gazePose("pegangDua", 0.25, FACES.fokus, headingTo([-7.0, 9.5], [broomTip[0], broomTip[2]]), 0.22), t, 8.1, 0.6);
    p.head = { turn: headingTo([-7.0, 9.5], [broomTip[0], broomTip[2]]), tilt: 0.22 };
    p.handR = handLocal(grip, pos, 0.60);
    p.handL = handLocal([grip[0] - 0.28, grip[1] + 0.34, grip[2] - 0.22], pos, 0.60);
    p.lean = [sweep * 0.16, 0.20];
    g.add(dchar({ style: "pelaut2", faceVar: "kumisTipis", hat: "pelaut", pos, scale: 0.60, pose: p, t, phase: 8.1 }, cam));
    g.add(tube([V3(grip[0] - 0.34, grip[1] + 0.42, grip[2] - 0.28), V3(...grip), V3(...broomTip)], 0.045, MAT.woodDark));
    const brush = box(0.95, 0.30, 0.34, std({ color: "#e8c766" }), broomTip[0], 0.16, broomTip[2]);
    brush.rotation.y = sweep * 0.4; g.add(brush);
  }
  // pengangkat peti berdua: tangan di bawah peti kontak
  {
    const bob = Math.abs(Math.sin(t * 7.4)) * 0.07;
    const cz = -14 + Math.sin(t * 0.22) * 3.2;
    const heading = Math.cos(t * 0.22) >= 0 ? 0 : Math.PI;
    for (const sgn of [-1, 1]) {
      const pos: [number, number, number] = [0, bob, cz + sgn * 1.15];
      const p = gaitPose(gazePose("pegangDua", heading, FACES.fokus, heading, 0.1), t, 7.4, 0.55, sgn);
      p.head = { turn: heading, tilt: 0.1 };
      p.handR = handLocal([0.45, 1.02 + bob, cz + sgn * 0.68], pos, 0.61);
      p.handL = handLocal([-0.45, 1.02 + bob, cz + sgn * 0.68], pos, 0.61);
      g.add(dchar({ style: sgn < 0 ? "pelaut" : "pelaut2", faceVar: sgn < 0 ? "janggutHitam" : "alisTebal",
        hat: "pelaut", pos, scale: 0.61, pose: p, t, phase: sgn * 2 }, cam));
    }
    g.add(crate(0, cz, 1.25, 0.95 + bob));
  }
  // penarik tali tiang: tangan membungkus tali, badan condong melawan
  {
    const pos: [number, number, number] = [2.6, 0, -23.5];
    const pull = 0.5 + Math.sin(t * 2.2) * 0.5;
    const grip: [number, number, number] = [2.15, 1.55 - pull * 0.35, -24.3];
    const p = idlePose(gazePose("pegangDua", headingTo([2.6, -23.5], [0, -27]), FACES.fokus, headingTo([2.6, -23.5], [0, -27]), -0.15), t, 9.3, 0.5);
    p.head = { turn: headingTo([2.6, -23.5], [0, -27]), tilt: -0.15 };
    p.handR = handLocal(grip, pos, 0.62);
    p.handL = handLocal([grip[0] + 0.16, grip[1] - 0.42, grip[2] + 0.25], pos, 0.62);
    p.lean = [0, -0.10 - pull * 0.16];
    g.add(dchar({ style: "pelaut", faceVar: "kumisTebal", hat: "pelaut", pos, scale: 0.62, pose: p, t, phase: 9.3 }, cam));
    g.add(tube([V3(0, 24, -27), V3(1.2, 8, -25.6), V3(...grip), V3(3.1, 0.5, -22.8)], 0.04, std({ color: "#d9b47e" })));
  }
  // penjaga meriam + pembaca koran dek
  {
    const pos: [number, number, number] = [-11.8, 0, 18.5];
    const look = focus ? headingTo([-11.8, 18.5], focus) : 0.8;
    const p = idlePose(gazePose("diri", 0.8, FACES.datar, look), t, 10.1, 0.7);
    p.head = { turn: look };
    p.handR = handLocal([-11.25, 1.5, 18.15], pos, 0.62);
    g.add(dchar({ style: "pelaut", faceVar: "alisTebal", hat: "pelaut", pos, pose: p, t, phase: 10.1 }, cam));
    g.add(tube([V3(-11.25, 2.25, 18.15), V3(-11.25, 0.05, 18.15)], 0.04, MAT.woodDark));
    g.add(box(0.12, 0.85, 0.2, MAT.iron, -11.25, 1.95, 18.15));
  }
  {
    const pos: [number, number, number] = [11.9, 0, -4.5];
    const p = idlePose(gazePose("pegangDua", -0.7, FACES.datar, -0.7, 0.2), t, 11.2, 0.6);
    p.head = { turn: -0.7, tilt: 0.2 };
    p.handR = handLocal([11.35, 1.22, -4.05], pos, 0.60);
    p.handL = handLocal([11.25, 1.22, -4.85], pos, 0.60);
    g.add(dchar({ style: "pelaut2", faceVar: "bintik", hat: "pelaut", pos, scale: 0.60, pose: p, t, phase: 11.2 }, cam));
    const paper = box(0.06, 0.95, 1.15, MAT.white, 11.22, 1.45, -4.45);
    paper.rotation.z = 0.18; paper.rotation.y = -0.2; g.add(paper);
  }
}
function newspaperInHands(g: THREE.Group, center: [number, number, number], yaw: number, tilt = 0.25, scale = 1) {
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.25 * scale, 1.55 * scale),
    std({ map: newspaperTex(), side: THREE.DoubleSide }));
  paper.position.set(...center);
  paper.rotation.set(-tilt, yaw, 0, "YXZ");
  paper.castShadow = true;
  g.add(paper);
  const back = box(1.27 * scale, 1.57 * scale, 0.035, MAT.white, center[0], center[1], center[2]);
  back.rotation.set(-tilt, yaw, 0, "YXZ");
  back.position.add(new THREE.Vector3(Math.sin(yaw) * -0.03, 0, Math.cos(yaw) * -0.03));
  g.add(back);
}

// ---------- timeline 14 shot: jam VO final 95,64 dtk (TIMING-VO.md), caption teks naskah proporsi kata per shot ----------
interface Shot { start: number; end: number; narasi: string }
const SHOTS: Shot[] = [
  { start: 0.00, end: 3.20, narasi: "Orang ini berpura-pura jadi dokter bedah di kapal perang." },
  { start: 3.20, end: 11.21, narasi: "Padahal ia tidak pernah kuliah kedokteran. Sehari pun tidak. Begini, namanya Ferdinand Demara, penipu dari Amerika." },
  { start: 11.21, end: 19.79, narasi: "Pada seribu sembilan ratus lima puluh satu, ia menyamar sebagai dokter Kanada bernama Joseph Cyr, dan naik ke kapal perang menuju Korea." },
  { start: 19.79, end: 28.14, narasi: "Lalu pertempuran terjadi. Enam belas prajurit terluka dibawa ke kapalnya. Dan satu-satunya dokter di kapal itu adalah dia." },
  { start: 28.14, end: 35.68, narasi: "Demara mengunci diri di kabinnya. Ia membuka buku kedokteran, dan mempelajari operasi itu dari halaman pertama." },
  { start: 35.68, end: 42.88, narasi: "Lalu ia keluar, mencuci tangannya, dan mulai mengoperasi. Satu per satu, ia mengoperasi mereka semua." },
  { start: 42.88, end: 45.79, narasi: "Dan satu per satu, mereka semua selamat." },
  { start: 45.79, end: 51.54, narasi: "Kabar tentang dokter hebat itu menyebar. Koran-koran memuat fotonya sebagai pahlawan." },
  { start: 51.54, end: 59.04, narasi: "Tapi ada satu orang yang melihat foto itu dan langsung mengenalinya. Ibu dari dokter Joseph Cyr yang asli." },
  { start: 59.04, end: 65.34, narasi: "Karena anaknya tidak sedang di kapal perang. Anaknya sedang praktik di kota kecil, jauh dari Korea." },
  { start: 65.34, end: 73.27, narasi: "Demara langsung ditangkap. Kapten kapal tidak percaya. Dokter yang menyelamatkan enam belas prajuritnya ternyata penipu." },
  { start: 73.27, end: 80.81, narasi: "Dan itu bukan penyamaran pertamanya. Ia juga pernah berpura-pura jadi biarawan, guru, dan kepala penjara." },
  { start: 80.81, end: 88.75, narasi: "Ia tidak pernah belajar kedokteran. Tapi tidak satu pun pasiennya yang mati. Dokter palsu itu gagal jadi dokter." },
  { start: 88.75, end: 95.64, narasi: "Tapi di hari itu, ia adalah satu-satunya dokter yang mereka punya. Dan ia menyelamatkan mereka semua." },
];
const OLD_DURS = [4.0, 3.5, 5.0, 4.5, 4.5, 5.0, 4.5, 3.5, 3.0, 4.5, 4.5, 4.0, 4.5, 5.0]; // durasi desain animasi lokal, diskala ke jam VO
export const TOTAL = 2869; // 95,64 dtk VO final x 30fps
function shotAt(t: number): { idx: number; lt: number } {
  let idx = SHOTS.findIndex((s) => t >= s.start && t < s.end);
  if (idx < 0) idx = SHOTS.length - 1;
  const sh = SHOTS[idx];
  // jam film = VO final 95,64 dtk; animasi lokal diskala proporsi shot
  const lt = (t - sh.start) / (sh.end - sh.start) * OLD_DURS[idx];
  return { idx, lt };
}
function captionAt(t: number): string {
  const { idx } = shotAt(t);
  const s = SHOTS[idx];
  const words = s.narasi.split(" ");
  const u = Math.min(0.999, Math.max(0, (t - s.start) / (s.end - s.start)));
  return words[Math.floor(u * words.length)];
}
type CamKey = { t: number; pos: [number, number, number]; look: [number, number, number]; fov: number };
// kamera per shot (t lokal): mendekat dominan, hold bukti, dekat-lebar-dekat;
// pengecualian storyboard: shot1 zoom-out, shot13 zoom-out, shot14 naik menjauh
const CAMS: CamKey[][] = [
  [ { t: 0, pos: [-0.5, 2.05, 4.4], look: [-1.2, 1.65, 0.4], fov: 50 },
    { t: 1.6, pos: [0.9, 2.35, 6.2], look: [-0.7, 1.5, 0.1], fov: 53 },
    { t: 3.1, pos: [3.1, 2.7, 8.2], look: [0, 1.45, -0.4], fov: 56 },
    { t: 4.0, pos: [3.2, 2.72, 8.35], look: [0, 1.45, -0.4], fov: 56 } ],
  [ { t: 0, pos: [1.5, 2.1, 2.6], look: [-1.1, 1.95, -3.4], fov: 53 },
    { t: 1.5, pos: [0.35, 2.25, 0.2], look: [-1.15, 2.0, -3.4], fov: 50 },
    { t: 2.4, pos: [0.85, 2.15, 0.9], look: [0, 1.75, -1.7], fov: 50 },
    { t: 3.5, pos: [0.72, 2.05, 0.55], look: [0, 1.8, -1.7], fov: 50 } ],
  [ { t: 0, pos: [23, 2.5, 30], look: [15, 0.5, 19], fov: 56 },
    { t: 1.8, pos: [19.5, 3.4, 24], look: [14.5, 1.2, 15.5], fov: 54 },
    { t: 3.2, pos: [15.5, 2.9, 18.5], look: [12.4, 1.5, 12.2], fov: 52 },
    { t: 3.9, pos: [15.3, 2.85, 18.2], look: [12.4, 1.5, 12.2], fov: 52 },
    { t: 5.0, pos: [30, 13, 42], look: [0, 5, -14], fov: 58 } ],
  [ { t: 0, pos: [3.4, 2.55, 10.5], look: [-0.4, 1.35, 1.5], fov: 55 },
    { t: 2.0, pos: [3.4, 2.4, 8.2], look: [-1.8, 1.3, -1.5], fov: 53 },
    { t: 3.6, pos: [1.2, 2.2, 7.4], look: [2.2, 1.6, 3.8], fov: 52 },
    { t: 4.5, pos: [1.1, 2.16, 7.2], look: [2.2, 1.6, 3.8], fov: 52 } ],
  [ { t: 0, pos: [3.1, 2.7, 7.2], look: [0, 1.4, 1.1], fov: 54 },
    { t: 1.6, pos: [2.3, 2.5, 5.9], look: [0, 1.42, 1.2], fov: 52 },
    { t: 3.1, pos: [1.45, 2.45, 5.0], look: [0, 1.5, 1.35], fov: 51 },
    { t: 4.5, pos: [1.35, 2.42, 4.8], look: [0, 1.52, 1.35], fov: 51 } ],
  [ { t: 0, pos: [-1.2, 2.35, 7.6], look: [-3.6, 1.4, 2.6], fov: 53 },
    { t: 1.4, pos: [0.7, 2.4, 8.2], look: [-2.4, 1.4, 2.0], fov: 53 },
    { t: 2.6, pos: [1.15, 2.3, 7.0], look: [-1.0, 1.5, 1.0], fov: 52 },
    { t: 3.8, pos: [1.35, 2.2, 6.1], look: [-0.95, 1.58, 0.7], fov: 51 },
    { t: 4.6, pos: [1.0, 2.1, 5.2], look: [-1.15, 1.68, 0.85], fov: 50 },
    { t: 5.0, pos: [0.96, 2.08, 5.1], look: [-1.15, 1.68, 0.85], fov: 50 } ],
  [ { t: 0, pos: [3.0, 2.5, 9.5], look: [-2.2, 1.45, 3], fov: 54 },
    { t: 1.8, pos: [2.2, 2.3, 5.2], look: [-1.8, 1.4, -1], fov: 52 },
    { t: 3.4, pos: [1.9, 2.25, -0.5], look: [-1.6, 1.4, -6], fov: 52 },
    { t: 4.5, pos: [2.8, 2.7, -3.2], look: [-0.8, 1.45, -10], fov: 55 } ],
  [ { t: 0, pos: [7.5, 4.2, 16], look: [-1, 1.8, 0], fov: 57 },
    { t: 1.7, pos: [4.6, 3.0, 10.5], look: [0.4, 1.7, 1.5], fov: 54 },
    { t: 3.0, pos: [2.2, 2.4, 6.4], look: [0.6, 1.75, 2.2], fov: 50 },
    { t: 3.5, pos: [2.05, 2.35, 6.1], look: [0.6, 1.75, 2.2], fov: 50 } ],
  [ { t: 0, pos: [3.6, 2.45, 6.8], look: [0, 1.45, 0.4], fov: 53 },
    { t: 1.5, pos: [2.1, 2.15, 4.6], look: [0, 1.58, 0.5], fov: 50 },
    { t: 2.6, pos: [1.15, 1.98, 3.15], look: [0, 1.72, 0.6], fov: 49 },
    { t: 3.0, pos: [1.06, 1.96, 3.02], look: [0, 1.72, 0.6], fov: 49 } ],
  [ { t: 0, pos: [4.6, 2.7, 8.6], look: [-2.4, 1.45, -1.1], fov: 54 },
    { t: 1.7, pos: [3.6, 2.45, 6.8], look: [-1.4, 1.5, -1.6], fov: 52 },
    { t: 3.0, pos: [0.5, 2.15, 1.4], look: [2.95, 1.85, -3.3], fov: 51 },
    { t: 4.0, pos: [1.05, 2.05, -0.6], look: [3.1, 1.88, -3.4], fov: 50 },
    { t: 4.5, pos: [1.0, 2.03, -0.72], look: [3.1, 1.88, -3.4], fov: 50 } ],
  [ { t: 0, pos: [10.5, 4.3, 16.5], look: [0, 1.6, 4], fov: 56 },
    { t: 1.8, pos: [7.0, 3.4, 12.6], look: [0.2, 1.6, 4], fov: 54 },
    { t: 3.4, pos: [-6.0, 3.05, 12.6], look: [0.2, 1.65, 4], fov: 53 },
    { t: 4.5, pos: [-6.3, 3.15, 13.0], look: [0.2, 1.65, 4], fov: 53 } ],
  [ { t: 0, pos: [4.0, 2.7, 8.4], look: [0, 1.65, -0.8], fov: 54 },
    { t: 1.25, pos: [3.0, 2.4, 6.6], look: [0, 1.65, -0.8], fov: 52 },
    { t: 1.35, pos: [3.2, 2.35, 6.6], look: [0.2, 1.65, -2.2], fov: 52 },
    { t: 2.6, pos: [2.5, 2.2, 5.4], look: [0.2, 1.68, -2.2], fov: 50 },
    { t: 2.7, pos: [4.1, 2.75, 8.8], look: [0, 1.7, -0.8], fov: 54 },
    { t: 4.0, pos: [3.1, 2.45, 6.9], look: [0, 1.7, -0.8], fov: 52 } ],
  [ { t: 0, pos: [10, 5.0, 19.5], look: [0, 1.8, 1], fov: 57 },
    { t: 1.6, pos: [8.4, 4.6, 17], look: [0, 1.8, 0], fov: 56 },
    { t: 3.2, pos: [13, 8.5, 26], look: [0, 3.5, -10], fov: 58 },
    { t: 4.5, pos: [17, 12, 34], look: [0, 5, -16], fov: 58 } ],
  [ { t: 0, pos: [6, 3.2, 17], look: [1.5, 1.7, 6], fov: 55 },
    { t: 1.8, pos: [8.5, 5.0, 24], look: [0, 3, -8], fov: 56 },
    { t: 3.6, pos: [15, 11, 38], look: [-4, 6, -30], fov: 58 },
    { t: 5.0, pos: [20, 16, 50], look: [-6, 7, -36], fov: 58 } ],
];
// Kamera tegas tanpa ragu (review pemilik 2026-12-18): satu tujuan per gerak,
// profil kecepatan trapesium satu lengkung (berangkat tegas, puncak/cruise di
// tengah, melambat hanya saat tiba), hold singkat di tujuan, tanpa goyangan.
// Key antara CAMS bukan tujuan: gerak melintasinya tanpa berhenti.
type CamMove = { from: number; to: number; depart: number; arrive: number };
const CAM_MOVES: CamMove[][] = [
  [ { from: 0, to: 2, depart: 0, arrive: 2.65 } ],
  [ { from: 0, to: 1, depart: 0, arrive: 0.95 }, { from: 1, to: 3, depart: 1.35, arrive: 2.15 } ],
  [ { from: 0, to: 2, depart: 0, arrive: 2.8 }, { from: 2, to: 4, depart: 3.15, arrive: 4.95 } ],
  [ { from: 0, to: 1, depart: 0, arrive: 1.0 }, { from: 1, to: 3, depart: 1.9, arrive: 2.75 } ],
  [ { from: 0, to: 3, depart: 0, arrive: 3.55 } ],
  [ { from: 0, to: 2, depart: 0, arrive: 1.85 }, { from: 2, to: 5, depart: 2.3, arrive: 4.7 } ],
  [ { from: 0, to: 3, depart: 0, arrive: 4.3 } ],
  [ { from: 0, to: 3, depart: 0, arrive: 2.7 } ],
  [ { from: 0, to: 3, depart: 0, arrive: 2.55 } ],
  [ { from: 0, to: 4, depart: 0, arrive: 3.9 } ],
  [ { from: 0, to: 1, depart: 0, arrive: 1.1 }, { from: 1, to: 3, depart: 1.4, arrive: 4.2 } ],
  [ { from: 0, to: 1, depart: 0, arrive: 1.2 }, { from: 2, to: 3, depart: 1.3, arrive: 2.55 }, { from: 4, to: 5, depart: 2.65, arrive: 3.9 } ],
  [ { from: 0, to: 1, depart: 0, arrive: 1.4 }, { from: 1, to: 3, depart: 1.7, arrive: 4.4 } ],
  [ { from: 0, to: 3, depart: 0, arrive: 4.85 } ],
];
function easeTrap(x: number): number {
  const a = 0.18, d = 0.22, vmax = 1 / (1 - (a + d) / 2);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (x < a) return vmax * x * x / (2 * a);
  if (x < 1 - d) return vmax * (a / 2 + (x - a));
  const y = 1 - x;
  return 1 - vmax * y * y / (2 * d);
}
function camAt(t: number) {
  const { idx, lt } = shotAt(t);
  const keys = CAMS[idx], moves = CAM_MOVES[idx];
  let a = keys[moves[0].from], b = a, u = 0;
  for (let i = 0; i < moves.length; i++) {
    const mv = moves[i];
    if (lt < mv.depart) { a = b = keys[i === 0 ? mv.from : moves[i - 1].to]; u = 0; break; }
    if (lt <= mv.arrive) { a = keys[mv.from]; b = keys[mv.to]; u = easeTrap((lt - mv.depart) / Math.max(0.001, mv.arrive - mv.depart)); break; }
    if (i === moves.length - 1) { a = b = keys[mv.to]; u = 0; }
  }
  return { pos: lerpV(a.pos, b.pos, u), look: lerpV(a.look, b.look, u), fov: lerpN(a.fov, b.fov, u) };
}

// ---------- cast per shot ----------
function demaraFace(idx: number, lt: number): Face {
  const seq: Record<number, [number, Face][]> = {
    0: [[0, FACES_K.tenang], [2.2, FACES.fokus], [4, FACES.senyum]],
    1: [[0, FACES.smug], [2.0, FACES.senyum], [3.5, FACES.smug]],
    2: [[0, FACES.senyum], [3.2, FACES.tawa], [5, FACES.senyum]],
    3: [[0, FACES.senyum], [2.4, FACES_K.pucat], [4.5, FACES_K.pucat]],
    4: [[0, FACES_K.panik], [4.5, FACES_K.panik]],
    5: [[0, FACES.fokus], [2.6, FACES.datar], [3.8, FACES_K.tenang], [5, FACES_K.tenang]],
    6: [[0, FACES.senyum], [2.2, FACES.tawa], [4.5, FACES.senyum]],
    10: [[0, FACES_K.pucat], [2.4, FACES_K.sedih], [4.5, FACES_K.sedih]],
    11: [[0, FACES_K.tenang], [1.35, FACES.senyum], [2.7, FACES.smug], [4, FACES.smug]],
    12: [[0, FACES_K.sedih], [2.6, FACES.senyum], [4.5, FACES.senyum]],
    13: [[0, FACES.datar], [1.8, FACES.senyum], [5, FACES.senyum]],
  };
  return faceAt(seq[idx] ?? [[0, FACES.senyum], [5, FACES.senyum]], lt, 37);
}
function scalpel(g: THREE.Group, hand: [number, number, number], ang = 0.6) {
  const tool = box(0.07, 0.05, 0.55, MAT.steel, hand[0], hand[1] - 0.05, hand[2] - 0.18);
  tool.rotation.x = ang; g.add(tool);
  g.add(sph(0.10, flat("#fffaf2"), hand[0], hand[1], hand[2]));
}
function castShot(idx: number, lt: number, t: number, cam: [number, number, number]): THREE.Group {
  const g = new THREE.Group();
  if (idx === 0) { // hook operasi
    g.add(opRoom(t, 1));
    tablePatient(g, t, cam, FACES_K.ngantuk);
    const pos: [number, number, number] = [-1.5, 0, 0.6];
    const toolHand: [number, number, number] = [-0.38, 1.78 + Math.sin(t * 3.2) * 0.04, -0.28];
    const p = idlePose(gazePose("pegangDua", 0.85, demaraFace(0, lt), 0.85, 0.24), t, 0.7, 0.55);
    p.head = { turn: 0.85, tilt: 0.24 };
    p.handR = handLocal(toolHand, pos, HS);
    p.handL = handLocal([-0.78, 1.62, 0.35], pos, HS);
    p.lean = [0, 0.16];
    g.add(dchar({ style: "demara", faceVar: "kumisTipis", hat: "none", pos, pose: p, t, phase: 0.7 }, cam));
    scalpel(g, toolHand);
    const npos: [number, number, number] = [1.5, 0, 0.6];
    const np = idlePose(gazePose("pegangDua", -0.85, faceAt([[0, FACES.datar], [4, FACES.senyum]], lt, 53), -0.85), t, 2.0, 0.7);
    np.head = { turn: -0.85 };
    np.handR = handLocal([1.02, 1.18, 0.18], npos, 0.60);
    np.handL = handLocal([1.02, 1.18, 1.02], npos, 0.60);
    g.add(dchar({ style: "perawat", faceVar: "tahiLalat", hat: "perawat", pos: npos, scale: 0.60, pose: np, t, phase: 2.0 }, cam));
    g.add(box(0.62, 0.08, 0.92, MAT.steel, 1.0, 1.25, 0.6));
    g.add(cyl(0.13, 0.1, 0.24, MAT.white, 1.0, 1.41, 0.6, 14));
    // perawat kedua latar + pelaut bawa tandu jauh (kedalaman interior)
    const p2: [number, number, number] = [4.1, 0, -3.1];
    const pp = idlePose(gazePose("pegangDua", -0.6, FACES.datar, -0.6, 0.15), t, 3.3, 0.7);
    pp.head = { turn: -0.6, tilt: 0.15 };
    g.add(dchar({ style: "perawat", faceVar: "bintik", hat: "perawat", pos: p2, scale: 0.58, pose: pp, t, phase: 3.3 }, cam));
  } else if (idx === 1) { // ijazah palsu
    g.add(cabin(t));
    const pos: [number, number, number] = [0.85, 0, -1.15];
    const gazeU = rampM(lt, 1.9, 2.5);
    const headTurn = angLerp(headingTo([0.85, -1.15], [-1.15, -3.4]), headingTo([0.85, -1.15], [cam[0], cam[2]]), gazeU);
    const p = idlePose(gazePose("diri", -0.35, demaraFace(1, lt), headTurn), t, 0.7, 0.8);
    p.head = { turn: headTurn, tilt: -0.05 + gazeU * 0.08 };
    p.handR = handLocal([0.05, 1.78, -2.15], pos, HS); // menunjuk ijazah, lengan bebas kepala
    g.add(dchar({ style: "demara", faceVar: "kumisTipis", hat: "none", pos, pose: p, t, phase: 0.7 }, cam));
  } else if (idx === 2) { // naik kapal, salaman kapten, papan DR CYR
    g.add(shipDeck(t));
    const gw = gangway(); gw.position.set(16.8, -2.85, 19.5); gw.rotation.y = 0.42; g.add(gw);
    deckNPCs(g, t, cam, [12.4, 12.2]);
    const climb = rampM(lt, 0.2, 3.0);
    const dPos: [number, number, number] = [
      lerpN(18.6, 11.55, climb), lerpN(-2.35, 0, climb), lerpN(25.5, 12.6, climb)];
    const capPos: [number, number, number] = [10.35, 0, 11.55];
    const shake = rampM(lt, 3.0, 3.45);
    const meet: [number, number, number] = [10.95, 1.42 + Math.sin(Math.max(0, lt - 3.45) * 9) * 0.07 * shake, 12.05];
    const heading = headingTo([dPos[0], dPos[2]], [10.35, 11.55]);
    const dp = climb < 0.98
      ? gaitPose(gazePose("jalan", heading, demaraFace(2, lt), heading), t, 7.2, 0.85, 0.7)
      : idlePose(gazePose("pegangDua", heading, demaraFace(2, lt), heading), t, 0.7, 0.6);
    dp.head = { turn: heading };
    if (shake > 0) dp.handR = handLocal(lerpV([dPos[0] - 0.4, 1.2, dPos[2] - 0.3], meet, shake), dPos, HS);
    g.add(dchar({ style: "demara", faceVar: "kumisTipis", hat: "none", pos: dPos, pose: dp, t, phase: 0.7 }, cam));
    g.add(box(0.62, 0.85, 0.34, std({ color: "#8a5a33" }), dPos[0] + 0.82, dPos[1] + 0.58, dPos[2] + 0.55));
    const capHeading = headingTo([10.35, 11.55], [dPos[0], dPos[2]]);
    const cp = idlePose(gazePose("pegangDua", capHeading, faceAt([[0, FACES.datar], [3.2, FACES.tawa], [5, FACES.senyum]], lt, 61), capHeading), t, 1.4, 0.7);
    cp.head = { turn: capHeading };
    if (shake > 0) cp.handR = handLocal(lerpV([10.8, 1.25, 11.9], meet, shake), capPos, 0.64);
    g.add(dchar({ style: "kapten", faceVar: "janggutAbu", hat: "kapten", pos: capPos, scale: 0.64, pose: cp, t, phase: 1.4 }, cam));
    if (shake > 0.5) g.add(sph(0.13, flat("#fffaf2"), meet[0], meet[1], meet[2]));
    const npos: [number, number, number] = [9.2, 0, 13.6];
    const np = idlePose(gazePose("angkat", headingTo([9.2, 13.6], [dPos[0], dPos[2]]), FACES.senyum, headingTo([9.2, 13.6], [dPos[0], dPos[2]])), t, 2.2, 0.8);
    np.head = { turn: headingTo([9.2, 13.6], [dPos[0], dPos[2]]) };
    np.handR = handLocal([9.55 + Math.sin(t * 7) * 0.13, 2.05, 13.15], npos, 0.60);
    g.add(dchar({ style: "perawat", faceVar: "tahiLalat", hat: "perawat", pos: npos, scale: 0.60, pose: np, t, phase: 2.2 }, cam));
  } else if (idx === 3) { // 16 terluka diusung masuk bangsal
    g.add(ward());
    for (let i = 0; i < 6; i++) {
      patientInBed(g, -3.3, 4 - i * 3.0, t, cam, { face: FACES_K.ngantuk, phase: i * 2 + 1, blanket: ["#3a6ea8", "#7fd4c9", "#e8a0b8"][i % 3] });
      patientInBed(g, 3.3, 4 - i * 3.0, t, cam, { face: FACES_K.sedih, phase: i * 2 + 2, blanket: ["#5b8fc9", "#e8a0b8", "#3a6ea8"][i % 3] });
    }
    // 4 tandu masuk lorong tengah (total terluka 12 di ranjang + 4 tandu = 16)
    for (let s = 0; s < 4; s++) {
      const zz = 8.2 - lt * 1.35 - s * 3.4;
      const xx = (s % 2 ? 1.25 : -1.25);
      g.add(box(0.95, 0.12, 2.3, std({ color: "#7d8a52" }), xx, 0.95, zz));
      for (const sgn of [-1, 1]) {
        const bpos: [number, number, number] = [xx, 0, zz + sgn * 1.78];
        const heading = Math.PI;
        const bp = gaitPose(gazePose("pegangDua", heading, FACES.fokus, heading, 0.12), t, 7.6, 0.7, s + sgn);
        bp.head = { turn: heading, tilt: 0.12 };
        bp.handR = handLocal([xx + 0.34, 0.95, zz + sgn * 1.12], bpos, 0.60);
        bp.handL = handLocal([xx - 0.34, 0.95, zz + sgn * 1.12], bpos, 0.60);
        g.add(dchar({ style: sgn < 0 ? "pelaut" : "pelaut2", faceVar: s % 2 ? "kumisTebal" : "alisTebal",
          hat: "pelaut", pos: bpos, scale: 0.60, pose: bp, t, phase: s * 2 + sgn }, cam));
      }
      const ppos: [number, number, number] = [xx, 0.55, zz - 0.68];
      const pp = idlePose(gazePose("duduk", Math.PI, FACES_K.ngantuk, Math.PI, 0.15), t, s * 3.1, 0.3);
      pp.head = { turn: Math.PI, tilt: 0.15 }; pp.lean = [0, -0.5];
      g.add(dchar({ style: "pasien", faceVar: "perban", hat: "none", pos: ppos, scale: 0.58, pose: pp, t, phase: s * 3.1 }, cam));
      g.add(box(0.88, 0.15, 1.15, std({ color: "#5b8fc9" }), xx, 1.04, zz + 0.55));
    }
    const dPos: [number, number, number] = [1.75, 0, 3.4];
    const dp = idlePose(gazePose("diri", -0.7, demaraFace(3, lt), headingTo([1.75, 3.4], [-1.2, 5.4]), 0.05), t, 0.7, 0.45);
    dp.head = { turn: headingTo([1.75, 3.4], [-1.2, 5.4]), tilt: 0.05 };
    dp.handR = handLocal([1.5, 1.95, 3.05], dPos, HS); // tangan ke dahi panik
    g.add(dchar({ style: "demara", faceVar: "kumisTipis", hat: "none", pos: dPos, pose: dp, t, phase: 0.7 }, cam));
    if (lt > 2.2) g.add(sweat([1.75, 0, 3.4], t, 4));
    const npos: [number, number, number] = [1.85, 0, 6.15];
    const np = idlePose(gazePose("pegangDua", headingTo([1.85, 6.15], [1.75, 3.4]), faceAt([[0, FACES_K.pucat], [4.5, FACES_K.tidakPercaya]], lt, 53), headingTo([1.85, 6.15], [1.75, 3.4])), t, 2.0, 0.6);
    np.head = { turn: headingTo([1.85, 6.15], [1.75, 3.4]) };
    g.add(dchar({ style: "perawat", faceVar: "tahiLalat", hat: "perawat", pos: npos, scale: 0.60, pose: np, t, phase: 2.0 }, cam));
  } else if (idx === 4) { // baca buku panik
    g.add(cabin(t));
    const pos: [number, number, number] = [0, 0.42, 2.15];
    const readSway = Math.sin(t * 2.3) * 0.30;
    const p = idlePose(gazePose("duduk", Math.PI, demaraFace(4, lt), Math.PI + readSway, 0.30), t, 0.7, 0.5);
    p.head = { turn: Math.PI + readSway, tilt: 0.30 };
    p.lean = [Math.sin(t * 2.3) * 0.05, 0.24];
    p.handR = handLocal([0.72, 1.36, 1.42], pos, HS);
    p.handL = handLocal([-0.72, 1.36, 1.42], pos, HS);
    g.add(dchar({ style: "demara", faceVar: "kumisTipis", hat: "none", pos, pose: p, t, phase: 0.7 }, cam));
    g.add(sweat([0, 0.42, 2.15], t, 6));
    // buku tebal terbuka di meja, tangan di tepi halaman, halaman berbalik cepat
    const bookG = new THREE.Group();
    bookG.position.set(0, 1.5, 1.3); bookG.rotation.x = -0.18; bookG.scale.setScalar(1.1);
    const cover = box(1.7, 1.3, 0.14, std({ color: "#7d2e1e" }), 0, 0, -0.06); bookG.add(cover);
    for (const sgn of [-1, 1]) {
      const page = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.15), std({ map: bookPageTex(), side: THREE.DoubleSide }));
      page.rotation.y = sgn * -0.16;
      page.position.set(sgn * 0.40, 0, 0.05); bookG.add(page);
    }
    const flipU = (t * 1.35) % 1;
    const flipPivot = new THREE.Group();
    flipPivot.position.set(0, 0, 0.09);
    flipPivot.rotation.y = -flipU * Math.PI * 0.92;
    const flip = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.13), std({ map: bookPageTex(), side: THREE.DoubleSide }));
    flip.geometry.translate(0.38, 0, 0);
    flipPivot.add(flip); bookG.add(flipPivot);
    g.add(bookG);
    g.add(box(1.15, 0.85, 0.18, MAT.woodDark, 0, 0.45, 2.92)); // sandaran kursi
    g.add(box(1.15, 0.16, 1.05, MAT.wood, 0, 0.88, 2.2));
  } else if (idx === 5) { // BEAT TERSULIT operasi: cuci tangan -> sarung -> lampu -> alat
    const lampOn = rampM(lt, 3.35, 3.85);
    g.add(opRoom(t, lampOn));
    tablePatient(g, t, cam, lt > 3.6 ? FACES_K.ngantuk : FACES_K.pucat);
    // lintasan Demara: wastafel -> jalan -> posisi operasi
    let dPos: [number, number, number];
    let heading: number;
    if (lt < 1.25) { dPos = [-3.7, 0, 3.15]; heading = Math.PI; }
    else if (lt < 2.25) {
      const u = rampM(lt, 1.25, 2.25);
      dPos = [lerpN(-3.7, -1.65, u), 0, lerpN(3.15, 1.25, u)];
      heading = headingTo([dPos[0], dPos[2]], [-1.65, 1.25]);
    } else { dPos = [-1.65, 0, 1.25]; heading = 0.85; }
    const gloveU = rampM(lt, 2.35, 3.3);
    const toolU = rampM(lt, 3.55, 4.15);
    let dp: Pose3;
    if (lt >= 1.25 && lt < 2.25) {
      dp = gaitPose(gazePose("jalan", heading, demaraFace(5, lt), heading), t, 8.2, 0.9, 0.7);
    } else {
      dp = idlePose(gazePose("pegangDua", heading, demaraFace(5, lt), heading, lt < 1.25 ? 0.26 : 0.12), t, 0.7, 0.5);
    }
    dp.head = { turn: heading, tilt: lt < 1.25 ? 0.26 : 0.14 };
    if (lt < 1.25) { // tangan di bawah keran, digosok bergantian
      const rub = Math.sin(t * 11) * 0.13;
      dp.handR = handLocal([-3.7 + rub, 1.3, 2.22], dPos, HS);
      dp.handL = handLocal([-3.7 - rub, 1.25, 2.22], dPos, HS);
      const stream = cyl(0.04, 0.055, 0.3, std({ color: "#7fd4f7", transparent: true, opacity: 0.85 }), -3.7, 1.4, 2.22, 10);
      stream.castShadow = false; g.add(stream);
      for (let i = 0; i < 6; i++) {
        const u = (t * 2.4 + i / 6) % 1;
        const drop = sph(0.04, flat("#aee6fa"), -3.7 + Math.sin(i * 2.7) * (0.1 + u * 0.24), 1.2 + u * 0.18, 2.22 + Math.cos(i * 2.1) * (0.08 + u * 0.2));
        drop.castShadow = false; g.add(drop);
      }
      g.add(sph(0.24, std({ color: "#ffffff", transparent: true, opacity: 0.75 }), -3.7, 1.1, 2.22));
    } else if (lt >= 2.25 && toolU < 1) { // tangan terangkat menerima sarung
      const raise = rampM(lt, 2.25, 2.6);
      dp.handR = handLocal(lerpV([dPos[0] + 0.4, 1.2, dPos[2] + 0.3], [-1.15, 1.72, 1.75], raise), dPos, HS);
      dp.handL = handLocal(lerpV([dPos[0] - 0.35, 1.15, dPos[2] + 0.3], [-1.5, 1.55, 1.95], raise), dPos, HS);
      if (gloveU > 0.05) { // sarung putih membesar menutupi tangan
        const gs = 0.09 + gloveU * 0.055;
        g.add(sph(gs, flat("#ffffff"), -1.15, 1.72, 1.75));
        g.add(sph(gs * 0.92, flat("#ffffff"), -1.5, 1.55, 1.95));
      }
    }
    if (toolU > 0) { // alat operasi di tangan menuju pasien
      const toolHand = lerpV([-1.15, 1.72, 1.75], [-0.38, 1.8, -0.25], toolU);
      dp.handR = handLocal(toolHand, dPos, HS);
      dp.handL = handLocal([-1.0, 1.66, 0.55], dPos, HS);
      g.add(sph(0.135, flat("#ffffff"), toolHand[0], toolHand[1], toolHand[2]));
      scalpel(g, toolHand as [number, number, number]);
    }
    dp.lean = [0, lt < 1.25 ? 0.18 : 0.12 + toolU * 0.08];
    g.add(dchar({ style: "demara", faceVar: "kumisTipis", hat: "none", pos: dPos, pose: dp, t, phase: 0.7 }, cam));
    // perawat: menunggu -> memakaikan sarung (tangan di sarung Demara) -> mundur bawa nampan
    let nPos: [number, number, number];
    if (lt < 2.25) nPos = [2.9, 0, 2.9];
    else if (lt < 3.5) { const u = rampM(lt, 2.25, 2.65); nPos = [lerpN(2.9, -0.15, u), 0, lerpN(2.9, 2.85, u)]; }
    else { const u = rampM(lt, 3.5, 4.1); nPos = [lerpN(-0.15, 2.3, u), 0, lerpN(2.85, 1.5, u)]; }
    const nHeading = headingTo([nPos[0], nPos[2]], [dPos[0], dPos[2]]);
    const np = idlePose(gazePose("pegangDua", nHeading, faceAt([[0, FACES.datar], [3.4, FACES.fokus], [5, FACES.senyum]], lt, 53), nHeading, 0.14), t, 2.0, 0.6);
    np.head = { turn: nHeading, tilt: 0.14 };
    if (lt >= 2.25 && lt < 3.5) { // tangan perawat memegang sarung di tangan Demara kontak
      const pull = Math.sin(clampM((lt - 2.6) / 0.7) * Math.PI) * 0.10;
      np.handR = handLocal([-1.09 + pull, 1.67, 1.82], nPos, 0.60);
      np.handL = handLocal([-1.44 + pull, 1.5, 2.02], nPos, 0.60);
      np.lean = [0, 0.20];
    } else {
      np.handR = handLocal([nPos[0] - 0.72, 1.30, nPos[2] - 0.38], nPos, 0.60);
      np.handL = handLocal([nPos[0] - 0.72, 1.30, nPos[2] + 0.48], nPos, 0.60);
      g.add(box(0.72, 0.09, 1.0, MAT.steel, nPos[0] - 0.78, 1.38, nPos[2] + 0.05));
    }
    g.add(dchar({ style: "perawat", faceVar: "tahiLalat", hat: "perawat", pos: nPos, scale: 0.60, pose: np, t, phase: 2.0 }, cam));
    const p2: [number, number, number] = [-3.85, 0, -1.45];
    const pp = idlePose(gazePose("pegangDua", headingTo([-3.85, -1.45], [0, 0]), FACES.datar, headingTo([-3.85, -1.45], [0, 0])), t, 3.3, 0.7);
    pp.head = { turn: headingTo([-3.85, -1.45], [0, 0]) };
    g.add(dchar({ style: "perawat", faceVar: "bintik", hat: "perawat", pos: p2, scale: 0.58, pose: pp, t, phase: 3.3 }, cam));
  } else if (idx === 6) { // pasien bangun, deretan bangsal menoleh
    g.add(ward());
    const dZ = lerpN(5.5, -8.5, rampM(lt, 0.3, 4.3));
    const dPos: [number, number, number] = [0, 0, dZ];
    for (let i = 0; i < 8; i++) {
      const bz = 4 - i * 3.0;
      const near = Math.abs(bz - dZ) < 7;
      patientInBed(g, -3.3, bz, t, cam, { face: near ? FACES.tawa : FACES.senyum, wave: near ? 1 : 0,
        thumb: i === 0 ? 1 : 0, lookAt: [0, dZ], phase: i * 2 + 1, blanket: ["#3a6ea8", "#7fd4c9", "#e8a0b8", "#5b8fc9"][i % 4] });
      patientInBed(g, 3.3, bz, t, cam, { face: near ? FACES.senangJelas : FACES.senyum, wave: near ? 1 : 0,
        lookAt: [0, dZ], phase: i * 2 + 2, blanket: ["#5b8fc9", "#e8a0b8", "#3a6ea8", "#7fd4c9"][i % 4] });
    }
    const heading = Math.PI;
    const dp = gaitPose(gazePose("jalan", heading, demaraFace(6, lt),
      headingTo([0, dZ], [lt < 2.2 ? -3.3 : 3.3, dZ - 3])), t, 7.6, 0.85, 0.7);
    dp.head = { turn: headingTo([0, dZ], [lt < 2.2 ? -3.3 : 3.3, dZ - 3]) };
    dp.handR = handLocal([0.62, 2.0 + Math.sin(t * 7) * 0.12, dZ - 0.3], dPos, HS); // melambai balik
    g.add(dchar({ style: "demara", faceVar: "kumisTipis", hat: "none", pos: dPos, pose: dp, t, phase: 0.7 }, cam));
    const npos: [number, number, number] = [-1.75, 0, dZ + 1.7];
    const np = gaitPose(gazePose("jalan", heading, FACES.senyum, headingTo([-1.75, dZ + 1.7], [0, dZ])), t, 7.6, 0.8, 2.0);
    np.head = { turn: headingTo([-1.75, dZ + 1.7], [0, dZ]) };
    g.add(dchar({ style: "perawat", faceVar: "tahiLalat", hat: "perawat", pos: npos, scale: 0.60, pose: np, t, phase: 2.0 }, cam));
  }
  else if (idx === 7) { // koran DOKTER PAHLAWAN pelabuhan
    g.add(port(t));
    const readers: { pos: [number, number, number]; yaw: number; style: string; fv: FaceVarD; hat: HatKind; big?: boolean }[] = [
      { pos: [0.6, 0, 2.2], yaw: 0.35, style: "warga", fv: "kumisTebal", hat: "peci", big: true },
      { pos: [-3.4, 0, -1.5], yaw: 0.7, style: "pelaut", fv: "alisTebal", hat: "pelaut" },
      { pos: [4.8, 0, -2.2], yaw: -0.5, style: "warga2", fv: "bintik", hat: "none" },
      { pos: [-7.5, 0, 3.5], yaw: 0.9, style: "pelaut2", fv: "janggutHitam", hat: "pelaut" },
      { pos: [8.6, 0, 2.8], yaw: -0.8, style: "warga", fv: "tahiLalat", hat: "sanggul" },
      { pos: [2.2, 0, -6.5], yaw: 0.2, style: "pelaut", fv: "kumisTipis", hat: "pelaut" },
      { pos: [-11, 0, -5], yaw: 1.1, style: "warga2", fv: "gigiEmas", hat: "peci" },
      { pos: [12.5, 0, -6], yaw: -1.0, style: "pelaut2", fv: "polos", hat: "pelaut" },
    ];
    readers.forEach((r, i) => {
      const front: [number, number] = [Math.sin(r.yaw), Math.cos(r.yaw)];
      const paperC: [number, number, number] = [r.pos[0] + front[0] * 0.82, 1.10, r.pos[2] + front[1] * 0.82];
      const p = idlePose(gazePose("pegangDua", r.yaw, faceAt([[0, FACES.datar], [1.8, FACES.kagumJelas], [3.5, FACES.tawa]], lt, 70 + i * 13), r.yaw, 0.18), t, i * 1.9, 0.65);
      p.head = { turn: r.yaw, tilt: 0.18 };
      const right: [number, number] = [Math.cos(r.yaw), -Math.sin(r.yaw)];
      const pw = r.big ? 0.62 : 0.50;
      p.handR = handLocal([paperC[0] + right[0] * pw, 0.72, paperC[2] + right[1] * pw], r.pos, 0.61);
      p.handL = handLocal([paperC[0] - right[0] * pw, 0.72, paperC[2] - right[1] * pw], r.pos, 0.61);
      g.add(dchar({ style: r.style, faceVar: r.fv, hat: r.hat, pos: r.pos, scale: r.big ? 0.64 : 0.60, pose: p, t, phase: i * 1.9 }, cam));
      newspaperInHands(g, paperC, r.yaw, 0.22, r.big ? 0.92 : 0.76);
    });
    // pekerja pelabuhan jalan + angkat karung (NPC bergerak)
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.028 + i * 0.27) % 1;
      const x = lerpN(-26, 26, i % 2 ? 1 - u : u);
      const heading = i % 2 ? -Math.PI / 2 : Math.PI / 2;
      const pos: [number, number, number] = [x, 0, -14.5 + i * 1.1];
      const p = gaitPose(gazePose("jalan", heading, FACES.datar, heading), t, 7.4, 0.8, i * 2.3);
      p.head = { turn: heading };
      if (i === 1) p.handR = handLocal([x + 0.3, 1.75, pos[2] - 0.25], pos, 0.61);
      g.add(dchar({ style: i % 2 ? "pelaut2" : "warga2", faceVar: i % 2 ? "janggutHitam" : "alisTebal",
        hat: "pelaut", pos, scale: 0.61, pose: p, t, phase: i * 2.3 }, cam));
      if (i === 1) { const sack = sph(0.42, std({ color: "#c9a86a" }), x + 0.34, 1.98, pos[2] - 0.3); sack.scale.set(0.9, 1.15, 0.9); g.add(sack); }
    }
  } else if (idx === 8) { // ibu tua baca koran
    g.add(houseRoom(t));
    const rock = Math.sin(t * 1.9) * (1 - rampM(lt, 1.2, 1.9)) * 0.05;
    const pos: [number, number, number] = [0, 0.40, 0.78];
    const stopU = rampM(lt, 1.3, 2.0);
    const face = faceAt([[0, FACES.datar], [1.5, FACES_K.bingung], [2.3, FACES_K.tidakPercaya], [3, FACES_K.tidakPercaya]], lt, 83);
    const p = idlePose(gazePose("duduk", 0.15, face, 0.15, 0.24 - stopU * 0.30), t, 5.1, 0.5);
    p.head = { turn: 0.15, tilt: 0.24 - stopU * 0.30 };
    p.lean = [rock * 2, -0.06 + rock];
    const paperC: [number, number, number] = [0.55, 1.22 - stopU * 0.14, 1.48];
    p.handR = handLocal([paperC[0] + 0.50, paperC[1] - 0.42, paperC[2]], pos, 0.58);
    p.handL = handLocal([paperC[0] - 0.50, paperC[1] - 0.42, paperC[2]], pos, 0.58);
    g.add(dchar({ style: "ibu", faceVar: "alisSedih", hat: "sanggulAbu", pos, scale: 0.58, pose: p, t, phase: 5.1 }, cam));
    newspaperInHands(g, paperC, 0.15, 0.30 - stopU * 0.18, 0.82);
    // kursi goyang
    const chair = new THREE.Group();
    chair.add(box(1.25, 0.16, 1.1, MAT.woodDark, 0, 0.82, 0));
    for (const bx of [-0.5, -0.17, 0.17, 0.5]) chair.add(box(0.14, 1.05, 0.12, MAT.woodDark, bx, 1.5, -0.58));
    chair.add(box(1.25, 0.16, 0.14, MAT.woodDark, 0, 2.02, -0.58));
    for (const sx of [-1, 1]) {
      const runner = tube([V3(sx * 0.58, 0.16, -0.85), V3(sx * 0.58, 0.02, 0), V3(sx * 0.58, 0.16, 0.9)], 0.06, MAT.woodDark);
      chair.add(runner);
      chair.add(cyl(0.06, 0.06, 0.9, MAT.woodDark, sx * 0.58, 0.5, -0.42, 8));
      chair.add(cyl(0.06, 0.06, 0.9, MAT.woodDark, sx * 0.58, 0.5, 0.45, 8));
      chair.add(box(0.14, 0.12, 1.05, MAT.wood, sx * 0.66, 1.42, 0));
    }
    chair.position.set(0, 0, 0.62); chair.rotation.x = rock; chair.rotation.y = 0.15;
    g.add(chair);
    // kucing tidur karpet (hidup kecil)
    const cat = sph(0.34, std({ color: "#e8a04e" }), -2.6, 0.22 + Math.sin(t * 2.2) * 0.02, 2.4);
    cat.scale.set(1.25, 0.62, 0.9); g.add(cat);
    g.add(sph(0.22, std({ color: "#e8a04e" }), -3.05, 0.34, 2.25));
    for (const dx of [-0.12, 0.12]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 8), std({ color: "#e8a04e" }));
      ear.position.set(-3.05 + dx, 0.56, 2.25); g.add(ear);
    }
  } else if (idx === 9) { // Cyr asli telepon
    g.add(clinicTown(t));
    // NPC kota di luar jendela jalan
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.03 + i * 0.31) % 1;
      const z = lerpN(14, -44, i % 2 ? 1 - u : u);
      const heading = i % 2 ? 0 : Math.PI;
      const pos: [number, number, number] = [11.5 + (i % 2) * 4.5, -0.1, z];
      const p = gaitPose(gazePose("jalan", heading, FACES.datar, heading), t, 7.2, 0.8, i * 2.1);
      p.head = { turn: heading };
      g.add(dchar({ style: i % 2 ? "warga" : "warga2", faceVar: i % 2 ? "tahiLalat" : "bintik",
        hat: i % 2 ? "sanggul" : "peci", pos, scale: 0.60, pose: p, t, phase: i * 2.1 }, cam));
    }
    tablePatient(g, t, cam, FACES_K.sedih, -3.2, -0.8, 1.38);
    const ring = lt > 1.55 && lt < 3.1;
    if (ring) { // lonceng bergetar + gelombang bunyi
      for (const dx of [-0.24, 0.24])
        g.add(sph(0.19, std({ color: "#ffcf00", metalness: 0.6, roughness: 0.3, emissive: "#7a5210", emissiveIntensity: 0.8 }),
          3.75 + dx * 0.7 + Math.sin(t * 55) * 0.03, 2.34, -3.64));
      for (let i = 0; i < 3; i++) {
        const u = (t * 1.8 + i / 3) % 1;
        const wave = new THREE.Mesh(new THREE.TorusGeometry(0.35 + u * 0.85, 0.035, 8, 28),
          new THREE.MeshBasicMaterial({ color: "#f52a1c", transparent: true, opacity: 0.85 - u * 0.7, toneMapped: false }));
        wave.position.set(3.75, 2.34, -3.45); wave.castShadow = false; g.add(wave);
      }
    }
    // lintasan Cyr: periksa pasien -> dengar -> jalan ke telepon -> angkat
    let cPos: [number, number, number];
    if (lt < 1.9) cPos = [-1.95, 0, -0.65];
    else if (lt < 3.0) { const u = rampM(lt, 1.9, 3.0); cPos = [lerpN(-1.95, 2.7, u), 0, lerpN(-0.65, -3.0, u)]; }
    else cPos = [2.7, 0, -3.0];
    const examine = lt < 1.9;
    const answerU = rampM(lt, 3.05, 3.5);
    const heading = examine ? headingTo([-1.95, -0.65], [-3.2, -1.15])
      : lt < 3.0 ? headingTo([cPos[0], cPos[2]], [2.7, -3.0]) : headingTo([2.7, -3.0], [3.75, -3.78]);
    const cFace = faceAt([[0, FACES.fokus], [1.7, FACES_K.bingung], [3.4, FACES_K.tidakPercaya], [4.5, FACES_K.bingung]], lt, 97);
    let cp: Pose3;
    if (lt >= 1.9 && lt < 3.0) cp = gaitPose(gazePose("jalan", heading, cFace, heading), t, 8.4, 0.95, 1.1);
    else cp = idlePose(gazePose("pegangDua", heading, cFace, heading, examine ? 0.2 : 0.05), t, 1.1, 0.55);
    cp.head = { turn: heading, tilt: examine ? 0.2 : 0.05 };
    if (examine) { // stetoskop: tangan di dada pasien kontak, tabung ke telinga
      const chest: [number, number, number] = [-3.08, 1.74, -1.2];
      cp.handR = handLocal(chest, cPos, 0.60);
      cp.handL = handLocal([-2.5, 1.28, -0.25], cPos, 0.60);
      cp.lean = [0, 0.20];
      g.add(cyl(0.14, 0.17, 0.10, MAT.iron, chest[0], chest[1], chest[2], 16));
      g.add(tube([V3(...chest), V3(-2.65, 2.0, -0.9), V3(-2.18, 1.82, -0.72)], 0.032, MAT.dark));
    } else if (answerU > 0) { // gagang telepon di telinga kontak
      const ear: [number, number, number] = [3.14, 1.88, -3.02];
      const receiver = lerpV([3.66, 1.95, -3.68], ear, answerU);
      cp.handR = handLocal(receiver, cPos, 0.60);
      cp.handL = handLocal([2.42, 1.2, -2.62], cPos, 0.60);
      const rec = box(0.16, 0.62, 0.24, MAT.dark, receiver[0], receiver[1], receiver[2]);
      rec.rotation.z = 0.25; rec.rotation.x = -0.3; g.add(rec);
      g.add(sph(0.15, MAT.dark, receiver[0], receiver[1] + 0.34, receiver[2]));
      g.add(sph(0.15, MAT.dark, receiver[0], receiver[1] - 0.34, receiver[2]));
      g.add(tube([V3(3.75, 1.55, -3.72), V3(3.45, 1.25 + Math.sin(t * 6) * 0.04, -3.45), V3(receiver[0], receiver[1] - 0.36, receiver[2])], 0.026, MAT.dark));
    }
    g.add(dchar({ style: "cyr", faceVar: "kumisAbuKacamata", hat: "none", pos: cPos, scale: 0.60, pose: cp, t, phase: 1.1 }, cam));
    if (lt >= 3.5) g.add(sweat([2.7, 0, -3.0], t, 3));
  } else if (idx === 10) { // borgol dek
    g.add(shipDeck(t));
    deckNPCs(g, t, cam, [0, 4]);
    const dPos: [number, number, number] = [0, 0, 4];
    const dp = idlePose(gazePose("pegangDua", 0.35, demaraFace(10, lt), headingTo([0, 4], [3.2, 6.5]), 0.10), t, 0.7, 0.4);
    dp.head = { turn: headingTo([0, 4], [3.2, 6.5]), tilt: 0.10 };
    const wristR: [number, number, number] = [0.34, 1.12, 4.52];
    const wristL: [number, number, number] = [-0.30, 1.08, 4.58];
    dp.handR = handLocal(wristR, dPos, HS);
    dp.handL = handLocal(wristL, dPos, HS);
    dp.lean = [0, 0.10];
    g.add(dchar({ style: "demara", faceVar: "kumisTipis", hat: "none", pos: dPos, pose: dp, t, phase: 0.7 }, cam));
    for (const w of [wristR, wristL]) { // borgol pergelangan kontak + rantai
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.055, 10, 24), MAT.steel);
      cuff.position.set(w[0], w[1], w[2]); cuff.rotation.x = 1.15; cuff.castShadow = true; g.add(cuff);
      g.add(sph(0.11, flat("#fffaf2"), w[0], w[1] - 0.04, w[2] + 0.05));
    }
    g.add(tube([V3(...wristR), V3(0.02, 0.88, 4.68), V3(...wristL)], 0.035, MAT.steel));
    // polisi memegang lengan Demara kontak
    const polPos: [number, number, number] = [1.45, 0, 4.7];
    const polHeading = headingTo([1.45, 4.7], [0, 4]);
    const polp = idlePose(gazePose("pegangDua", polHeading, FACES.fokus, polHeading), t, 6.1, 0.6);
    polp.head = { turn: polHeading };
    polp.handL = handLocal([0.52, 1.32, 4.42], polPos, 0.64);
    g.add(dchar({ style: "polisi", faceVar: "alisTebal", hat: "polisi", pos: polPos, scale: 0.64, pose: polp, t, phase: 6.1 }, cam));
    // kapten + perawat tidak percaya, gaze Demara
    const capPos: [number, number, number] = [3.2, 0, 6.5];
    const capHeading = headingTo([3.2, 6.5], [0, 4]);
    const capp = idlePose(gazePose("angkat", capHeading, faceAt([[0, FACES_K.tidakPercaya], [2.6, FACES_K.sedih], [4.5, FACES_K.sedih]], lt, 61), capHeading), t, 1.4, 0.7);
    capp.head = { turn: capHeading };
    capp.handR = handLocal([3.05, 2.0, 6.05], capPos, 0.64); // tangan ke dahi
    g.add(dchar({ style: "kapten", faceVar: "janggutAbu", hat: "kapten", pos: capPos, scale: 0.64, pose: capp, t, phase: 1.4 }, cam));
    const npos: [number, number, number] = [-2.7, 0, 6.3];
    const nHeading = headingTo([-2.7, 6.3], [0, 4]);
    const np = idlePose(gazePose("pegangDua", nHeading, faceAt([[0, FACES_K.tidakPercaya], [2.8, FACES_K.sedih], [4.5, FACES_K.sedih]], lt, 53), nHeading), t, 2.0, 0.65);
    np.head = { turn: nHeading };
    np.handR = handLocal([-2.45, 1.72, 5.95], npos, 0.60); // tangan menutup mulut
    np.handL = handLocal([-2.5, 1.72, 6.05], npos, 0.60);
    g.add(dchar({ style: "perawat", faceVar: "tahiLalat", hat: "perawat", pos: npos, scale: 0.60, pose: np, t, phase: 2.0 }, cam));
    // pasien selamat menonton dari ranjang dek
    for (let i = 0; i < 4; i++) {
      const bx = -6.4 + i * 0.1, bz = -1.5 + i * 3.4;
      g.add(bedUnit(bx, bz, ["#3a6ea8", "#7fd4c9", "#e8a0b8", "#5b8fc9"][i]));
      patientInBed(g, bx, bz, t, cam, { face: FACES_K.sedih, lookAt: [0, 4], phase: i * 2 + 1 });
    }
  } else if (idx === 11) { // ganti kostum cepat
    const kind = lt < 1.32 ? "biarawan" : lt < 2.67 ? "guru" : "sipir";
    g.add(costumeSet(kind, t));
    const dPos: [number, number, number] = [0, 0, kind === "guru" ? -2.3 : 0.5];
    const style = kind === "biarawan" ? "biarawan" : kind === "guru" ? "guru" : "sipir";
    const hat: HatKind = kind === "biarawan" ? "hood" : kind === "sipir" ? "polisi" : "none";
    const p = idlePose(gazePose("pegangDua", kind === "guru" ? 2.6 : 0.3, demaraFace(11, lt),
      kind === "guru" ? headingTo([0, -2.3], [1.2, -3.9]) : 0.3), t, 0.7, 0.7);
    p.head = { turn: kind === "guru" ? headingTo([0, -2.3], [1.2, -3.9]) : 0.3 };
    if (kind === "biarawan") { // tangan berdoa kontak + buku doa
      p.handR = handLocal([0.14, 1.62, 1.12], dPos, HS);
      p.handL = handLocal([-0.10, 1.62, 1.14], dPos, HS);
      g.add(box(0.5, 0.68, 0.14, std({ color: "#7d2e1e" }), 0.02, 1.42, 1.18));
      for (let i = 0; i < 5; i++) {
        const pos: [number, number, number] = [-3.1 + (i % 2) * 6.2, 0, 3.05 - Math.floor(i / 2) * 1.7];
        const mp = idlePose(gazePose("pegangDua", 0.1, FACES_K.tenang, 0.1, 0.22), t, i * 2.2, 0.5);
        mp.head = { turn: 0.1, tilt: 0.22 };
        g.add(dchar({ style: "biarawan", faceVar: i % 2 ? "janggutPutih" : "kumisAbu", hat: "hood", pos, scale: 0.60, pose: mp, t, phase: i * 2.2 }, cam));
      }
    } else if (kind === "guru") { // tangan kapur menyentuh papan
      const chalk: [number, number, number] = [1.15, 2.25, -3.78];
      p.handR = handLocal(chalk, dPos, HS);
      p.handL = handLocal([-0.55, 1.25, -1.8], dPos, HS);
      g.add(box(0.07, 0.07, 0.3, MAT.white, chalk[0], chalk[1], chalk[2] + 0.12));
      g.add(sph(0.11, flat("#fffaf2"), chalk[0], chalk[1], chalk[2] + 0.2));
      for (let r = 0; r < 3; r++) for (let cIdx = 0; cIdx < 4; cIdx++) {
        const dx = -4.35 + cIdx * 2.9, dz = 0.4 + r * 2.0;
        const pos: [number, number, number] = [dx, 0.2, dz + 1.02];
        const kp = idlePose(gazePose("duduk", Math.PI, (r + cIdx) % 3 ? FACES.senyum : FACES.tawa,
          headingTo([dx, dz + 1.02], [0, -2.3]), -0.08), t, r * 4 + cIdx, 0.7);
        kp.head = { turn: headingTo([dx, dz + 1.02], [0, -2.3]), tilt: -0.08 };
        kp.handR = handLocal([dx + 0.42, 1.0, dz + 0.35], pos, 0.46);
        g.add(dchar({ style: (r + cIdx) % 2 ? "warga" : "warga2", faceVar: (r + cIdx) % 3 ? "bintik" : "tahiLalat",
          hat: "none", pos, scale: 0.46, pose: kp, t, phase: r * 4 + cIdx }, cam));
      }
    } else { // kepala penjara: kunci besar di tangan kontak
      p.handR = handLocal([0.72, 1.85, 1.05], dPos, HS);
      p.handL = handLocal([-0.55, 1.1, 0.95], dPos, HS);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.055, 10, 26), std({ color: "#c9962e", metalness: 0.65, roughness: 0.3 }));
      ring.position.set(0.78, 1.62, 1.08); ring.castShadow = true; g.add(ring);
      for (let i = 0; i < 3; i++) {
        const key = box(0.09, 0.52, 0.06, std({ color: "#c9962e", metalness: 0.65, roughness: 0.3 }),
          0.62 + i * 0.17, 1.18, 1.08);
        key.rotation.z = (i - 1) * 0.22; g.add(key);
        g.add(box(0.2, 0.09, 0.06, std({ color: "#c9962e", metalness: 0.65, roughness: 0.3 }), 0.68 + i * 0.17, 0.98, 1.08));
      }
      for (let i = 0; i < 5; i++) { // tahanan di sel melambai
        const cx = -5 + i * 2.5;
        const pos: [number, number, number] = [cx, 0.12, -5.0];
        const tp = idlePose(gazePose("angkat", 0.15, FACES.tawa, headingTo([cx, -5.0], [0, 0.5])), t, i * 1.8, 0.8);
        tp.head = { turn: headingTo([cx, -5.0], [0, 0.5]) };
        tp.handR = handLocal([cx + 0.45 + Math.sin(t * 7 + i) * 0.12, 2.05, -4.68], pos, 0.58);
        g.add(dchar({ style: "pasien", faceVar: i % 2 ? "janggutHitam" : "gigiEmas", hat: "none", pos, scale: 0.58, pose: tp, t, phase: i * 1.8 }, cam));
      }
    }
    g.add(dchar({ style, faceVar: "kumisTipis", hat, pos: dPos, scale: 0.66, pose: p, t, phase: 0.7 }, cam));
  } else if (idx === 12) { // payoff 16 pasien melambai, Demara dibawa pergi
    g.add(shipDeck(t));
    deckNPCs(g, t, cam, [0, 2]);
    for (let i = 0; i < 8; i++) { // 16 pasien: 8 ranjang kiri + 8 kanan
      const bz = 9 - i * 3.9;
      g.add(bedUnit(-6.2, bz, ["#3a6ea8", "#7fd4c9", "#e8a0b8", "#5b8fc9"][i % 4]));
      patientInBed(g, -6.2, bz, t, cam, { face: FACES.tawa, wave: 1, lookAt: [0, 2], phase: i * 2 + 1 });
      g.add(bedUnit(6.2, bz, ["#5b8fc9", "#e8a0b8", "#3a6ea8", "#7fd4c9"][i % 4]));
      patientInBed(g, 6.2, bz, t, cam, { face: FACES.senangJelas, wave: 1, lookAt: [0, 2], phase: i * 2 + 2 });
    }
    const walkU = rampM(lt, 0.4, 4.2);
    const dPos: [number, number, number] = [0, 0, lerpN(7.5, -3.5, walkU)];
    const dp = gaitPose(gazePose("jalan", Math.PI, demaraFace(12, lt),
      headingTo([0, dPos[2]], [lt < 2.4 ? -6.2 : 6.2, dPos[2] - 3])), t, 7.4, 0.8, 0.7);
    dp.head = { turn: headingTo([0, dPos[2]], [lt < 2.4 ? -6.2 : 6.2, dPos[2] - 3]) };
    dp.handR = handLocal([0.68, 2.05 + Math.sin(t * 7) * 0.14, dPos[2] - 0.25], dPos, HS);
    g.add(dchar({ style: "demara", faceVar: "kumisTipis", hat: "none", pos: dPos, pose: dp, t, phase: 0.7 }, cam));
    for (const sgn of [-1, 1]) { // dua polisi mengawal, tangan dekat lengan
      const pos: [number, number, number] = [sgn * 1.55, 0, dPos[2] + 0.55];
      const pp = gaitPose(gazePose("jalan", Math.PI, FACES.datar, Math.PI), t, 7.4, 0.8, sgn * 2);
      pp.head = { turn: Math.PI };
      pp.handL = handLocal([sgn * 0.62, 1.35, dPos[2] + 0.1], pos, 0.64);
      g.add(dchar({ style: "polisi", faceVar: sgn < 0 ? "alisTebal" : "kumisTebal", hat: "polisi", pos, scale: 0.64, pose: pp, t, phase: sgn * 2 }, cam));
    }
    const capPos: [number, number, number] = [3.6, 0, 10.5];
    const capp = idlePose(gazePose("angkat", headingTo([3.6, 10.5], [0, dPos[2]]), FACES.senyum, headingTo([3.6, 10.5], [0, dPos[2]])), t, 1.4, 0.8);
    capp.head = { turn: headingTo([3.6, 10.5], [0, dPos[2]]) };
    capp.handR = handLocal([3.95 + Math.sin(t * 6.5) * 0.15, 2.15, 10.1], capPos, 0.64);
    g.add(dchar({ style: "kapten", faceVar: "janggutAbu", hat: "kapten", pos: capPos, scale: 0.64, pose: capp, t, phase: 1.4 }, cam));
    const npos: [number, number, number] = [-3.6, 0, 10.5];
    const np = idlePose(gazePose("angkat", headingTo([-3.6, 10.5], [0, dPos[2]]), FACES.senangJelas, headingTo([-3.6, 10.5], [0, dPos[2]])), t, 2.0, 0.8);
    np.head = { turn: headingTo([-3.6, 10.5], [0, dPos[2]]) };
    np.handR = handLocal([-3.25 + Math.sin(t * 7.2) * 0.15, 2.1, 10.1], npos, 0.60);
    g.add(dchar({ style: "perawat", faceVar: "tahiLalat", hat: "perawat", pos: npos, scale: 0.60, pose: np, t, phase: 2.0 }, cam));
  } else { // 13 sunset: Demara pergi, kapal berlayar mengecil
    const ship = sunsetShip(t);
    ship.position.set(-6, 0, -46);
    ship.scale.setScalar(0.92);
    g.add(ship);
    const quayTex2 = deckTex(); quayTex2.repeat.set(8, 4);
    g.add(box(70, 1.6, 26, std({ map: quayTex2 }), 0, -0.8, 16));
    g.add(crate(-8.5, 12, 1.5)); g.add(crate(9.5, 13, 1.3)); g.add(crate(11, 12.6, 1.0, 1.6));
    for (const [lx, lz] of [[-12, 8], [13, 8]] as const) {
      g.add(cyl(0.1, 0.14, 5.2, MAT.iron, lx, 2.6, lz, 10));
      g.add(sph(0.4, MAT.lampGlow, lx, 5.5, lz));
    }
    const walkU = rampM(lt, 0, 4.6);
    const dPos: [number, number, number] = [lerpN(-2.5, 4.5, walkU), 0, lerpN(7.5, 11.5, walkU)];
    const heading = headingTo([-2.5, 7.5], [4.5, 11.5]);
    const lookBack = rampM(lt, 1.1, 1.7) * (1 - rampM(lt, 2.6, 3.3));
    const headTurn = angLerp(heading, headingTo([dPos[0], dPos[2]], [cam[0], cam[2]]), lookBack);
    const dp = gaitPose(gazePose("jalan", heading, demaraFace(13, lt), headTurn), t, 7.4, 0.85, 0.7);
    dp.head = { turn: headTurn, tilt: -0.04 };
    if (lookBack > 0.4) dp.handR = handLocal([dPos[0] + 0.62, 2.0 + Math.sin(t * 7) * 0.12, dPos[2] - 0.2], dPos, HS);
    g.add(dchar({ style: "demara", faceVar: "kumisTipis", hat: "none", pos: dPos, pose: dp, t, phase: 0.7 }, cam));
    g.add(box(0.62, 0.85, 0.34, std({ color: "#8a5a33" }), dPos[0] - 0.85, 0.58 + Math.abs(Math.sin(t * 7.4)) * 0.06, dPos[2] + 0.42));
    // warga dermaga melambai kecil latar
    for (let i = 0; i < 3; i++) {
      const pos: [number, number, number] = [-7 + i * 2.2, 0, 6.5 - i * 0.8];
      const wp = idlePose(gazePose("angkat", headingTo([pos[0], pos[2]], [dPos[0], dPos[2]]), FACES.senyum, headingTo([pos[0], pos[2]], [dPos[0], dPos[2]])), t, i * 2.4, 0.8);
      wp.head = { turn: headingTo([pos[0], pos[2]], [dPos[0], dPos[2]]) };
      wp.handR = handLocal([pos[0] + 0.55 + Math.sin(t * 7 + i) * 0.14, 2.05, pos[2] - 0.3], pos, 0.60);
      g.add(dchar({ style: i % 2 ? "pelaut" : "warga", faceVar: i % 2 ? "kumisTebal" : "bintik",
        hat: i % 2 ? "pelaut" : "peci", pos, scale: 0.60, pose: wp, t, phase: i * 2.4 }, cam));
    }
  }
  return g;
}
function setupScene(idx: number, lt: number): THREE.Scene {
  const scene = new THREE.Scene();
  const interior = [0, 1, 4, 5].includes(idx);
  scene.fog = new THREE.Fog(idx === 13 ? 0xf2b88a : 0xd9e6ee, interior ? 26 : 55, interior ? 60 : 190);
  const sun = new THREE.DirectionalLight(idx === 13 ? "#ffb36b" : "#ffe2b8", interior ? 2.2 : 2.9);
  sun.position.set(interior ? 6 : -22, interior ? 12 : 30, interior ? 10 : 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -30; sun.shadow.camera.right = 30;
  sun.shadow.camera.top = 30; sun.shadow.camera.bottom = -24;
  sun.shadow.camera.far = 110; sun.shadow.bias = -0.0004;
  scene.add(sun);
  scene.add(new THREE.HemisphereLight("#cfe4ff", "#8a97a3", interior ? 1.05 : 1.2));
  const warm = new THREE.PointLight("#ffc478", interior ? 42 : 26, 30, 1.9);
  warm.position.set(0, 2.9, 3.2); scene.add(warm);
  if (idx === 5 && lt > 3.35) { // cahaya lampu operasi menyala
    const op = new THREE.PointLight("#ffeeb8", 55 * rampM(lt, 3.35, 3.85), 13, 1.8);
    op.position.set(0, 2.45, 0.1); scene.add(op);
  }
  if (idx === 0) {
    const op = new THREE.PointLight("#ffeeb8", 48, 13, 1.8);
    op.position.set(0, 2.45, 0.1); scene.add(op);
  }
  return scene;
}
function makeRenderer(canvas: HTMLCanvasElement, w: number, h: number): THREE.WebGLRenderer {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  gl.setSize(w, h, false);
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.05;
  gl.outputColorSpace = THREE.SRGBColorSpace;
  return gl;
}
function renderFrame(gl: THREE.WebGLRenderer, t: number, camOverride?: CamKey) {
  const { idx, lt } = shotAt(t);
  const { pos, look, fov } = camOverride ?? camAt(t);
  const scene = setupScene(idx, lt);
  scene.add(castShot(idx, lt, t, pos));
  const cam = new THREE.PerspectiveCamera(fov, 720 / 1280, 0.1, 520);
  cam.position.set(...pos); cam.lookAt(...look);
  gl.render(scene, cam); gl.render(scene, cam);
}

// ---------- komponen: film penuh caption + preview momen kunci ----------
const PREVIEW_SEGMENTS: { nama: string; start: number }[] = [
  { nama: "shot1-hook", start: 0 },
  { nama: "shot2-ijazah", start: 2.85 },
  { nama: "shot3-naik-kapal", start: 10.86 },
  { nama: "shot4-bangsal", start: 19.44 },
  { nama: "shot5-buku", start: 27.79 },
  { nama: "shot6-operasi", start: 35.33 },
  { nama: "shot7-bangsal-sembuh", start: 42.53 },
  { nama: "shot8-koran", start: 45.44 },
  { nama: "shot9-ibu", start: 51.19 },
  { nama: "shot10-telepon-cyr", start: 58.69 },
  { nama: "shot11-borgol", start: 64.99 },
  { nama: "shot12a-biarawan", start: 73.0 },
  { nama: "shot12b-guru", start: 75.5 },
  { nama: "shot12c-sipir", start: 78.05 },
  { nama: "shot13-payoff-dek", start: 80.46 },
  { nama: "shot14-sunset", start: 88.4 },
];
export const PREVIEW_TOTAL = PREVIEW_SEGMENTS.length * 60;
function previewTime(frame: number): number {
  const seg = Math.min(PREVIEW_SEGMENTS.length - 1, Math.floor(frame / 60));
  return PREVIEW_SEGMENTS[seg].start + (frame - seg * 60) / 30;
}
const Caption: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: "absolute", left: 0, top: "70.6%", width: 720, transform: "translateY(-50%)",
    textAlign: "center", fontFamily: "'Archivo Black','Arial Black',sans-serif", fontSize: 64,
    fontWeight: 900, color: "#ffffff", letterSpacing: 0.5,
    textShadow: "-4px -4px 0 #000,4px -4px 0 #000,-4px 4px 0 #000,4px 4px 0 #000,-4px 0 0 #000,4px 0 0 #000,0 -4px 0 #000,0 4px 0 #000,0 6px 14px rgba(0,0,0,0.45)" }}>
    {captionAt(t)}
  </div>
);
const FilmFrame: React.FC<{ t: number }> = ({ t }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const refPrev = useRef<HTMLCanvasElement>(null);
  const { idx } = shotAt(t);
  const boundary = idx > 0 ? SHOTS[idx].start : -1;
  const alpha = boundary >= 0 && t - boundary < 0.25 ? Math.max(0, (t - boundary) / 0.25) : 1;
  useEffect(() => {
    const handle = delayRender("demara-frame", { timeoutInMilliseconds: 300000 });
    try {
      if (alpha < 1 && refPrev.current) renderFrame(makeRenderer(refPrev.current, 720, 1280), boundary - 0.01);
      renderFrame(makeRenderer(ref.current!, 720, 1280), t);
      continueRender(handle);
    } catch (e) { cancelRender(e); }
  }, [t]);
  return (
    <div style={{ position: "relative", width: 720, height: 1280, background: "#10131c" }}>
      {alpha < 1 && <canvas ref={refPrev} width={720} height={1280} style={{ position: "absolute", left: 0, top: 0, width: 720, height: 1280 }} />}
      <canvas ref={ref} width={720} height={1280} style={{ position: "absolute", left: 0, top: 0, width: 720, height: 1280, opacity: alpha }} />
      <Caption t={t} />
    </div>
  );
};
export const DemaraFilm: React.FC = () => {
  const frame = useCurrentFrame();
  return <FilmFrame t={frame / 30} />;
};
export const DemaraPreview: React.FC = () => {
  const frame = useCurrentFrame();
  return <FilmFrame t={previewTime(frame)} />;
};
const StillT: React.FC<{ t?: number }> = ({ t = 39.9 }) => <FilmFrame t={t} />;
// beat tersulit operasi: 3 varian framing bukti kontak sarung/lampu/alat
const OP_CAMS: { nama: string; cam: CamKey }[] = [
  { nama: "A samping rantai utuh", cam: { t: 39.9, pos: [3.8, 3.1, 10.6], look: [-0.9, 1.7, 0.8], fov: 54 } },
  { nama: "B dekat kontak sarung", cam: { t: 39.9, pos: [1.2, 2.5, 7.6], look: [-1.5, 1.7, 1.8], fov: 50 } },
  { nama: "C belakang Demara", cam: { t: 39.9, pos: [-4.6, 3.2, 8.6], look: [-0.7, 1.8, 0.6], fov: 52 } },
];
const OpProof: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const handle = delayRender("demara-op-proof", { timeoutInMilliseconds: 600000 });
    try {
      const gl = makeRenderer(ref.current!, 2160, 1320);
      gl.setScissorTest(true);
      OP_CAMS.forEach((c, i) => {
        gl.setViewport(i * 720, 0, 720, 1280); gl.setScissor(i * 720, 0, 720, 1280);
        renderFrame(gl, 39.9, c.cam);
      });
      continueRender(handle);
    } catch (e) { cancelRender(e); }
  }, []);
  return (
    <div style={{ position: "relative", width: 2160, height: 1320, background: "#14181f" }}>
      <canvas ref={ref} width={2160} height={1320} style={{ position: "absolute", left: 0, top: 40, width: 2160, height: 1280 }} />
      {OP_CAMS.map((c, i) => (
        <div key={i} style={{ position: "absolute", left: i * 720, top: 0, width: 720, height: 40,
          color: "#ffffff", fontFamily: "sans-serif", fontSize: 24, fontWeight: 700, lineHeight: "40px", paddingLeft: 14 }}>
          {`Operasi varian ${c.nama} · 39.9s sarung dipakaikan`}
        </div>
      ))}
    </div>
  );
};
const FACE_SHEET: { nama: string; style: string; faceVar?: FaceVarD; hat?: HatKind; face: Face }[] = [
  { nama: "Demara — kumis tipis, alis percaya diri", style: "demara", faceVar: "kumisTipis", hat: "none", face: FACES.smug },
  { nama: "Kapten — janggut abu, alis tebal", style: "kapten", faceVar: "janggutAbu", hat: "kapten", face: FACES.datar },
  { nama: "Perawat — tahi lalat, sanggul, topi palang", style: "perawat", faceVar: "tahiLalat", hat: "perawat", face: FACES.senyum },
  { nama: "Pasien — perban kepala, bintik", style: "pasien", faceVar: "perban", hat: "none", face: FACES.tawa },
  { nama: "Ibu Cyr — sanggul abu, alis sedih", style: "ibu", faceVar: "alisSedih", hat: "sanggulAbu", face: FACES_K.tidakPercaya },
  { nama: "Cyr asli — kumis abu tebal + kacamata", style: "cyr", faceVar: "kumisAbuKacamata", hat: "none", face: FACES_K.bingung },
  { nama: "Polisi — alis tebal, topi dinas", style: "polisi", faceVar: "alisTebal", hat: "polisi", face: FACES.fokus },
  { nama: "Pelaut — kumis tebal, topi pelaut", style: "pelaut", faceVar: "kumisTebal", hat: "pelaut", face: FACES.datar },
  { nama: "Demara biarawan — hood cokelat", style: "biarawan", faceVar: "kumisTipis", hat: "hood", face: FACES_K.tenang },
  { nama: "Demara kepala penjara — topi sipir", style: "sipir", faceVar: "kumisTipis", hat: "polisi", face: FACES.smug },
];
const FaceSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const handle = delayRender("demara-faces", { timeoutInMilliseconds: 600000 });
    try {
      const W = 1800, H = 1500;
      const gl = makeRenderer(ref.current!, W, H);
      gl.setScissorTest(true);
      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#d9e6ee");
      scene.add(new THREE.HemisphereLight("#ffffff", "#8a97a3", 1.2));
      FACE_SHEET.forEach((f, i) => {
        const col = i % 5, row = Math.floor(i / 5);
        gl.setViewport(col * 360, H - (row + 1) * 750, 360, 700);
        gl.setScissor(col * 360, H - (row + 1) * 750, 360, 700);
        const pose = gazePose("diri", 0.25, f.face, 0.25);
        const ch = dchar({ style: f.style, faceVar: f.faceVar, hat: f.hat, pos: [0, 0, 0],
          scale: 0.66, pose, t: 1, phase: i }, [0.4, 1.7, 4.4]);
        scene.add(ch);
        const cam = new THREE.PerspectiveCamera(46, 360 / 700, 0.1, 60);
        cam.position.set(0.4, 1.72, 4.4); cam.lookAt(0, 1.18, 0);
        gl.render(scene, cam);
        scene.remove(ch);
      });
      continueRender(handle);
    } catch (e) { cancelRender(e); }
  }, []);
  return (
    <div style={{ position: "relative", width: 1800, height: 1500, background: "#d9e6ee" }}>
      <canvas ref={ref} width={1800} height={1500} style={{ position: "absolute", left: 0, top: 0, width: 1800, height: 1500 }} />
      {FACE_SHEET.map((f, i) => (
        <div key={i} style={{ position: "absolute", left: (i % 5) * 360 + 10, top: Math.floor(i / 5) * 750 + 706,
          width: 340, color: "#20242e", fontFamily: "sans-serif", fontSize: 21, fontWeight: 700, lineHeight: "26px" }}>
          {f.nama}
        </div>
      ))}
    </div>
  );
};
