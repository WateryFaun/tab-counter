// DUNIA KOBOI — preview motion, keputusan pemilik mengganti setting taman.
// Gaya terkunci chibi Rick + painted-3D gurun. Shot-plan: CATATAN-SHOTPLAN.md
import React, { useEffect, useRef } from "react";
import { cancelRender, continueRender, delayRender, useCurrentFrame } from "remotion";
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
  hero: { stripeA: "#e54826", stripeB: "#e54826", bandana: "#e54826", dots: "#fff", ...skin, seed: 11, hat: null, width: 0.97,
    clothes: [{ t: "plain", color: "#e54826" }, { t: "panel", s0: 0.05, s1: 0.92, a: 0.55, color: "#7a4a21" }, { t: "band", s0: 0.94, s1: 1.06, color: "#ffcf00" }] },
  sheriff: { stripeA: "#1d4fd7", stripeB: "#1d4fd7", bandana: "#1d4fd7", dots: "#fff", ...skin, seed: 21, hat: null, width: 1.05, mark: { t: "mustache" },
    clothes: [{ t: "plain", color: "#1d4fd7" }, { t: "band", s0: 0.05, s1: 0.3, color: "#20242e" }, { t: "buttons", ang: 0, s0: 0.4, s1: 0.9, n: 3, r: 0.04, color: "#ffcf00" }] },
  nona: { stripeA: "#ff4f9a", stripeB: "#ff4f9a", bandana: "#ff4f9a", dots: "#fff", ...skin, seed: 31, hat: null, width: 0.94,
    clothes: [{ t: "plain", color: "#ff4f9a" }, { t: "panel", s0: 0.0, s1: 0.55, a: 0.85, color: "#fff3d6" }, { t: "band", s0: 0.9, s1: 1.02, color: "#c2185b" }] },
  bartender: { stripeA: "#fff3d6", stripeB: "#fff3d6", bandana: "#fff3d6", dots: "#fff", ...skin, seed: 41, hat: null, width: 1.08, mark: { t: "mustache" },
    clothes: [{ t: "plain", color: "#fff3d6" }, { t: "panel", s0: 0.02, s1: 0.95, a: 0.6, color: "#20242e" }, { t: "band", s0: 0.96, s1: 1.07, color: "#f52a1c" }] },
  kakek: { stripeA: "#8a6d4b", stripeB: "#8a6d4b", bandana: "#8a6d4b", dots: "#fff", ...skin, seed: 51, hat: null, width: 0.95,
    clothes: [{ t: "plain", color: "#8a6d4b" }, { t: "panel", s0: 0.05, s1: 0.9, a: 0.5, color: "#5d4630" }] },
  tahanan: { stripeA: "#20242e", stripeB: "#f4efe4", bandana: "#20242e", dots: "#fff", ...skin, seed: 61, hat: null, width: 1.0,
    clothes: [{ t: "plain", color: "#f4efe4" }, { t: "band", s0: 0.25, s1: 0.45, color: "#20242e" }, { t: "band", s0: 0.65, s1: 0.85, color: "#20242e" }] },
  anak: { stripeA: "#ffcf00", stripeB: "#ffcf00", bandana: "#ffcf00", dots: "#fff", ...skin, seed: 71, hat: null, width: 0.9,
    clothes: [{ t: "plain", color: "#ffcf00" }, { t: "band", s0: 0.04, s1: 0.32, color: "#1663ff" }] },
  penjahat: { stripeA: "#20242e", stripeB: "#20242e", bandana: "#20242e", dots: "#fff", ...skin, seed: 81, hat: null, width: 1.02, mark: { t: "scar", side: 1 },
    clothes: [{ t: "plain", color: "#20242e" }, { t: "panel", s0: 0.05, s1: 0.9, a: 0.5, color: "#3a3f4a" }, { t: "band", s0: 0.92, s1: 1.04, color: "#f52a1c" }] },
  petani: { stripeA: "#14b84a", stripeB: "#14b84a", bandana: "#14b84a", dots: "#fff", ...skin, seed: 91, hat: null, width: 1.03,
    clothes: [{ t: "plain", color: "#14b84a" }, { t: "panel", s0: 0.0, s1: 0.6, a: 0.7, color: "#1663ff" }] },
  guru: { stripeA: "#00a3a3", stripeB: "#00a3a3", bandana: "#00a3a3", dots: "#fff", ...skin, seed: 101, hat: null, width: 0.96,
    clothes: [{ t: "plain", color: "#00a3a3" }, { t: "band", s0: 0.55, s1: 0.68, color: "#fff3d6" }] },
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

// ---------- bangunan kota koboi (skala menjulang: false-front 6-7x karakter) ----------
for (const _k of []) {}
const WOOD = {
  saloon: std({ map: woodTex("#a96a38", "#5d3a1a") }),
  saloonDark: std({ map: woodTex("#7d4c24", "#472a10") }),
  bank: std({ map: woodTex("#c99a5b", "#7d5527") }),
  hotel: std({ map: woodTex("#b57a4a", "#6b421f") }),
  store: std({ map: woodTex("#9a7a52", "#5d4630") }),
  jail: std({ map: woodTex("#6e6258", "#3f382f") }),
  pale: std({ map: woodTex("#d9b47e", "#96703e") }),
  roof: std({ map: woodTex("#8a4a2e", "#552a16", false) }),
  dark: std({ color: "#2b2118" }),
  iron: std({ color: "#3a3f4a", roughness: 0.55, metalness: 0.5 }),
  red: std({ color: "#c23a22" }),
  cream: std({ color: "#f3e2b8" }),
};
function building(o: { x: number; z: number; w: number; h: number; d: number; mat: THREE.Material;
  label: string; face: 1 | -1; signBg: string; signFg: string; porch?: boolean; windows?: number }): THREE.Group {
  const g = new THREE.Group();
  const body = box(o.d, o.h, o.w, o.mat, o.x, o.h / 2, o.z); g.add(body);
  // false-front menjulang di atas atap
  const ff = box(0.35, o.h * 0.34, o.w + 0.5, o.mat, o.x - o.face * (o.d / 2 - 0.1), o.h + o.h * 0.15, o.z);
  g.add(ff);
  const roof = box(o.d + 0.8, 0.22, o.w + 0.8, WOOD.roof, o.x, o.h + 0.05, o.z);
  roof.rotation.z = o.face * 0.06; g.add(roof);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(o.w * 0.86, o.w * 0.215),
    std({ map: signTex(o.label, o.signBg, o.signFg) }));
  sign.position.set(o.x - o.face * (o.d / 2 + 0.10), o.h + o.h * 0.15, o.z);
  sign.rotation.y = o.face > 0 ? -Math.PI / 2 : Math.PI / 2;
  g.add(sign);
  const frontX = o.x - o.face * (o.d / 2);
  const nw = o.windows ?? 3;
  for (let i = 0; i < nw; i++) {
    const wz = o.z - o.w / 2 + (i + 0.5) * (o.w / nw);
    const win = box(0.12, 1.5, 1.05, std({ color: "#9fd4e8", emissive: "#3a6a7a", emissiveIntensity: 0.35 }),
      frontX - o.face * 0.04, o.h * 0.62, wz);
    g.add(win);
    g.add(box(0.16, 1.66, 0.14, WOOD.dark, frontX - o.face * 0.05, o.h * 0.62, wz - 0.58));
    g.add(box(0.16, 1.66, 0.14, WOOD.dark, frontX - o.face * 0.05, o.h * 0.62, wz + 0.58));
    g.add(box(0.16, 0.14, 1.3, WOOD.dark, frontX - o.face * 0.05, o.h * 0.62 + 0.82, wz));
  }
  if (o.porch) {
    const deck = box(2.4, 0.22, o.w, WOOD.pale, frontX - o.face * 1.2, 0.11, o.z);
    g.add(deck);
    const proof = box(2.7, 0.16, o.w + 0.4, WOOD.roof, frontX - o.face * 1.25, 3.35, o.z);
    proof.rotation.z = o.face * 0.10; g.add(proof);
    for (const dz of [-o.w / 2 + 0.4, 0, o.w / 2 - 0.4])
      g.add(cyl(0.11, 0.13, 3.3, WOOD.saloonDark, frontX - o.face * 2.25, 1.65, o.z + dz, 10));
  }
  return g;
}
function cactus(x: number, z: number, s: number, seed: number): THREE.Group {
  const g = new THREE.Group();
  const mat = std({ color: "#2e8b57" });
  const mat2 = std({ color: "#37a568" });
  const trunk = cyl(0.34 * s, 0.42 * s, 3.4 * s, mat, 0, 1.7 * s, 0, 14); g.add(trunk);
  g.add(sph(0.34 * s, mat2, 0, 3.4 * s, 0));
  for (const sd of [-1, 1]) {
    const ay = (1.7 + rnd(seed + sd) * 0.7) * s;
    const horiz = cyl(0.17 * s, 0.19 * s, 0.85 * s, mat, sd * 0.62 * s, ay, 0, 12);
    horiz.rotation.z = Math.PI / 2; g.add(horiz);
    g.add(cyl(0.16 * s, 0.18 * s, 1.15 * s, mat2, sd * 1.02 * s, ay + 0.55 * s, 0, 12));
    g.add(sph(0.16 * s, mat2, sd * 1.02 * s, ay + 1.12 * s, 0));
  }
  const flower = sph(0.13 * s, flat("#ff4f9a"), 0, 3.78 * s, 0); g.add(flower);
  g.position.set(x, 0, z); g.rotation.y = rnd(seed) * 3;
  return g;
}
function mesa(x: number, z: number, w: number, h: number, seed: number): THREE.Group {
  const g = new THREE.Group();
  const cols = ["#c96f3f", "#b85c32", "#d9824f", "#a8502c"];
  let y = 0;
  for (let i = 0; i < 5; i++) {
    const lh = h / 5, shrink = 1 - i * 0.09;
    const geo = new THREE.CylinderGeometry(w * shrink * 0.52, w * shrink * 0.58, lh, 9);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let vI = 0; vI < pos.count; vI++) { // bentuk batu tidak beraturan, bukan cakram
      const px = pos.getX(vI), pz = pos.getZ(vI);
      const n = 1 + (rnd(seed * 10 + i * 3 + Math.round(Math.atan2(pz, px) * 3)) - 0.5) * 0.34;
      pos.setX(vI, px * n); pos.setZ(vI, pz * n * 0.62);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, std({ color: cols[i % 4] }));
    m.position.y = y + lh / 2; m.rotation.y = rnd(seed + i) * 0.7;
    g.add(m); y += lh;
  }
  g.position.set(x, 0, z);
  return g;
}
function barrel(x: number, z: number): THREE.Group {
  const g = new THREE.Group();
  g.add(cyl(0.34, 0.30, 0.85, WOOD.hotel, 0, 0.43, 0, 14));
  for (const y of [0.16, 0.46, 0.74]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.028, 8, 22), WOOD.iron);
    ring.rotation.x = Math.PI / 2; ring.position.y = y; g.add(ring);
  }
  g.position.set(x, 0, z); return g;
}
function fenceRun(x0: number, z0: number, x1: number, z1: number): THREE.Group {
  const g = new THREE.Group();
  const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(len / 1.7));
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    g.add(box(0.16, 1.25, 0.16, WOOD.saloonDark, x0 + (x1 - x0) * u, 0.62, z0 + (z1 - z0) * u));
  }
  for (const y of [0.55, 1.02]) {
    const rail = box(0.09, 0.15, len, WOOD.hotel, (x0 + x1) / 2, y, (z0 + z1) / 2);
    rail.rotation.y = Math.atan2(x1 - x0, z1 - z0); g.add(rail);
  }
  return g;
}
function buildWorld(): THREE.Group {
  const g = new THREE.Group();
  // langit kubah painted + awan volumetrik berlapis
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 28, 16),
    new THREE.MeshBasicMaterial({ map: skyTex(), side: THREE.BackSide, toneMapped: false, fog: false }));
  sky.position.y = 8; g.add(sky);
  for (let i = 0; i < 16; i++) {
    const cloud = new THREE.Group();
    const cm = std({ color: "#ffffff", emissive: "#dfeaf5", emissiveIntensity: 0.55 });
    const cm2 = std({ color: "#c9d9ee", emissive: "#aebfd8", emissiveIntensity: 0.4 });
    for (let j = 0; j < 5; j++) {
      const puff = sph(1.6 + rnd(i * 7 + j) * 2.2, j % 2 ? cm2 : cm, j * 2.1 - 4 + rnd(j + i) * 1.4, rnd(j * 3 + i) * 0.9, rnd(j + i * 2) * 1.6);
      puff.scale.y = 0.55; puff.castShadow = false; cloud.add(puff);
    }
    cloud.position.set(-55 + rnd(i + 20) * 110, 24 + rnd(i + 30) * 13, -58 + rnd(i + 40) * 46);
    g.add(cloud);
  }
  // tanah gurun + jalan kota
  const sand = sandTex(); sand.repeat.set(14, 14);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(190, 190), std({ map: sand }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  const streetTex = sandTex(); streetTex.repeat.set(2, 12);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 58),
    std({ map: streetTex, color: "#d9b083" }));
  street.rotation.x = -Math.PI / 2; street.position.set(0, 0.02, 0); street.receiveShadow = true; g.add(street);
  for (const sx of [-1, 1]) { // trotoar papan
    const walk = box(2.6, 0.16, 46, WOOD.pale, sx * 5.6, 0.08, 0);
    g.add(walk);
  }
  // bangunan utama dua sisi jalan (kota utuh, menjulang)
  g.add(building({ x: -9.2, z: 3, w: 11, h: 7.2, d: 6, mat: WOOD.saloon, label: "SALOON", face: -1, signBg: "#5d3a1a", signFg: "#ffd98a", porch: true, windows: 4 }));
  g.add(building({ x: -9.4, z: -7.5, w: 9, h: 8.4, d: 6, mat: WOOD.hotel, label: "HOTEL", face: -1, signBg: "#7d2e1e", signFg: "#fff3d6", porch: true, windows: 3 }));
  g.add(building({ x: -9.2, z: 13.5, w: 8, h: 6.2, d: 6, mat: WOOD.store, label: "GUNS", face: -1, signBg: "#2b2118", signFg: "#ffd98a", porch: true, windows: 2 }));
  g.add(building({ x: 9.2, z: 8.5, w: 9, h: 7.8, d: 6, mat: WOOD.bank, label: "BANK", face: 1, signBg: "#274a2e", signFg: "#ffe9a8", porch: true, windows: 3 }));
  g.add(building({ x: 9.2, z: -0.5, w: 8, h: 6.4, d: 6, mat: WOOD.store, label: "STORE", face: 1, signBg: "#5d3a1a", signFg: "#fff3d6", porch: true, windows: 3 }));
  g.add(building({ x: 9.4, z: -10, w: 8.5, h: 6.8, d: 6, mat: WOOD.jail, label: "JAIL", face: 1, signBg: "#20242e", signFg: "#f4efe4", porch: true, windows: 2 }));
  // deret jauh lanjutan ke horizon
  g.add(building({ x: -10, z: -17, w: 8, h: 7, d: 6, mat: WOOD.bank, label: "DEPOT", face: -1, signBg: "#5d3a1a", signFg: "#fff3d6", windows: 2 }));
  g.add(building({ x: 10.5, z: 24.5, w: 8, h: 6.6, d: 6, mat: WOOD.hotel, label: "CAFE", face: 1, signBg: "#7d2e1e", signFg: "#fff3d6", porch: true, windows: 2 }));
  g.add(building({ x: -11, z: 22, w: 9, h: 7.4, d: 6, mat: WOOD.saloon, label: "STABLE", face: -1, signBg: "#5d3a1a", signFg: "#ffd98a", windows: 2 }));
  // gerbang kota + poster WANTED
  for (const sx of [-1, 1]) g.add(cyl(0.24, 0.30, 7.6, WOOD.saloonDark, sx * 4.6, 3.8, 20.5, 12));
  const arch = box(10.4, 1.5, 0.4, WOOD.saloon, 0, 7.3, 20.5); g.add(arch);
  const archSign = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 1.3), std({ map: signTex("DUSTY GULCH", "#5d3a1a", "#ffd98a") }));
  archSign.position.set(0, 7.3, 20.74); g.add(archSign);
  const posterBoard = box(1.7, 2.3, 0.16, WOOD.pale, 3.95, 1.35, 9.1);
  posterBoard.rotation.y = -0.47; g.add(posterBoard);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.7), std({ map: posterTex() }));
  poster.position.set(3.90, 1.42, 9.19); poster.rotation.y = -0.47; g.add(poster);
  g.add(cyl(0.09, 0.11, 1.5, WOOD.saloonDark, 4.15, 0.75, 9.35, 8));
  // rel kereta melintang belakang kota
  for (const dz of [-0.75, 0.75]) g.add(box(90, 0.14, 0.14, WOOD.iron, 0, 0.22, -17 + dz));
  for (let i = 0; i < 46; i++) g.add(box(0.34, 0.12, 2.5, WOOD.saloonDark, -42 + i * 1.9, 0.08, -17));
  const gravel = box(90, 0.1, 3.6, std({ color: "#9a7a5c" }), 0, 0.03, -17); g.add(gravel);
  for (const sx of [-1, 1]) { // palang perlintasan
    g.add(cyl(0.09, 0.11, 3.4, WOOD.pale, sx * 5.0, 1.7, -15.2, 8));
    const cross = box(1.5, 0.24, 0.08, WOOD.red, sx * 5.0, 3.25, -15.2);
    cross.rotation.z = 0.6; g.add(cross);
    const cross2 = box(1.5, 0.24, 0.08, WOOD.cream, sx * 5.0, 3.25, -15.2);
    cross2.rotation.z = -0.6; g.add(cross2);
  }
  // menara air raksasa + lonceng (lonceng dinamis di cast)
  const tower = new THREE.Group();
  for (const [lx, lz] of [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7]] as const) {
    const leg = cyl(0.17, 0.22, 11.5, WOOD.saloonDark, lx * 0.82, 5.6, lz * 0.82, 10);
    leg.rotation.z = lx > 0 ? 0.055 : -0.055; leg.rotation.x = lz > 0 ? -0.055 : 0.055; tower.add(leg);
  }
  for (const y of [3.2, 6.4, 9.2]) {
    tower.add(box(3.6, 0.2, 0.2, WOOD.hotel, 0, y, -1.55));
    tower.add(box(3.6, 0.2, 0.2, WOOD.hotel, 0, y, 1.55));
    tower.add(box(0.2, 0.2, 3.6, WOOD.hotel, -1.55, y, 0));
    tower.add(box(0.2, 0.2, 3.6, WOOD.hotel, 1.55, y, 0));
  }
  const tank = cyl(2.75, 2.9, 3.6, WOOD.hotel, 0, 13.0, 0, 22); tower.add(tank);
  const tankRoof = new THREE.Mesh(new THREE.ConeGeometry(3.25, 1.7, 22), WOOD.roof);
  tankRoof.position.y = 15.6; tankRoof.castShadow = true; tower.add(tankRoof);
  for (const y of [11.7, 13.0, 14.3]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(2.86, 0.07, 8, 36), WOOD.iron);
    band.rotation.x = Math.PI / 2; band.position.y = y; tower.add(band);
  }
  tower.position.set(12.5, 0, -20); g.add(tower);
  // koral kuda kiri-depan (B4), pagar rendah supaya rantai terbaca
  g.add(fenceRun(4.2, 12.5, 11.5, 12.5));
  g.add(fenceRun(4.2, 18.5, 11.5, 18.5));
  g.add(fenceRun(11.5, 12.5, 11.5, 18.5));
  g.add(fenceRun(4.2, 12.5, 4.2, 14.6));
  g.add(fenceRun(4.2, 16.4, 4.2, 18.5));
  // kaktus raksasa + semak kering + batu
  g.add(cactus(-6.8, 17.5, 1.5, 3)); g.add(cactus(13.2, 11.2, 1.25, 5));
  g.add(cactus(-13.5, -3, 1.7, 7)); g.add(cactus(14.5, 3, 1.45, 9));
  g.add(cactus(-7.2, -13.5, 1.15, 11)); g.add(cactus(6.9, -14.2, 1.0, 13));
  for (let i = 0; i < 26; i++) {
    const bx = -16 + rnd(i + 80) * 32, bz = -22 + rnd(i + 90) * 46;
    if (Math.abs(bx) < 5.4) continue;
    const rock = sph(0.28 + rnd(i) * 0.5, std({ color: ["#b08968", "#96703e", "#c49a6c"][i % 3] }), bx, 0.14, bz);
    rock.scale.y = 0.55; g.add(rock);
  }
  // tong, peti, tiang ikat kuda, palung air, gerobak
  g.add(barrel(-5.1, 8.6)); g.add(barrel(-5.6, 9.4)); g.add(barrel(5.3, 4.6));
  g.add(barrel(5.2, -6.4)); g.add(barrel(-5.2, -4.4));
  g.add(box(0.95, 0.95, 0.95, WOOD.pale, 5.5, 0.48, 11.8));
  g.add(box(0.8, 0.8, 0.8, WOOD.hotel, 5.4, 1.35, 11.9));
  g.add(box(0.95, 0.95, 0.95, WOOD.pale, -5.5, 0.48, -10.8));
  for (const [px, pz] of [[-4.9, 0.2], [4.9, 6.2], [-4.9, -8.8]] as const) {
    g.add(cyl(0.09, 0.11, 1.15, WOOD.saloonDark, px, 0.57, pz, 8));
    g.add(box(1.7, 0.11, 0.11, WOOD.hotel, px, 1.05, pz));
  }
  const trough = box(2.2, 0.5, 0.8, WOOD.hotel, -5.3, 0.25, 10.6); g.add(trough);
  const water = box(2.0, 0.08, 0.62, std({ color: "#3fa7d6", roughness: 0.25 }), -5.3, 0.48, 10.6); g.add(water);
  const wagon = new THREE.Group();
  wagon.add(box(2.6, 0.75, 1.5, WOOD.hotel, 0, 0.95, 0));
  wagon.add(box(2.7, 0.14, 1.6, WOOD.saloonDark, 0, 1.38, 0));
  for (const [wx, wz, wr] of [[-1.0, 0.82, 0.62], [1.0, 0.82, 0.62], [-1.0, -0.82, 0.62], [1.0, -0.82, 0.62]] as const) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(wr, 0.09, 8, 24), WOOD.saloonDark);
    wheel.position.set(wx, wr, wz); wheel.castShadow = true; wagon.add(wheel);
    for (let s = 0; s < 6; s++) {
      const spoke = cyl(0.035, 0.035, wr * 2, WOOD.pale, wx, wr, wz, 6);
      spoke.rotation.x = (s / 6) * Math.PI; wagon.add(spoke);
    }
  }
  const hay = sph(0.85, std({ color: "#e8c766" }), -0.5, 1.65, 0); hay.scale.set(1.4, 0.65, 0.9); wagon.add(hay);
  wagon.position.set(-6.6, 0, 16.8); wagon.rotation.y = 0.5; g.add(wagon);
  // mesa berkabut horizon + bukit jauh
  g.add(mesa(-34, -52, 34, 17, 3)); g.add(mesa(6, -60, 44, 21, 5));
  g.add(mesa(42, -50, 30, 15, 7)); g.add(mesa(-52, -28, 26, 13, 9));
  g.add(mesa(54, -24, 28, 14, 11)); g.add(mesa(-40, 26, 30, 12, 13));
  g.add(mesa(44, 30, 32, 13, 15));
  // lampu jalan minyak
  for (const [px, pz] of [[-4.8, 6.8], [4.8, 1.8], [-4.8, -5.6], [4.8, -12.6]] as const) {
    g.add(cyl(0.07, 0.09, 3.1, WOOD.dark, px, 1.55, pz, 8));
    const lampBox = box(0.42, 0.52, 0.42, std({ color: "#ffdf8a", emissive: "#a86f10", emissiveIntensity: 0.5 }), px, 3.3, pz);
    g.add(lampBox);
    g.add(box(0.56, 0.1, 0.56, WOOD.dark, px, 3.62, pz));
  }
  return g;
}

// ---------- kamera Rick: cut di batas beat, push-in, tahan bukti, pull-back ----------
type CamKey = { t: number; pos: [number, number, number]; look: [number, number, number]; fov: number };
const CAM_KEYS: CamKey[] = [
  { t: 0.0, pos: [7.5, 4.2, 20.5], look: [-2.5, 1.7, 6.0], fov: 57 },
  { t: 0.9, pos: [2.6, 2.7, 11.5], look: [-3.2, 1.4, 3.8], fov: 54 },
  { t: 1.4, pos: [0.9, 2.35, 8.2], look: [-4.9, 1.3, 0.5], fov: 52 },
  { t: 2.05, pos: [0.65, 2.3, 7.8], look: [-5.0, 1.3, 0.4], fov: 52 },
  { t: 2.8, pos: [3.2, 3.8, 12.5], look: [-3.4, 1.9, 2.4], fov: 57 },
  { t: 2.8, pos: [0.8, 2.9, 13.8], look: [-5.0, 1.4, 5.6], fov: 56 },
  { t: 3.7, pos: [-0.1, 2.4, 12.4], look: [-5.0, 1.3, 5.6], fov: 53 },
  { t: 4.2, pos: [-0.45, 2.3, 11.9], look: [-5.05, 1.25, 5.6], fov: 52 },
  { t: 4.95, pos: [-0.5, 2.3, 11.75], look: [-5.05, 1.25, 5.6], fov: 52 },
  { t: 5.6, pos: [1.6, 3.9, 15.2], look: [-3.6, 1.8, 4.2], fov: 57 },
  { t: 5.6, pos: [-1.2, 2.7, 17.8], look: [2.6, 1.5, 10.9], fov: 55 },
  { t: 6.5, pos: [-0.7, 2.4, 16.9], look: [2.7, 1.4, 10.8], fov: 53 },
  { t: 7.0, pos: [-0.35, 2.3, 16.2], look: [2.5, 1.4, 10.6], fov: 52 },
  { t: 7.7, pos: [-2.4, 3.3, 17.6], look: [0.8, 1.9, -1.0], fov: 56 },
  { t: 8.4, pos: [-3.4, 4.1, 18.6], look: [0.0, 2.1, -8.0], fov: 57 },
  { t: 8.4, pos: [-0.6, 3.0, 23.5], look: [6.2, 1.4, 15.4], fov: 56 },
  { t: 9.1, pos: [-0.1, 2.6, 22.2], look: [6.1, 1.4, 15.4], fov: 53 },
  { t: 9.6, pos: [1.1, 2.4, 21.9], look: [6.4, 1.3, 15.3], fov: 52 },
  { t: 10.25, pos: [1.05, 2.4, 21.7], look: [6.4, 1.3, 15.3], fov: 52 },
  { t: 10.8, pos: [-1.2, 3.9, 24.2], look: [5.2, 1.8, 14.5], fov: 57 },
  { t: 10.8, pos: [-0.6, 2.9, -2.2], look: [4.9, 1.4, -9.4], fov: 56 },
  { t: 11.7, pos: [0.1, 2.5, -3.4], look: [4.85, 1.3, -9.2], fov: 53 },
  { t: 12.2, pos: [-0.5, 2.6, -2.4], look: [5.2, 1.35, -10.3], fov: 54 },
  { t: 12.85, pos: [-0.55, 2.6, -2.55], look: [5.25, 1.35, -10.4], fov: 54 },
  { t: 13.4, pos: [-3.6, 5.8, 3.5], look: [2.0, 2.4, -8.0], fov: 57 },
  { t: 14.0, pos: [-5.0, 7.4, 11.0], look: [0.0, 2.6, -6.0], fov: 57 },
];
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerp3 = (a: [number, number, number], b: [number, number, number], u: number): [number, number, number] =>
  [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
function camAt(t: number) {
  let i = 0;
  while (i < CAM_KEYS.length - 2 && t > CAM_KEYS[i + 1].t) i++;
  const a = CAM_KEYS[i], b = CAM_KEYS[i + 1];
  const u0 = clamp01((t - a.t) / Math.max(0.001, b.t - a.t));
  const u = u0 * u0 * (3 - 2 * u0);
  const pos = lerp3(a.pos, b.pos, u), look = lerp3(a.look, b.look, u);
  pos[0] += 0.04 * Math.sin(t * 1.3); pos[1] += 0.018 * Math.sin(t * 1.05 + 1.3);
  return { pos, look, fov: lerp(a.fov, b.fov, u) };
}
const headingTo = (from: [number, number], to: [number, number]) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const angLerp = (a: number, b: number, u: number) => {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
  return a + d * u;
};
// tangan dunia -> lokal pose (kontak persis di titik objek)
const handLocal = (w: [number, number, number], pos: [number, number, number], scale: number): [number, number, number] =>
  [(w[0] - pos[0]) / scale, (w[1] - pos[1]) / scale, (w[2] - pos[2]) / scale];
const FACES_K: Record<string, Face> = {
  ...FACES,
  marah: { eyes: "moon", lid: 0.3, mouth: "line", mouthTilt: 0.25, brows: { ang: 0.65, height: -0.02 } },
  ngantuk: { eyes: "line", mouth: "o", mouthScale: 0.7, brows: { ang: -0.1, height: 0.0 } },
  gigi: { eyes: "arc", mouth: "teeth", brows: { ang: -0.2, height: 0.05 } },
  melirik: { eyes: "moon", lid: 0.45, mouth: "smirk", brows: { ang: -0.35, height: 0.06 } },
};
interface KChar {
  style: string; faceVar?: FaceVar; hatColor?: string; hatBand?: string; sunHat?: boolean; bunHair?: boolean;
  pos: [number, number, number]; scale?: number; pose: Pose3; t: number; phase: number;
}
function kchar(o: KChar, camPos: [number, number, number]): THREE.Group {
  const scale = o.scale ?? 0.62;
  const camLocal: [number, number, number] = [(camPos[0] - o.pos[0]) / scale, (camPos[1] - o.pos[1]) / scale, (camPos[2] - o.pos[2]) / scale];
  const camHeading = Math.atan2(camPos[0] - o.pos[0], camPos[2] - o.pos[2]);
  const rawHead = o.pose.head?.turn ?? o.pose.turn;
  o.pose.head = { ...(o.pose.head ?? {}), turn: angLerp(rawHead, camHeading, 0.42) };
  const c = buildCharacter(o.pose, STYLES[o.style], { cam: camLocal, light: SUN, ground: -o.pos[1] / scale, shadowStrength: 0.30 });
  flattenCharacter(c);
  headOutline(c, camLocal);
  applyFaceVar(c, o.pose, o.faceVar);
  const headY = o.pose.hips[1] + 1.535;
  const headTurn = o.pose.head?.turn ?? o.pose.turn;
  const hat = o.sunHat ? sunHat("#f6c453", "#c2185b") : o.bunHair ? bun("#4a3226")
    : cowboyHat(o.hatColor ?? "#7a4a21", o.hatBand ?? "#f52a1c");
  hat.position.set(0, headY - 0.10, 0);
  hat.rotation.y = headTurn;
  hat.rotation.z = Math.sin(o.t * 5.0 + o.phase - 0.9) * 0.045;
  hat.rotation.x = Math.sin(o.t * 4.0 + o.phase - 0.6) * 0.03;
  c.add(hat);
  c.scale.setScalar(scale);
  c.position.set(...o.pos);
  c.rotation.z = Math.sin(o.t * 2.1 + o.phase) * 0.014;
  c.traverse((m) => { if (m instanceof THREE.Mesh && !m.userData.noShadow && !(m.material as THREE.Material).transparent) m.castShadow = true; });
  return c;
}
function gazePose(kind: PoseKind, turn: number, face: Face, headTurn: number, headTilt = 0): Pose3 {
  const p = makePose(kind, turn, face);
  p.head = { turn: headTurn, tilt: headTilt };
  return p;
}
// ---------- kuda liar ----------
function horse(t: number, caught: number): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = std({ color: "#8a5a33" });
  const darkMat = std({ color: "#4a3226" });
  const rear = caught * Math.sin(clamp01((t - 9.6) / 0.5) * Math.PI) * 0.16;
  const body = sph(0.62, bodyMat, 0, 1.18, 0); body.scale.set(1.55, 0.92, 0.78); g.add(body);
  const chest = sph(0.5, bodyMat, 0.78, 1.22, 0); chest.scale.set(0.9, 1.0, 0.85); g.add(chest);
  const neckAng = -0.75 - rear * 1.6 + Math.sin(t * 2.2) * 0.04;
  const neck = cyl(0.24, 0.36, 1.05, bodyMat, 1.18, 1.62, 0, 14);
  neck.rotation.z = neckAng; g.add(neck);
  const headPos = V3(1.18 + Math.sin(-neckAng) * 0.62, 1.62 + Math.cos(neckAng) * 0.62, 0);
  const head = sph(0.34, bodyMat, headPos.x, headPos.y, 0); head.scale.set(1.55, 0.78, 0.72);
  head.rotation.z = -0.5 - rear; g.add(head);
  const muzzle = sph(0.2, std({ color: "#c99a6b" }), headPos.x + 0.42, headPos.y - 0.16, 0);
  muzzle.scale.set(1.2, 0.8, 0.8); g.add(muzzle);
  const blaze = box(0.5, 0.1, 0.16, flat("#fffaf2"), headPos.x + 0.22, headPos.y + 0.14, 0);
  blaze.rotation.z = -0.5; g.add(blaze);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 10), bodyMat);
    ear.position.set(headPos.x - 0.28, headPos.y + 0.32, s * 0.16);
    ear.rotation.z = 0.3 + rear * 2; ear.castShadow = true; g.add(ear);
    const eye = sph(0.055, flat(INK), headPos.x + 0.12, headPos.y + 0.10, s * 0.235);
    g.add(eye);
  }
  const mane = box(0.95, 0.34, 0.12, darkMat, 1.02, 1.86, 0);
  mane.rotation.z = neckAng + 0.25; g.add(mane);
  const trot = caught > 0.5 ? 0 : 1;
  const legPos: [number, number, number][] = [[0.72, 0, 0.30], [0.72, 0, -0.30], [-0.78, 0, 0.30], [-0.78, 0, -0.30]];
  legPos.forEach(([lx, , lz], i) => {
    const ph = t * 7 + (i % 2) * Math.PI + (i > 1 ? 0.6 : 0);
    const lift = Math.max(0, Math.sin(ph)) * 0.16 * trot + rear * (i < 2 ? 1.6 : 0.2);
    const swingX = Math.cos(ph) * 0.17 * trot;
    const upper = cyl(0.11, 0.085, 0.72, bodyMat, lx + swingX * 0.4, 0.72 + lift * 0.5, lz, 10);
    upper.rotation.z = swingX * 0.7 - rear * (i < 2 ? 1.2 : 0); g.add(upper);
    const lower = cyl(0.07, 0.055, 0.62, bodyMat, lx + swingX, 0.30 + lift, lz, 10);
    lower.rotation.z = -swingX * 0.5; g.add(lower);
    g.add(box(0.2, 0.11, 0.15, darkMat, lx + swingX + 0.03, 0.05 + lift * 1.7, lz));
  });
  const tailPts = [V3(-0.98, 1.42, 0), V3(-1.3, 1.05 + Math.sin(t * 3.1) * 0.08, Math.sin(t * 2.3) * 0.12),
    V3(-1.38, 0.55, Math.sin(t * 2.3 + 0.8) * 0.18)];
  g.add(tube(tailPts, 0.085, darkMat));
  g.rotation.z = rear * 0.55;
  return g;
}
// ---------- kereta uap ----------
function train(t: number): THREE.Group {
  const g = new THREE.Group();
  const black = std({ color: "#20242e", roughness: 0.6, metalness: 0.35 });
  const boiler = cyl(0.85, 0.85, 4.6, black, 0, 1.75, 0, 22);
  boiler.rotation.z = Math.PI / 2; g.add(boiler);
  g.add(box(2.0, 2.5, 2.3, WOOD.red, -3.1, 2.0, 0));
  g.add(box(2.3, 0.25, 2.6, WOOD.dark, -3.1, 3.35, 0));
  g.add(box(1.1, 1.0, 2.0, std({ color: "#ffe9a8", emissive: "#7a5210", emissiveIntensity: 0.4 }), -3.1, 2.55, 0));
  const stack = cyl(0.30, 0.20, 1.15, black, 1.85, 3.05, 0, 16); g.add(stack);
  g.add(cyl(0.42, 0.30, 0.4, black, 1.85, 3.75, 0, 16));
  const dome = sph(0.45, std({ color: "#c9962e", metalness: 0.6, roughness: 0.35 }), 0.5, 2.72, 0); g.add(dome);
  const cow = box(1.3, 1.0, 2.2, WOOD.red, 2.75, 0.75, 0); cow.rotation.z = -0.55; g.add(cow);
  g.add(box(7.6, 0.4, 2.25, WOOD.dark, -0.4, 0.78, 0));
  for (let carI = 0; carI < 2; carI++) {
    const cx = -7.6 - carI * 6.4;
    g.add(box(5.6, 2.15, 2.3, carI ? WOOD.hotel : WOOD.bank, cx, 1.95, 0));
    g.add(box(5.9, 0.3, 2.55, WOOD.roof, cx, 3.15, 0));
    for (let wi = 0; wi < 4; wi++)
      g.add(box(0.85, 0.95, 0.1, std({ color: "#ffe9a8", emissive: "#7a5210", emissiveIntensity: 0.45 }),
        cx - 1.95 + wi * 1.3, 2.25, 1.16));
  }
  const wheelAt = (x: number, r: number) => {
    for (const s of [-1, 1]) {
      const w = new THREE.Mesh(new THREE.TorusGeometry(r, 0.11, 8, 26), WOOD.red);
      w.position.set(x, r, s * 0.95); w.rotation.y = 0; w.castShadow = true; g.add(w);
      for (let sp = 0; sp < 3; sp++) {
        const spoke = cyl(0.045, 0.045, r * 2, WOOD.iron, x, r, s * 0.95, 6);
        spoke.rotation.z = (sp / 3) * Math.PI + t * 4.2; g.add(spoke);
      }
    }
  };
  wheelAt(1.7, 0.55); wheelAt(0.2, 0.78); wheelAt(-1.5, 0.78); wheelAt(-3.1, 0.55);
  wheelAt(-6.2, 0.55); wheelAt(-9.0, 0.55); wheelAt(-12.6, 0.55); wheelAt(-15.4, 0.55);
  // asap mengepul mengikuti cerobong
  for (let i = 0; i < 9; i++) {
    const u = ((t * 0.55 + i / 9) % 1);
    const puff = sph(0.34 + u * 1.15, std({ color: "#ffffff", transparent: true, opacity: 0.82 - u * 0.55 }),
      1.85 - u * 4.6, 4.1 + u * 2.6, Math.sin(i * 2.4 + t) * 0.25);
    puff.castShadow = false; g.add(puff);
  }
  return g;
}

// ---------- cast + prop dinamis (kontak dari satu sumber angka) ----------
const DOOR_HINGE: [number, number] = [-6.15, -0.30]; // x,z engsel pintu saloon
const SWING_BEAM_Y = 3.18, SWING_X = -5.0, SWING_Z = 5.6, SWING_L = 2.42;
const POSTER: [number, number] = [3.95, 9.1];
const HORSE_NECK: [number, number, number] = [7.05, 1.72, 15.2];
const LEVER_BASE: [number, number, number] = [5.05, 0.55, -9.0];
function heroFace(t: number): Face {
  return faceAt([
    [0, FACES.senyum], [1.4, FACES.kaget], [2.1, FACES.tawa],
    [3.6, FACES.senyum], [4.4, FACES.senangJelas], [5.6, FACES.tawa],
    [6.5, FACES.fokus], [7.0, FACES.kagumJelas], [8.4, FACES.tawa],
    [9.1, FACES.fokus], [9.6, FACES.kaget], [10.25, FACES_K.gigi],
    [11.7, FACES.senyum], [12.2, FACES.fokus], [12.85, FACES.tawa], [14, FACES.tawa],
  ], t, 37);
}
function cast(t: number, camPos: [number, number, number]): THREE.Group {
  const g = new THREE.Group();
  const add = (o: KChar) => g.add(kchar(o, camPos));
  const HS = 0.62;
  // ===== HERO per beat =====
  let heroPos: [number, number, number] = [0, 0, 18];
  let heroPose: Pose3;
  if (t < 2.8) {
    // B1 lari gerbang -> pintu saloon, tangan mendorong daun pintu
    const path: [number, number, number][] = [[0, 1.6, 18.6], [0.9, -0.6, 10.5], [1.4, -4.95, 0.85], [2.8, -4.95, 0.85]];
    let i = 0; while (i < path.length - 2 && t > path[i + 1][0]) i++;
    const a = path[i], b = path[i + 1], u = clamp01((t - a[0]) / (b[0] - a[0]));
    const ue = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
    const hx = lerp(a[1], b[1], ue), hz = lerp(a[2], b[2], ue);
    const heading = headingTo([hx, hz], t < 1.35 ? [-4.6, 0.45] : [-6.15, 0.2]);
    heroPos = [hx, 0.16, hz];
    const runAmp = t < 1.35 ? 1 : Math.max(0, 1 - (t - 1.35) / 0.25);
    heroPose = gaitPose(gazePose("lari2", heading, heroFace(t), headingTo([hx, hz], [-6.15, 0.2])),
      t, 11.5, Math.max(0.001, runAmp), 0.7);
    if (t >= 1.3) { // dorong pintu: tangan kanan di daun yang berayun
      const push = rampM(t, 1.4, 1.95) * (1 - rampM(t, 2.15, 2.6));
      const doorAng = push * 1.05; // rad membuka ke dalam
      const leaf: [number, number, number] = [
        DOOR_HINGE[0] - Math.sin(doorAng) * 0.58, 1.32, DOOR_HINGE[1] + Math.cos(doorAng) * 0.58];
      const reach = rampM(t, 1.3, 1.45);
      const handW = lerp3([hx + 0.3, 1.05, hz - 0.2], leaf, reach);
      heroPose.handL = handLocal(handW, heroPos, HS);
      heroPose.lean = [0, 0.10 + push * 0.14];
      // daun pintu ayun (dua daun gaya saloon, daun kanan didorong)
      const doorG = new THREE.Group();
      const opening = box(0.14, 2.5, 1.9, std({ color: "#241408" }), -6.22, 1.41, 0.2);
      doorG.add(opening);
      for (const sgn of [1, -1]) {
        const hingeZ = sgn > 0 ? DOOR_HINGE[1] : 0.70;
        const ang = sgn > 0 ? doorAng : -doorAng * 0.55 + Math.sin(t * 5.2) * 0.05 * push;
        const leafMesh = box(0.09, 1.55, 0.92, WOOD.saloonDark,
          DOOR_HINGE[0] - Math.sin(ang) * 0.46, 1.32, hingeZ + sgn * Math.cos(ang) * 0.46);
        leafMesh.rotation.y = sgn > 0 ? ang : -ang;
        doorG.add(leafMesh);
        for (const sy of [0.85, 1.32, 1.79]) {
          const slat = box(0.11, 0.16, 0.86, WOOD.hotel,
            DOOR_HINGE[0] - Math.sin(ang) * 0.46, sy, hingeZ + sgn * Math.cos(ang) * 0.46);
          slat.rotation.y = sgn > 0 ? ang : -ang; doorG.add(slat);
        }
      }
      g.add(doorG);
    } else {
      const doorG = new THREE.Group();
      doorG.add(box(0.14, 2.5, 1.9, std({ color: "#241408" }), -6.22, 1.41, 0.2));
      for (const sgn of [1, -1]) {
        doorG.add(box(0.09, 1.55, 0.92, WOOD.saloonDark, -6.15, 1.32, sgn > 0 ? 0.16 : 0.24));
      }
      g.add(doorG);
    }
    // debu langkah
    for (let i = 0; i < 6; i++) {
      const u = ((t * 2.2 + i / 6) % 1);
      if (runAmp > 0.3) {
        const dust = sph(0.10 + u * 0.22, std({ color: "#e8c9a0", transparent: true, opacity: 0.55 - u * 0.45 }),
          hx + Math.sin(heading) * -0.3 + Math.sin(i * 2.7) * 0.2, 0.16 + u * 0.35, hz + Math.cos(heading) * -0.3);
        dust.castShadow = false; g.add(dust);
      }
    }
  } else if (t < 5.6) {
    // B2 ayunan teras: kursi+rantai+karakter satu pendulum
    const th = Math.sin((t - 2.8) * 2.55) * 0.34;
    const seatX = SWING_X + Math.sin(th) * SWING_L;
    const seatY = SWING_BEAM_Y - Math.cos(th) * SWING_L;
    heroPos = [seatX, seatY - 0.30, SWING_Z];
    const gazeTarget: [number, number] = t < 4.3 ? [seatX + 6, SWING_Z] : [-4.6, 8.8];
    heroPose = gazePose("ayun2", Math.PI / 2, heroFace(t), headingTo([seatX, SWING_Z], gazeTarget));
    heroPose.hips = [0, 0.72, 0];
    const pump = Math.sin((t - 2.8) * 2.55 - 0.7);
    heroPose.footR.p[0] += pump * 0.30; heroPose.footL.p[0] += pump * 0.30;
    heroPose.footR.p[1] += Math.max(0, pump) * 0.18; heroPose.footL.p[1] += Math.max(0, pump) * 0.18;
    heroPose.lean = [th * 0.55, 0.05];
    heroPose.coat = -th * 1.6;
    // tangan membungkus rantai di titik bergerak bersama pendulum
    for (const sgn of [1, -1]) {
      const chainTop: [number, number, number] = [SWING_X, SWING_BEAM_Y, SWING_Z + sgn * 0.62];
      const seatCorner: [number, number, number] = [seatX, seatY + 0.06, SWING_Z + sgn * 0.62];
      const grip = lerp3(chainTop, seatCorner, 0.52);
      if (sgn > 0) heroPose.handR = handLocal(grip, heroPos, HS);
      else heroPose.handL = handLocal(grip, heroPos, HS);
      g.add(tube([V3(...chainTop), V3(...lerp3(chainTop, seatCorner, 0.5)), V3(...seatCorner)], 0.028, WOOD.iron));
    }
    const seat = box(0.62, 0.09, 1.45, WOOD.hotel, seatX, seatY, SWING_Z);
    seat.rotation.z = -th * 0.85; g.add(seat);
    const back = box(0.09, 0.75, 1.45, WOOD.hotel, seatX - 0.32, seatY + 0.38, SWING_Z);
    back.rotation.z = -th * 0.85 + 0.12; g.add(back);
    g.add(box(0.18, 0.18, 2.2, WOOD.saloonDark, SWING_X, SWING_BEAM_Y + 0.12, SWING_Z));
  } else if (t < 8.4) {
    // B3 poster WANTED -> kereta datang, lengan+gaze mengikuti kereta
    heroPos = [2.15, 0.16, 10.15];
    const trainX = lerp(-46, 30, clamp01((t - 5.9) / 3.4));
    const toPoster = headingTo([2.15, 10.15], POSTER);
    const toTrain = headingTo([2.15, 10.15], [trainX + 2, -17]);
    const u = rampM(t, 6.85, 7.35);
    const headTurn = angLerp(toPoster, toTrain, u);
    const bodyTurn = angLerp(toPoster, toTrain, u * 0.55);
    heroPose = idlePose(gazePose("tunjuk2", bodyTurn, heroFace(t), headTurn, -0.06), t, 1.1, 0.7);
    heroPose.head = { turn: headTurn, tilt: -0.06 };
    const antic = Math.sin(clampM((t - 6.15) / 0.3) * Math.PI) * (t < 6.5 ? 1 : 0);
    heroPose.hips[1] -= antic * 0.10;
    const pointDir: [number, number] = [Math.sin(headTurn), Math.cos(headTurn)];
    heroPose.handR = handLocal([2.15 + pointDir[0] * 0.62, 1.52, 10.15 + pointDir[1] * 0.62], heroPos, HS);
    const tr = train(t); tr.position.set(trainX, 0.18, -17); g.add(tr);
  } else if (t < 10.8) {
    // B4 laso kuda liar: putar -> lempar -> lingkari leher -> tarik
    heroPos = [4.95, 0.16, 15.5];
    const caught = rampM(t, 9.55, 9.75);
    const pull = rampM(t, 9.75, 10.15);
    const toHorse = headingTo([4.95, 15.5], [HORSE_NECK[0], HORSE_NECK[2]]);
    heroPose = idlePose(gazePose("pegangDua", toHorse, heroFace(t), toHorse, 0.05), t, 2.2, 0.5);
    heroPose.head = { turn: toHorse, tilt: 0.05 };
    heroPose.lean = [0, 0.06 - pull * 0.30];
    heroPose.footR = { p: local([0, 0, 0], toHorse, 0.24, 0.04, 0.42 - pull * 0.15), heading: toHorse };
    heroPose.footL = { p: local([0, 0, 0], toHorse, -0.24, 0.04, -0.40 - pull * 0.25), heading: toHorse };
    const spin = t < 9.3;
    const handW: [number, number, number] = spin
      ? [4.95 + Math.cos(t * 9.5) * 0.34, 2.05, 15.5 + Math.sin(t * 9.5) * 0.34]
      : [5.35 + pull * 0.18, 1.35 - pull * 0.12, 15.5];
    heroPose.handL = handLocal(handW, heroPos, HS);
    heroPose.handL = handLocal([5.15, 1.05, 15.85], heroPos, HS);
    // kuda + tali laso rantai utuh tangan->lingkaran->leher
    const horseX = 8.35 - caught * 0.55 + pull * 0.35;
    const hs = horse(t, caught);
    hs.position.set(horseX, 0, 15.2);
    hs.rotation.y = Math.PI + Math.sin(t * 0.9) * 0.06 * (1 - caught);
    g.add(hs);
    const neckW: [number, number, number] = [horseX - 1.30, HORSE_NECK[1], 15.2];
    const loopCenter = spin
      ? V3(4.95, 2.42, 15.5)
      : V3(...lerp3([4.95, 2.42, 15.5], neckW, rampM(t, 9.3, 9.6)));
    const loopR = spin ? 0.62 : lerp(0.62, 0.40, rampM(t, 9.3, 9.75));
    const loopPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * Math.PI * 2 + (spin ? t * 9.5 : 0);
      if (spin) loopPts.push(V3(loopCenter.x + Math.cos(a) * loopR, loopCenter.y + Math.sin(a * 2) * 0.05, loopCenter.z + Math.sin(a) * loopR));
      else loopPts.push(V3(loopCenter.x + Math.cos(a) * loopR * 0.55, loopCenter.y + Math.sin(a) * loopR, loopCenter.z + Math.sin(a) * loopR * 0.8));
    }
    g.add(tube(loopPts, 0.032, std({ color: "#d9b47e" })));
    const ropeMid = V3((handW[0] + loopCenter.x) / 2, Math.min(handW[1], loopCenter.y) - (spin ? 0.12 : 0.30 - pull * 0.24), (handW[2] + loopCenter.z) / 2);
    g.add(tube([V3(...handW), ropeMid, loopCenter.clone().add(V3(loopR * 0.4, -loopR * 0.5, 0))], 0.032, std({ color: "#d9b47e" })));
    // gulungan tali di tangan kiri
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 8, 22), std({ color: "#d9b47e" }));
    coil.position.set(5.15, 1.02, 15.85); coil.rotation.x = 1.2; coil.castShadow = true; g.add(coil);
    for (let i = 0; i < 5; i++) {
      const u = ((t * 1.8 + i / 5) % 1);
      const dust = sph(0.12 + u * 0.3, std({ color: "#e8c9a0", transparent: true, opacity: (0.5 - u * 0.42) * (0.4 + caught * 0.6) }),
        horseX + 0.6 + Math.sin(i * 2.9) * 0.7, 0.2 + u * 0.5, 15.2 + Math.cos(i * 2.1) * 0.6);
      dust.castShadow = false; g.add(dust);
    }
  } else {
    // B5 tuas penjara -> lonceng + pintu sel terbuka -> payoff
    heroPos = [4.82, 0.16, -9.0];
    const press = rampM(t, 12.2, 12.65);
    const leverAng = lerp(-0.42, 0.62, press); // dari miring ke hero, ditekan ke penjara
    const knob: [number, number, number] = [
      LEVER_BASE[0] + Math.sin(leverAng) * 0.82, LEVER_BASE[1] + Math.cos(leverAng) * 0.82, LEVER_BASE[2]];
    const toLever = headingTo([4.82, -9.0], [LEVER_BASE[0], LEVER_BASE[2]]);
    const gazeU = rampM(t, 12.7, 13.1);
    const headTurn = angLerp(toLever, headingTo([4.82, -9.0], [6.2, -12.2]), gazeU);
    heroPose = idlePose(gazePose("pegangDua", toLever, heroFace(t), headTurn), t, 3.3, 0.55);
    heroPose.head = { turn: headTurn };
    heroPose.lean = [0, 0.08 + press * 0.20];
    heroPose.handR = handLocal(knob, heroPos, HS);
    heroPose.handL = handLocal([knob[0] - 0.05, knob[1] - 0.16, knob[2] + 0.14], heroPos, HS);
    heroPose.footR = { p: local([0, 0, 0], toLever, 0.24, 0.04, 0.36), heading: toLever };
    heroPose.footL = { p: local([0, 0, 0], toLever, -0.24, 0.04, -0.34), heading: toLever };
    // tuas + alas + rantai ke lonceng
    g.add(box(0.85, 0.55, 0.85, WOOD.jail, LEVER_BASE[0], 0.28, LEVER_BASE[2]));
    const leverArm = cyl(0.055, 0.07, 0.86, WOOD.iron,
      LEVER_BASE[0] + Math.sin(leverAng) * 0.41, LEVER_BASE[1] + Math.cos(leverAng) * 0.41, LEVER_BASE[2], 10);
    leverArm.rotation.z = -leverAng; g.add(leverArm);
    g.add(sph(0.14, flat("#f52a1c"), knob[0], knob[1], knob[2]));
    // rangka lonceng samping penjara, berayun sesudah tuas ditekan
    const bellSwing = press > 0 ? Math.sin((t - 12.65) * 7.5) * 0.5 * Math.exp(-Math.max(0, t - 12.65) * 0.55) * press : 0;
    for (const dz of [-0.85, 0.85]) g.add(cyl(0.10, 0.13, 3.6, WOOD.saloonDark, 5.9, 1.8, -12.9 + dz, 10));
    g.add(box(0.2, 0.2, 2.1, WOOD.hotel, 5.9, 3.62, -12.9));
    const bellPivot = new THREE.Group();
    bellPivot.position.set(5.9, 3.55, -12.9); bellPivot.rotation.x = bellSwing;
    const bell = cyl(0.30, 0.52, 0.78, std({ color: "#c9962e", metalness: 0.65, roughness: 0.3 }), 0, -0.52, 0, 20);
    bellPivot.add(bell);
    bellPivot.add(sph(0.13, WOOD.dark, 0, -0.98, 0));
    g.add(bellPivot);
    g.add(tube([V3(LEVER_BASE[0], 0.75, LEVER_BASE[2]), V3(5.5, 1.6, -11.2), V3(5.9, 3.3, -12.9)], 0.026, WOOD.iron));
    // pintu sel berjeruji terbuka mengikuti tuas
    const cellOpen = rampM(t, 12.45, 13.05);
    g.add(box(0.16, 2.6, 1.7, std({ color: "#1a140e" }), 6.42, 1.46, -12.2));
    const cellDoor = new THREE.Group();
    cellDoor.position.set(6.28, 0, -13.02);
    cellDoor.rotation.y = -cellOpen * 1.85;
    for (let i = 0; i < 6; i++)
      cellDoor.add(cyl(0.035, 0.035, 2.45, WOOD.iron, 0, 1.4, 0.14 + i * 0.30, 8));
    for (const y of [0.35, 1.4, 2.45]) cellDoor.add(box(0.08, 0.12, 1.7, WOOD.iron, 0, y, 0.85));
    g.add(cellDoor);
  }
  add({ style: "hero", faceVar: "kumisTipis", hatColor: "#7a4a21", hatBand: "#f52a1c",
    pos: heroPos, scale: HS, pose: heroPose, t, phase: 0.7 });
  // ===== NPC hidup, gaze + arah sinkron =====
  const npcFace = (keys: [number, Face][], seed: number) => faceAt(keys, t, seed);
  // bartender kumis tebal di teras saloon, menoleh hero B1, mengelap gelas
  {
    const pos: [number, number, number] = [-5.35, 0.22, 2.3];
    const look = t < 2.8 ? headingTo([-5.35, 2.3], [heroPos[0], heroPos[2]]) : Math.PI / 2;
    const p = idlePose(gazePose("pegangDua", Math.PI / 2, npcFace([[0, FACES.datar], [1.5, FACES.kaget], [2.2, FACES.tawa], [14, FACES.senyum]], 53), look), t, 2.0, 0.8);
    p.head = { turn: look };
    p.handR = handLocal([-4.95, 1.28 + Math.sin(t * 6) * 0.05, 2.55], pos, 0.62);
    p.handL = handLocal([-4.98, 1.22, 2.15], pos, 0.62);
    add({ style: "bartender", faceVar: "kumisTebal", hatColor: "#20242e", hatBand: "#f52a1c", pos, pose: p, t, phase: 2.0 });
    const mug = cyl(0.11, 0.09, 0.2, std({ color: "#c9962e", metalness: 0.5, roughness: 0.4 }), -4.97, 1.18, 2.32, 12);
    g.add(mug);
  }
  // nona tahi lalat melambai dari teras, gaze hero ayunan
  {
    const pos: [number, number, number] = [-4.65, 0.22, 8.9];
    const look = headingTo([-4.65, 8.9], [heroPos[0], heroPos[2]]);
    const p = idlePose(gazePose("angkat", Math.PI / 2 - 0.4, npcFace([[0, FACES.senyum], [4.4, FACES.senangJelas], [14, FACES.senyum]], 67), look), t, 3.1, 0.9);
    p.head = { turn: look };
    p.handR = handLocal([-4.35 + Math.sin(t * 7) * 0.14, 2.02, 8.55], pos, 0.60);
    add({ style: "nona", faceVar: "tahiLalat", sunHat: true, pos, scale: 0.60, pose: p, t, phase: 3.1 });
  }
  // sheriff kumis kit + alis tebal, jalan patroli arah sinkron, menoleh kereta/tuas
  {
    const patrol = Math.sin(t * 0.42) * 2.0;
    const pos: [number, number, number] = [3.1, 0.16, -1.8 + patrol];
    const dirSign = Math.cos(t * 0.42) >= 0 ? 0 : Math.PI;
    const look = t >= 6.5 && t < 8.4 ? headingTo([3.1, pos[2]], [lerp(-46, 30, clamp01((t - 5.9) / 3.4)), -17])
      : t >= 12.2 ? headingTo([3.1, pos[2]], [5.9, -12.9]) : dirSign;
    const p = gaitPose(gazePose("jalan", dirSign, npcFace([[0, FACES.fokus], [7.2, FACES.kagum], [12.7, FACES.tawa], [14, FACES.senyum]], 71), look), t, 7.5, 0.75, 1.4);
    p.head = { turn: look };
    add({ style: "sheriff", faceVar: "alisTebal", hatColor: "#4a3226", hatBand: "#ffcf00", pos, scale: 0.65, pose: p, t, phase: 1.4 });
    const badge = sph(0.09, flat("#ffcf00"), pos[0] - 0.05, 1.28, pos[2] + Math.cos(dirSign) * 0.30);
    badge.scale.set(1, 1, 0.4); g.add(badge);
  }
  // kakek janggut putih duduk peti depan bank, tongkat di tangan, gaze jalan
  {
    const pos: [number, number, number] = [5.45, 0.62, 6.6];
    const look = headingTo([5.45, 6.6], [heroPos[0], heroPos[2]]);
    const p = idlePose(gazePose("duduk", -Math.PI / 2, npcFace([[0, FACES_K.ngantuk], [4.0, FACES.senyum], [14, FACES_K.ngantuk]], 83), look, 0.08), t, 4.2, 0.7);
    p.head = { turn: look, tilt: 0.08 };
    p.handR = handLocal([5.05, 0.95, 6.95], pos, 0.60);
    add({ style: "kakek", faceVar: "janggutPutih", hatColor: "#8a6d4b", hatBand: "#5d4630", pos, scale: 0.60, pose: p, t, phase: 4.2 });
    g.add(tube([V3(5.05, 1.15, 6.95), V3(4.95, 0.55, 7.05), V3(4.9, 0.02, 7.12)], 0.035, WOOD.saloonDark));
  }
  // anak bintik berlari melintasi jalan, arah badan/kaki sinkron
  {
    const u = ((t * 0.14 + 0.25) % 1);
    const x = lerp(-3.6, 3.6, u < 0.5 ? u * 2 : 2 - u * 2);
    const heading = u < 0.5 ? Math.PI / 2 : -Math.PI / 2;
    const pos: [number, number, number] = [x, 0.16, 5.9 + Math.sin(t * 0.9) * 0.4];
    const p = gaitPose(gazePose("lari", heading, npcFace([[0, FACES.tawa], [14, FACES.tawa]], 97), heading), t, 12.5, 0.8, 2.6);
    p.head = { turn: heading };
    add({ style: "anak", faceVar: "bintik", hatColor: "#1663ff", hatBand: "#ffcf00", pos, scale: 0.44, pose: p, t, phase: 2.6 });
  }
  // penjahat bekas luka bersandar tiang teras GUNS, gaze hero
  {
    const pos: [number, number, number] = [-4.55, 0.22, 12.4];
    const look = headingTo([-4.55, 12.4], [heroPos[0], heroPos[2]]);
    const p = idlePose(gazePose("diri", Math.PI / 2, npcFace([[0, FACES_K.melirik], [9.6, FACES_K.marah], [14, FACES_K.melirik]], 103), look, -0.05), t, 5.0, 0.6);
    p.head = { turn: look, tilt: -0.05 };
    p.lean = [0.10, -0.06];
    p.handR = handLocal([-4.95, 1.15, 12.05], pos, 0.63);
    p.handL = handLocal([-4.98, 1.28, 12.72], pos, 0.63);
    add({ style: "penjahat", faceVar: "gigiEmas", hatColor: "#20242e", hatBand: "#f52a1c", pos, scale: 0.63, pose: p, t, phase: 5.0 });
  }
  // guru kacamata bawa buku depan STORE, gaze buku lalu kereta
  {
    const pos: [number, number, number] = [5.2, 0.22, -2.8];
    const look = t >= 6.8 && t < 8.4 ? headingTo([5.2, -2.8], [0, -17]) : -Math.PI / 2;
    const p = idlePose(gazePose("pegangDua", -Math.PI / 2, npcFace([[0, FACES.datar], [7.2, FACES.kagum], [14, FACES.senyum]], 109), look, 0.16), t, 5.8, 0.7);
    p.head = { turn: look, tilt: t >= 6.8 && t < 8.4 ? -0.08 : 0.16 };
    p.handR = handLocal([4.82, 1.12, -2.55], pos, 0.59);
    p.handL = handLocal([4.82, 1.12, -3.05], pos, 0.59);
    add({ style: "guru", faceVar: "kacamata", bunHair: true, pos, scale: 0.59, pose: p, t, phase: 5.8 });
    const book = box(0.12, 0.42, 0.56, std({ color: "#7d2e1e" }), 4.78, 1.16, -2.8);
    book.rotation.z = 0.25; g.add(book);
  }
  // petani janggut hitam jalan bawa karung, arah sinkron
  {
    const u = ((t * 0.055 + 0.6) % 1);
    const z = lerp(13, -12, u);
    const pos: [number, number, number] = [-3.1, 0.16, z];
    const p = gaitPose(gazePose("jalan", Math.PI, npcFace([[0, FACES.datar], [14, FACES.senyum]], 113), Math.PI), t, 7.0, 0.8, 0.4);
    p.head = { turn: Math.PI };
    p.handR = handLocal([-2.72, 1.52, z - 0.1], pos, 0.63);
    add({ style: "petani", faceVar: "janggutHitam", hatColor: "#d9b47e", hatBand: "#14b84a", pos, scale: 0.63, pose: p, t, phase: 0.4 });
    const sack = sph(0.34, std({ color: "#c9a86a" }), -2.66, 1.72, z - 0.18);
    sack.scale.set(0.9, 1.15, 0.9); g.add(sack);
  }
  // tahanan janggut hitam di sel, melambai sesudah pintu terbuka
  {
    const pos: [number, number, number] = [6.55, 0.16, -12.2];
    const look = headingTo([6.55, -12.2], [heroPos[0], heroPos[2]]);
    const wave = rampM(t, 12.9, 13.3);
    const p = idlePose(gazePose("diri", -Math.PI / 2, npcFace([[0, FACES_K.ngantuk], [12.7, FACES.kaget], [13.2, FACES.tawa], [14, FACES.tawa]], 127), look), t, 6.4, 0.8);
    p.head = { turn: look };
    p.handR = handLocal([6.15, 1.15 + wave * 0.85, -11.75 + Math.sin(t * 8) * 0.12 * wave], pos, 0.61);
    add({ style: "tahanan", faceVar: "janggutHitam", hatColor: "#f4efe4", hatBand: "#20242e", pos, scale: 0.61, pose: p, t, phase: 6.4 });
  }
  // burung terbang latar
  for (let i = 0; i < 6; i++) {
    const bx = ((t * (1.2 + i * 0.14) + i * 11) % 70) - 35;
    const by = 15 + Math.sin(t * 2 + i * 2.1) * 0.8 + (i % 3);
    const flap = Math.sin(t * 10 + i * 1.7) * 0.55;
    for (const sgn of [-1, 1]) {
      const wing = box(0.6, 0.05, 0.18, flat("#20242e"), bx + sgn * 0.28, by + Math.abs(flap) * 0.12, -26 - i * 2);
      wing.rotation.z = sgn * flap; g.add(wing);
    }
  }
  return g;
}
function setupScene(): THREE.Scene {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xf2d9ae, 34, 105);
  scene.add(buildWorld());
  const sun = new THREE.DirectionalLight("#ffe2b8", 2.9);
  sun.position.set(-16, 24, 16); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -22; sun.shadow.camera.right = 22;
  sun.shadow.camera.top = 22; sun.shadow.camera.bottom = -18;
  sun.shadow.camera.far = 80; sun.shadow.bias = -0.0004;
  scene.add(sun);
  scene.add(new THREE.HemisphereLight("#cfe4ff", "#c98f4e", 1.25));
  const warm = new THREE.PointLight("#ffc478", 50, 22, 1.9);
  warm.position.set(0, 5, 4); scene.add(warm);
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
function renderFrame(gl: THREE.WebGLRenderer, scene: THREE.Scene, t: number, camOverride?: CamKey) {
  const { pos, look, fov } = camOverride ?? camAt(t);
  const castG = cast(t, pos);
  scene.add(castG);
  const cam = new THREE.PerspectiveCamera(fov, 720 / 1280, 0.1, 340);
  cam.position.set(...pos); cam.lookAt(...look);
  gl.render(scene, cam); gl.render(scene, cam);
  scene.remove(castG);
}
const StillT: React.FC<{ t?: number }> = ({ t = 1.4 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const handle = delayRender("koboi-still", { timeoutInMilliseconds: 240000 });
    try {
      const gl = makeRenderer(ref.current!, 720, 1280);
      renderFrame(gl, setupScene(), t);
      continueRender(handle);
    } catch (e) { cancelRender(e); }
  }, [t]);
  return <canvas ref={ref} width={720} height={1280} style={{ width: 720, height: 1280 }} />;
};
// B4 tiga varian framing (beat tersulit dibuktikan dulu)
const B4_CAMS: { nama: string; cam: CamKey }[] = [
  { nama: "A samping", cam: { t: 9.85, pos: [6.2, 2.1, 22.4], look: [6.3, 1.3, 15.3], fov: 52 } },
  { nama: "B depan-bawah", cam: { t: 9.85, pos: [0.35, 1.8, 21.4], look: [6.3, 1.35, 15.3], fov: 52 } },
  { nama: "C atas", cam: { t: 9.85, pos: [2.6, 6.8, 21.6], look: [6.4, 0.9, 15.3], fov: 54 } },
];
const B4Varian: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const handle = delayRender("koboi-b4varian", { timeoutInMilliseconds: 600000 });
    try {
      const gl = makeRenderer(ref.current!, 2160, 1320);
      gl.setScissorTest(true);
      const scene = setupScene();
      B4_CAMS.forEach((c, idx) => {
        gl.setViewport(idx * 720, 0, 720, 1280); gl.setScissor(idx * 720, 0, 720, 1280);
        renderFrame(gl, scene, 9.85, c.cam);
      });
      continueRender(handle);
    } catch (e) { cancelRender(e); }
  }, []);
  return (
    <div style={{ position: "relative", width: 2160, height: 1320, background: "#14181f" }}>
      <canvas ref={ref} width={2160} height={1320} style={{ position: "absolute", left: 0, top: 40, width: 2160, height: 1280 }} />
      {B4_CAMS.map((c, idx) => (
        <div key={idx} style={{ position: "absolute", left: idx * 720, top: 0, width: 720, height: 40,
          color: "#ffffff", fontFamily: "sans-serif", fontSize: 24, fontWeight: 700, lineHeight: "40px", paddingLeft: 14 }}>
          {`B4 laso varian ${c.nama} · 9.85s bukti`}
        </div>
      ))}
    </div>
  );
};
// sheet wajah semua karakter bernama/peran
const FACE_SHEET: { nama: string; style: string; faceVar?: FaceVar; hatColor?: string; hatBand?: string; sunHat?: boolean; bunHair?: boolean; face: Face }[] = [
  { nama: "Hero koboi muda — kumis tipis", style: "hero", faceVar: "kumisTipis", hatColor: "#7a4a21", hatBand: "#f52a1c", face: FACES.senyum },
  { nama: "Sheriff — kumis + alis tebal", style: "sheriff", faceVar: "alisTebal", hatColor: "#4a3226", hatBand: "#ffcf00", face: FACES.fokus },
  { nama: "Bartender — kumis tebal", style: "bartender", faceVar: "kumisTebal", hatColor: "#20242e", hatBand: "#f52a1c", face: FACES.tawa },
  { nama: "Nona saloon — tahi lalat", style: "nona", faceVar: "tahiLalat", sunHat: true, face: FACES.senangJelas },
  { nama: "Kakek — janggut putih", style: "kakek", faceVar: "janggutPutih", hatColor: "#8a6d4b", hatBand: "#5d4630", face: FACES_K.ngantuk },
  { nama: "Penjahat — bekas luka + gigi emas", style: "penjahat", faceVar: "gigiEmas", hatColor: "#20242e", hatBand: "#f52a1c", face: FACES_K.melirik },
  { nama: "Guru — kacamata", style: "guru", faceVar: "kacamata", bunHair: true, face: FACES.datar },
  { nama: "Petani — janggut hitam", style: "petani", faceVar: "janggutHitam", hatColor: "#d9b47e", hatBand: "#14b84a", face: FACES.datar },
  { nama: "Tahanan — janggut + baju garis", style: "tahanan", faceVar: "janggutHitam", hatColor: "#f4efe4", hatBand: "#20242e", face: FACES.kaget },
  { nama: "Anak — bintik-bintik", style: "anak", faceVar: "bintik", hatColor: "#1663ff", hatBand: "#ffcf00", face: FACES.tawa },
];
const FaceSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const handle = delayRender("koboi-faces", { timeoutInMilliseconds: 600000 });
    try {
      const W = 1800, H = 1500;
      const gl = makeRenderer(ref.current!, W, H);
      gl.setScissorTest(true);
      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#f2d9ae");
      scene.add(new THREE.HemisphereLight("#ffffff", "#c98f4e", 1.2));
      FACE_SHEET.forEach((f, idx) => {
        const col = idx % 5, row = Math.floor(idx / 5);
        gl.setViewport(col * 360, H - (row + 1) * 750, 360, 700);
        gl.setScissor(col * 360, H - (row + 1) * 750, 360, 700);
        const pose = gazePose("diri", 0.25, f.face, 0.25);
        const ch = kchar({ style: f.style, faceVar: f.faceVar, hatColor: f.hatColor, hatBand: f.hatBand,
          sunHat: f.sunHat, bunHair: f.bunHair, pos: [0, 0, 0], scale: f.style === "anak" ? 0.5 : 0.66, pose, t: 1, phase: idx }, [0.4, 1.7, 4.4]);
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
    <div style={{ position: "relative", width: 1800, height: 1500, background: "#f2d9ae" }}>
      <canvas ref={ref} width={1800} height={1500} style={{ position: "absolute", left: 0, top: 0, width: 1800, height: 1500 }} />
      {FACE_SHEET.map((f, idx) => (
        <div key={idx} style={{ position: "absolute", left: (idx % 5) * 360 + 10, top: Math.floor(idx / 5) * 750 + 706,
          width: 340, color: "#2b2118", fontFamily: "sans-serif", fontSize: 21, fontWeight: 700, lineHeight: "26px" }}>
          {f.nama}
        </div>
      ))}
    </div>
  );
};
const PreviewBeat: React.FC<{ startFrame?: number }> = ({ startFrame = 0 }) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const handle = delayRender("koboi-motion-beat", { timeoutInMilliseconds: 240000 });
    try {
      renderFrame(makeRenderer(ref.current!, 720, 1280), setupScene(), (startFrame + frame) / 30);
      continueRender(handle);
    } catch (e) { cancelRender(e); }
  }, [frame, startFrame]);
  return <canvas ref={ref} width={720} height={1280} style={{ width: 720, height: 1280 }} />;
};

export const TOTAL = 420;
export const KoboiRick: React.FC = () => <PreviewBeat startFrame={0} />;
