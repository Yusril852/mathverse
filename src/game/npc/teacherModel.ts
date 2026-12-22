import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { TEACHER_NAME } from "./teacherData";

/** Skala dewasa terhadap avatar pemain (tinggi pemain ±3,1 satuan). */
export const TEACHER_SCALE = 1.3;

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

// Baju dinas biru tua dengan lencana emas dan papan nama putih, celana gelap. Menghadap +z.
const PARTS: Part[] = [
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
  [0.37, 0.85, 0.37, 0.7, 1.58, 0, C.shirt],
  [0.35, 0.25, 0.35, -0.7, 1.03, 0, C.skin],
  [0.35, 0.25, 0.35, 0.7, 1.03, 0, C.skin],
  [0.9, 0.9, 0.9, 0, 2.55, 0, C.skin],
  [0.96, 0.3, 0.96, 0, 2.95, 0, C.hair],
  [0.14, 0.14, 0.05, -0.2, 2.6, 0.46, C.eye],
  [0.14, 0.14, 0.05, 0.2, 2.6, 0.46, C.eye],
];

let sharedGeometry: THREE.BufferGeometry | null = null;
let sharedMaterial: THREE.MeshLambertMaterial | null = null;
let sharedLabel: THREE.SpriteMaterial | null = null;

function geometry(): THREE.BufferGeometry {
  if (sharedGeometry) return sharedGeometry;
  const color = new THREE.Color();
  const parts = PARTS.map(([w, h, d, x, y, z, c]) => {
    const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
    g.translate(x, y, z);
    color.set(c);
    const n = g.getAttribute("position").count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) color.toArray(arr, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    return g;
  });
  sharedGeometry = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  return sharedGeometry as THREE.BufferGeometry;
}

/** Label nama di atas kepala. Tanpa DOM (mis. pengujian) label dilewati. */
function labelMaterial(): THREE.SpriteMaterial | null {
  if (sharedLabel) return sharedLabel;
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
  sharedLabel = new THREE.SpriteMaterial({ map: tex, transparent: true });
  return sharedLabel;
}

/** Pak Yusril: satu mesh gabungan (satu draw call) berskala dewasa, plus label nama. */
export function buildTeacher(): THREE.Group {
  sharedMaterial ??= new THREE.MeshLambertMaterial({ vertexColors: true });
  const root = new THREE.Group();
  root.name = "teacher";
  const body = new THREE.Mesh(geometry(), sharedMaterial);
  body.scale.setScalar(TEACHER_SCALE);
  root.add(body);
  const label = labelMaterial();
  if (label) {
    const s = new THREE.Sprite(label);
    s.scale.set(3.2, 0.8, 1);
    s.position.y = 3.2 * TEACHER_SCALE + 0.7;
    root.add(s);
  }
  return root;
}
