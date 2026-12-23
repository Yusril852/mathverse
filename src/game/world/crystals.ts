import * as THREE from "three";
import { COLLECTIBLES } from "@/content/quests";
import type { CrystalState } from "@/game/quests/view";

export const CRYSTAL = { pickup: 1.4, hint: 3.2, height: 1.5, label: 2.75 } as const;

export interface CrystalField {
  object: THREE.Group;
  setState: (s: CrystalState) => void;
  /** `camera` dipakai agar angka selalu menghadap pemain. */
  update: (t: number, camera: { x: number; z: number }) => void;
  /** Id kristal yang tersentuh saat misi aktif; langsung disembunyikan agar tidak dilaporkan dua kali. */
  pickup: (x: number, z: number) => string | null;
  /** Nilai kristal redup di dekat pemain (misi belum diambil), atau null. */
  hintAt: (x: number, z: number) => number | null;
}

/** Atlas angka 1..5 dalam lingkaran putih. Tanpa DOM mengembalikan null. */
function digitAtlas(): THREE.Texture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 64 * COLLECTIBLES.length;
  canvas.height = 64;
  const c = canvas.getContext("2d");
  if (!c) return null;
  c.font = "bold 40px system-ui, sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  COLLECTIBLES.forEach((item, i) => {
    c.beginPath();
    c.arc(i * 64 + 32, 32, 28, 0, Math.PI * 2);
    c.fillStyle = "#ffffff";
    c.fill();
    c.lineWidth = 6;
    c.strokeStyle = "#be185d";
    c.stroke();
    c.fillStyle = "#0a1230";
    c.fillText(String(item.value), i * 64 + 32, 34);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Kristal Angka: prisma magenta melayang (beda dari kristal dekorasi cyan di atas alas). Tiga draw call tetap:
 * badan (instancing), lingkaran lantai (instancing, hanya saat aktif), dan lima angka dalam satu geometri.
 */
export function createCrystalField(): CrystalField {
  const n = COLLECTIBLES.length;
  const group = new THREE.Group();

  const bodyGeo = new THREE.OctahedronGeometry(0.5).scale(0.85, 1.6, 0.85);
  const bodyMat = new THREE.MeshLambertMaterial({ flatShading: true, transparent: true });
  const body = new THREE.InstancedMesh(bodyGeo, bodyMat, n);
  const ring = new THREE.InstancedMesh(
    new THREE.RingGeometry(0.7, 1.05, 24).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: "#f472b6",
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      opacity: 0.7,
    }),
    n,
  );
  // Posisi instance berubah tiap frame; bounding sphere bawaan bisa basi.
  body.frustumCulled = false;
  ring.frustumCulled = false;

  const positions = new Float32Array(n * 4 * 3);
  const uvs = new Float32Array(n * 4 * 2);
  const index: number[] = [];
  for (let i = 0; i < n; i++) {
    const u0 = i / n;
    const u1 = (i + 1) / n;
    uvs.set([u0, 0, u1, 0, u1, 1, u0, 1], i * 8);
    const v = i * 4;
    index.push(v, v + 1, v + 2, v, v + 2, v + 3);
  }
  const labelGeo = new THREE.BufferGeometry();
  labelGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  labelGeo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  labelGeo.setIndex(index);
  const map = digitAtlas();
  const labelMat = new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.1 });
  const labels = new THREE.Mesh(labelGeo, labelMat);
  labels.frustumCulled = false;
  group.add(body, ring, labels);

  let mode: CrystalState["mode"] = "idle";
  let found = new Set<string>();
  const dummy = new THREE.Object3D();
  const shown = (id: string) => mode !== "done" && !found.has(id);

  const applyLook = () => {
    const active = mode === "active";
    bodyMat.color.set(active ? "#ff5fa2" : "#8d6b86");
    bodyMat.emissive.set(active ? "#8a1450" : "#000000");
    bodyMat.opacity = active ? 1 : 0.6;
    labelMat.opacity = active ? 1 : 0.55;
    const any = COLLECTIBLES.some((c) => shown(c.id));
    body.visible = any;
    labels.visible = any;
    ring.visible = any && active;
  };

  const update: CrystalField["update"] = (t, camera) => {
    const active = mode === "active";
    COLLECTIBLES.forEach((c, i) => {
      const s = shown(c.id) ? 1 : 0;
      const y = CRYSTAL.height + Math.sin(t * (active ? 2.2 : 0.8) + i) * (active ? 0.25 : 0.08);

      dummy.position.set(c.x, y, c.z);
      dummy.rotation.set(0, t * (active ? 1.4 : 0.3) + i, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      body.setMatrixAt(i, dummy.matrix);

      dummy.position.set(c.x, 0.08, c.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(s * (1 + 0.12 * Math.sin(t * 3 + i)));
      dummy.updateMatrix();
      ring.setMatrixAt(i, dummy.matrix);

      // Persegi tegak yang menghadap kamera pada sumbu vertikal.
      const a = Math.atan2(camera.x - c.x, camera.z - c.z);
      const rx = Math.cos(a) * 0.45 * s;
      const rz = -Math.sin(a) * 0.45 * s;
      const ly = y - CRYSTAL.height + CRYSTAL.label;
      const h = 0.45 * s;
      positions.set(
        [
          c.x - rx,
          ly - h,
          c.z - rz,
          c.x + rx,
          ly - h,
          c.z + rz,
          c.x + rx,
          ly + h,
          c.z + rz,
          c.x - rx,
          ly + h,
          c.z - rz,
        ],
        i * 12,
      );
    });
    body.instanceMatrix.needsUpdate = true;
    ring.instanceMatrix.needsUpdate = true;
    labelGeo.getAttribute("position").needsUpdate = true;
  };

  const nearest = (x: number, z: number, range: number) =>
    COLLECTIBLES.find((c) => shown(c.id) && Math.hypot(c.x - x, c.z - z) <= range) ?? null;

  applyLook();
  update(0, { x: 0, z: 0 });

  return {
    object: group,
    setState: (s) => {
      mode = s.mode;
      found = new Set(s.found);
      applyLook();
    },
    update,
    pickup: (x, z) => {
      if (mode !== "active") return null;
      const c = nearest(x, z, CRYSTAL.pickup);
      if (!c) return null;
      found.add(c.id);
      applyLook();
      return c.id;
    },
    hintAt: (x, z) => (mode === "idle" ? (nearest(x, z, CRYSTAL.hint)?.value ?? null) : null),
  };
}
