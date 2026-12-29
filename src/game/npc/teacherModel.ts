import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { TEACHER_NAME } from "./teacherData";

/** Skala dewasa terhadap avatar pemain (tinggi pemain ±3,1 satuan). */
export const TEACHER_SCALE = 1.3;
export const TEACHER_NEAR = 7;

const C = {
  skin: "#e0b48a",
  hair: "#15110d",
  eye: "#10131f",
  shirt: "#1c2f6e",
  shirtDark: "#14224f",
  gold: "#fbbf24",
  plate: "#f4f1e6",
  pants: "#161a2b",
  shoes: "#0b0b10",
};

type Part = [w: number, h: number, d: number, x: number, y: number, z: number, color: string];

// Baju dinas biru tua dengan lencana emas dan papan nama, celana gelap. Menghadap +z.
const BODY: Part[] = [
  [0.4, 0.85, 0.4, -0.25, 0.575, 0, C.pants],
  [0.4, 0.85, 0.4, 0.25, 0.575, 0, C.pants],
  [0.42, 0.2, 0.54, -0.25, 0.1, 0.05, C.shoes],
  [0.42, 0.2, 0.54, 0.25, 0.1, 0.05, C.shoes],
  [1, 1.1, 0.6, 0, 1.55, 0, C.shirt],
  [0.12, 0.95, 0.05, 0, 1.55, 0.31, C.shirtDark],
  [0.3, 0.3, 0.05, -0.28, 1.35, 0.31, C.shirtDark],
  [0.3, 0.3, 0.05, 0.28, 1.35, 0.31, C.shirtDark],
  [0.2, 0.2, 0.05, -0.28, 1.88, 0.31, C.gold],
  [0.34, 0.1, 0.05, 0.28, 1.88, 0.31, C.plate],
  [0.3, 0.07, 0.5, -0.5, 2.1, 0, C.gold],
  [0.3, 0.07, 0.5, 0.5, 2.1, 0, C.gold],
  [0.37, 0.85, 0.37, -0.7, 1.58, 0, C.shirt],
  [0.35, 0.25, 0.35, -0.7, 1.03, 0, C.skin],
  [0.9, 0.9, 0.9, 0, 2.55, 0, C.skin],
  [0.93, 0.24, 0.95, 0, 2.97, 0, C.hair],
  [0.86, 0.38, 0.19, 0, 2.72, -0.407, C.hair],
  [0.56, 0.068, 0.64, -0.04, 3.09, -0.07, "#3d2821"],
  [0.15, 0.13, 0.09, 0, 2.49, 0.46, "#c39573"],
  [0.18, 0.034, 0.025, 0, 2.36, 0.458, "#88574d"],
  [0.102, 0.185, 0.157, 0.46, 2.52, -0.022, C.skin],
  [0.102, 0.185, 0.157, -0.46, 2.52, -0.022, C.skin],
  [0.185, 0.15, 0.037, -0.2, 2.6, 0.453, C.plate],
  [0.185, 0.15, 0.037, 0.2, 2.6, 0.453, C.plate],
  [0.19, 0.044, 0.047, -0.2, 2.746, 0.45, C.hair],
  [0.19, 0.044, 0.047, 0.2, 2.746, 0.45, C.hair],
  [0.76, 0.063, 0.036, 0, 1.88, -0.3, C.shirtDark],
  [0.046, 0.65, 0.026, 0, 1.49, -0.3, C.shirtDark],
  [0.08, 0.116, 0.026, -0.19, 2.6, 0.479, C.eye],
  [0.08, 0.116, 0.026, 0.19, 2.6, 0.479, C.eye],
];

// Lengan kanan terpisah (berputar dari bahu) agar bisa melambai.
const SHOULDER = { x: 0.7, y: 2.0 };
const ARM: Part[] = [
  [0.37, 0.85, 0.37, 0, -0.42, 0, C.shirt],
  [0.35, 0.25, 0.35, 0, -0.97, 0, C.skin],
];

let bodyGeo: THREE.BufferGeometry | null = null;
let armGeo: THREE.BufferGeometry | null = null;
let material: THREE.MeshLambertMaterial | null = null;
let label: THREE.SpriteMaterial | null = null;

function merge(parts: Part[], dx = 0, dy = 0): THREE.BufferGeometry {
  const color = new THREE.Color();
  const geos = parts.map(([w, h, d, x, y, z, c]) => {
    const g = new RoundedBoxGeometry(w, h, d, 1, Math.min(w, h, d) * 0.14);
    g.translate(x + dx, y + dy, z);
    color.set(c);
    const n = g.getAttribute("position").count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) color.toArray(arr, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    return g;
  });
  const out = mergeGeometries(geos) as THREE.BufferGeometry;
  geos.forEach((g) => g.dispose());
  return out;
}

/** Label nama di atas kepala. Tanpa DOM (mis. pengujian) label dilewati. */
function labelMaterial(): THREE.SpriteMaterial | null {
  if (label) return label;
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "rgba(10,18,48,0.85)";
  ctx.beginPath();
  ctx.roundRect(4, 4, 248, 56, 14);
  ctx.fill();
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(TEACHER_NAME, 128, 34);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  label = new THREE.SpriteMaterial({ map: tex, transparent: true });
  return label;
}

const angleDelta = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export interface Teacher {
  object: THREE.Group;
  update: (dt: number, t: number, px: number, pz: number, celebrating?: boolean) => void;
}

/**
 * Pak Yusril: dua mesh (badan dan lengan kanan) berskala dewasa plus label nama. Diam di tempat,
 * bernapas pelan, menoleh ke pemain dan melambai bila didekati.
 */
export function buildTeacher(x: number, z: number, baseYaw: number): Teacher {
  bodyGeo ??= merge(BODY);
  armGeo ??= merge(ARM);
  material ??= new THREE.MeshLambertMaterial({ vertexColors: true });

  const root = new THREE.Group();
  root.name = "teacher";
  root.position.set(x, 0, z);
  root.rotation.y = baseYaw;

  const figure = new THREE.Group();
  figure.scale.setScalar(TEACHER_SCALE);
  root.add(figure);
  figure.add(new THREE.Mesh(bodyGeo, material));
  const shoulder = new THREE.Group();
  shoulder.position.set(SHOULDER.x, SHOULDER.y, 0);
  shoulder.add(new THREE.Mesh(armGeo, material));
  figure.add(shoulder);

  const mat = labelMaterial();
  if (mat) {
    const s = new THREE.Sprite(mat);
    s.scale.set(3.2, 0.8, 1);
    s.position.y = 3.2 * TEACHER_SCALE + 0.7;
    root.add(s);
  }

  let wave = 0;
  return {
    object: root,
    update: (dt, t, px, pz, celebrating = false) => {
      const dx = px - x;
      const dz = pz - z;
      const near = Math.hypot(dx, dz) < TEACHER_NEAR;
      const k = Math.min(1, dt * 4);
      root.rotation.y += angleDelta(root.rotation.y, near ? Math.atan2(dx, dz) : baseYaw) * k;
      wave += ((near || celebrating ? 1 : 0) - wave) * k;
      const breathe = Math.sin(t * 1.6);
      figure.scale.set(TEACHER_SCALE, TEACHER_SCALE * (1 + 0.012 * breathe), TEACHER_SCALE);
      figure.rotation.z = Math.sin(t * 0.9) * 0.012;
      const idle = Math.sin(t * 1.3) * 0.05;
      const raised = 2.5 + Math.sin(t * 7) * 0.22;
      shoulder.rotation.z = idle * (1 - wave) + raised * wave;
    },
  };
}
