import type { PlayerState } from "../engine/player";
import type { PrismControls } from "@/game/world/prism/skylands";
import type { ForgeControls } from "./variableFactory";
import * as THREE from "three";
import type { QualityLevel } from "@/config/quality";
import type { Collider } from "@/game/engine/collision";
import type { Interactable } from "@/game/interaction";
import { COLLECTIBLES } from "@/content/quests";
import { buildGuardianOrb } from "@/game/npc/orb";
import { TEACHER_NAME, TEACHER_TOPICS, type TeacherPlaceId } from "@/game/npc/teacherData";
import { buildTeacher } from "@/game/npc/teacherModel";
import { StaticBatch } from "./batch";
import { createMarkers } from "./markers";

export interface WorldData {
  coast?: { land: (p: PlayerState) => number };
  prism?: PrismControls;
  forge?: ForgeControls;
  colliders: Collider[];
  interactables: Interactable[];
  spawn: { x: number; z: number; rotY: number };
  bound: number;
  /** Menggerakkan NPC, orb, dan penanda. Dipanggil tiap frame. */
  update: (dt: number, px: number, pz: number) => void;
  setQuality: (q: QualityLevel) => void;
  /** Dipanggil saat pemain berinteraksi dengan objek (mis. orb jadi meredup setelah disapa). */
  onInteract: (id: string) => void;
}

const WORLD_BOUND = 34;

/**
 * Central Hub (Fase 6). Benda statis digabung per warna (sedikit draw call). Hanya ada satu Pak Yusril,
 * dekat titik awal. Tanya-jawab lain melekat pada benda: kios portal, papan misi, papan aturan plaza,
 * podium, etalase, dan pilar di sisi gerbang. Math Guardian berupa orb melayang di dekat Papan Misi.
 */
export function buildHubWorld(scene: THREE.Scene): WorldData {
  const colliders: Collider[] = [];
  const interactables: Interactable[] = [];
  const batch = new StaticBatch();
  const markerPoints: { x: number; y: number; z: number }[] = [];
  const clearSpots: { x: number; z: number }[] = [];

  /** Kotak yang tampak sekaligus menjadi collider, alasnya di tanah. */
  const solid = (cx: number, cz: number, w: number, d: number, h: number, color: string) => {
    batch.box(w, h, d, color, cx, h / 2, cz);
    colliders.push({
      kind: "box",
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
      top: h,
    });
  };
  /** Benda yang bisa ditanyai: penanda "?" di atasnya dan satu titik interaksi di depannya. */
  const info = (
    place: TeacherPlaceId,
    prompt: string,
    at: { x: number; z: number },
    from: { x: number; z: number },
    markerY: number,
  ) => {
    markerPoints.push({ x: at.x, y: markerY, z: at.z });
    clearSpots.push(at);
    interactables.push({
      id: place,
      x: from.x,
      z: from.z,
      range: 3,
      prompt,
      action: { type: "info", place, text: TEACHER_TOPICS[place].greeting },
    });
  };

  // Tanah dan plaza
  batch.box(76, 1, 76, "#5fbf5f", 0, -0.5, 0);
  batch.box(16, 0.12, 16, "#2a4aa0", 0, 0.02, 0);
  batch.box(10, 0.14, 10, "#22d3ee", 0, 0.04, 0);

  // Tiga gerbang kerajaan (sejajar sumbu agar tabrakannya akurat), terkunci
  const gates = [
    { name: "Kerajaan Aljabar", x: 0, z: -22, rot: 0, color: "#10b981" },
    { name: "Kerajaan Geometri", x: -22, z: 0, rot: Math.PI / 2, color: "#8b5cf6" },
    { name: "Kerajaan Statistika", x: 22, z: 0, rot: -Math.PI / 2, color: "#fbbf24" },
  ] as const;
  for (const g of gates) {
    const local = (w: number, h: number, d: number, lx: number, ly: number) =>
      batch.box(
        w,
        h,
        d,
        "#3a4570",
        g.x + lx * Math.cos(g.rot),
        ly,
        g.z - lx * Math.sin(g.rot),
        g.rot,
      );
    local(0.8, 6, 0.8, -2.4, 3);
    local(0.8, 6, 0.8, 2.4, 3);
    local(5.6, 0.8, 0.8, 0, 6.2);
    const gate = new THREE.Mesh(
      new THREE.PlaneGeometry(4, 5.8),
      new THREE.MeshBasicMaterial({
        color: g.color,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      }),
    );
    gate.position.set(g.x, 3, g.z);
    gate.rotation.y = g.rot;
    scene.add(gate);
    for (const o of [-2.4, 2.4]) {
      const px = g.x + o * Math.cos(g.rot);
      const pz = g.z - o * Math.sin(g.rot);
      colliders.push({
        kind: "box",
        minX: px - 0.4,
        maxX: px + 0.4,
        minZ: pz - 0.4,
        maxZ: pz + 0.4,
        top: 6,
      });
    }
    clearSpots.push({ x: g.x, z: g.z });
  }

  // Pilar info di sisi tiap gerbang: kubus (Aljabar), prisma (Geometri), batang (Statistika)
  const pillars = [
    {
      place: "gate-aljabar",
      name: "Kerajaan Aljabar",
      x: 4.6,
      z: -21.2,
      fx: 4.6,
      fz: -19.4,
      color: "#10b981",
    },
    {
      place: "gate-geometri",
      name: "Kerajaan Geometri",
      x: -20.6,
      z: -4.6,
      fx: -19,
      fz: -4.6,
      color: "#8b5cf6",
    },
    {
      place: "gate-statistika",
      name: "Kerajaan Statistika",
      x: 20.6,
      z: -4.6,
      fx: 19,
      fz: -4.6,
      color: "#fbbf24",
    },
  ] as const;
  for (const p of pillars) {
    solid(p.x, p.z, 0.9, 0.9, 2.4, "#3a4570");
    if (p.place === "gate-aljabar") batch.box(0.7, 0.7, 0.7, p.color, p.x, 2.8, p.z, 0.6);
    else if (p.place === "gate-geometri")
      batch.mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.7, 3), p.color, p.x, 2.8, p.z);
    else
      [0.4, 0.7, 1.0].forEach((h, i) =>
        batch.box(0.22, h, 0.22, p.color, p.x - 0.3 + i * 0.3, 2.4 + h / 2, p.z),
      );
    info(p.place, `Masuk ${p.name}`, p, { x: p.fx, z: p.fz }, 4.1);
  }

  // Tangga kotak (0,8 / 1,6 / 2,4) untuk menguji lompat dan pendaratan
  solid(-8, -2, 2.4, 2.4, 0.8, "#c98b4a");
  solid(-8, -4.6, 2.4, 2.4, 1.6, "#b87a3a");
  solid(-8, -7.2, 2.4, 2.4, 2.4, "#a76a2b");
  // Rintangan rendah yang bisa dilompati
  solid(8, -8, 5, 0.9, 1.0, "#d6584f");

  // Kristal di atas alas
  solid(6, 4, 1.4, 1.4, 0.8, "#9aa4c8");
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.7),
    new THREE.MeshLambertMaterial({ color: "#22d3ee", emissive: "#0b6b7a" }),
  );
  crystal.position.set(6, 1.7, 4);
  scene.add(crystal);
  interactables.push({
    id: "crystal",
    x: 6,
    z: 4,
    prompt: "Sentuh kristal",
    action: { type: "celebrate", text: "Kristal berpendar! Animasi kemenangan diputar." },
  });

  // Main Portal: cincin bercahaya di atas alas di tengah plaza, kios info di sampingnya
  solid(0, 0, 2.6, 2.6, 0.6, "#3a4570");
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.6, 0.22, 8, 28),
    new THREE.MeshLambertMaterial({ color: "#22d3ee", emissive: "#0b6b7a" }),
  );
  ring.position.set(0, 2.5, 0);
  scene.add(ring);
  solid(3.8, -0.8, 0.9, 0.9, 1.1, "#3a4570");
  batch.box(0.55, 0.35, 0.55, "!#22d3ee", 3.8, 1.3, -0.8);
  info("main-portal", "Baca kios Portal Utama", { x: 3.8, z: -0.8 }, { x: 3.8, z: 1.0 }, 2.4);

  // Quest Board di tepi barat plaza: dua tiang, papan, dan info langsung di papannya
  batch.box(0.4, 2.2, 0.4, "#7a4a1e", -7.4, 1.1, 5.4);
  batch.box(0.4, 2.2, 0.4, "#7a4a1e", -5.0, 1.1, 5.4);
  batch.box(3.4, 1.5, 0.25, "#e8d9a8", -6.2, 2.3, 5.4);
  colliders.push({ kind: "box", minX: -7.6, maxX: -4.8, minZ: 5.25, maxZ: 5.55, top: 3.05 });
  info("quest-board", "Baca Papan Misi", { x: -6.2, z: 5.4 }, { x: -6.2, z: 7.2 }, 3.7);

  // Pak Yusril: satu-satunya guru, berdiri di tepi plaza dekat titik awal
  const yusril = { x: 2.6, z: 5.2, fx: 1.6, fz: 6.6 };
  const teacher = buildTeacher(yusril.x, yusril.z, Math.atan2(-yusril.x, 8 - yusril.z));
  scene.add(teacher.object);
  colliders.push({ kind: "circle", x: yusril.x, z: yusril.z, r: 0.8, top: 4.2 });
  clearSpots.push(yusril);
  interactables.push({
    id: "pak-yusril",
    x: yusril.fx,
    z: yusril.fz,
    range: 3,
    prompt: `Tanya ${TEACHER_NAME}`,
    action: { type: "teacher", place: "spawn", text: TEACHER_TOPICS.spawn.greeting },
  });

  // Math Guardian: orb melayang di dekat Papan Misi
  const orb = buildGuardianOrb(-2.9, 4.4);
  scene.add(orb.object);
  clearSpots.push({ x: -2.9, z: 4.4 });
  interactables.push({
    id: "math-guardian",
    x: -2.9,
    z: 6.2,
    range: 3.2,
    prompt: "Bicara dengan Math Guardian",
    action: { type: "guardian" },
  });

  // Community Plaza: lantai ubin, bangku, tiang lampu, dan papan aturan
  batch.box(12, 0.1, 9, "#d9c9a3", 0, 0.03, 20);
  for (const bx of [-3.5, 3.5]) solid(bx, 23, 2.4, 0.8, 0.5, "#a76a2b");
  for (const lx of [-5.2, 5.2]) {
    solid(lx, 17.5, 0.4, 0.4, 3, "#3a4570");
    batch.box(0.9, 0.5, 0.9, "#fde68a", lx, 3.25, 17.5);
  }
  solid(0, 17.2, 2.2, 0.35, 1.8, "#8b8fa8");
  batch.box(2.4, 0.2, 0.5, "#fbbf24", 0, 1.9, 17.2);
  info("community-plaza", "Baca papan aturan Plaza", { x: 0, z: 17.2 }, { x: 0, z: 15.4 }, 3.0);

  // Achievement Hall dan Item Shop: bangunan dengan podium dan etalase di depannya
  const halls = [
    { x: -18, color: "#8b5cf6" },
    { x: 18, color: "#10b981" },
  ];
  for (const b of halls) {
    solid(b.x, 14, 8, 6, 5, b.color);
    batch.box(8.6, 0.6, 6.6, "#3a4570", b.x, 5.3, 14);
    batch.box(1.8, 3, 0.2, "#1b2554", b.x, 1.5, 10.9);
    batch.box(0.5, 0.5, 0.25, "#fbbf24", b.x, 1.6, 10.8);
  }
  solid(-18, 8.6, 1.4, 1.4, 1.0, "#8b5cf6");
  batch.box(0.2, 0.3, 0.2, "#fbbf24", -18, 1.15, 8.6);
  batch.box(0.55, 0.5, 0.55, "#fbbf24", -18, 1.55, 8.6);
  info("achievement-hall", "Buka Aula Prestasi", { x: -18, z: 8.6 }, { x: -18, z: 6.8 }, 2.6);
  solid(18, 8.4, 3.0, 1.0, 1.1, "#10b981");
  batch.box(2.6, 0.12, 0.8, "#bfeaf5", 18, 1.16, 8.4);
  [
    ["#fbbf24", -0.8],
    ["#f472b6", 0],
    ["#22d3ee", 0.8],
  ].forEach(([c, dx]) => batch.box(0.4, 0.4, 0.4, String(c), 18 + Number(dx), 1.5, 8.4));
  info("item-shop", "Buka Creator Shop", { x: 18, z: 8.4 }, { x: 18, z: 6.6 }, 2.5);

  // Pohon (batang menjadi penghalang)
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const keepClear = [
    ...clearSpots,
    ...COLLECTIBLES,
    { x: -8, z: -5 },
    { x: 8, z: -8 },
    { x: 0, z: 8 },
    { x: 0, z: 20 },
    { x: -18, z: 14 },
    { x: 18, z: 14 },
  ];
  for (let i = 0; i < 40; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 14 + rnd() * 16;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (!keepClear.every((p) => Math.hypot(p.x - x, p.z - z) > 6)) continue;
    batch.box(0.8, 2.4, 0.8, "#7a4a1e", x, 1.2, z);
    batch.box(2.8, 2.4, 2.8, "#2e9e4a", x, 3.4, z);
    batch.box(1.7, 1.2, 1.7, "#3fbf5e", x, 4.9, z);
    colliders.push({ kind: "circle", x, z, r: 0.6, top: 5.5 });
  }

  batch.flush(scene);
  const markers = createMarkers(markerPoints);
  scene.add(markers.object);

  let time = 0;
  return {
    colliders,
    interactables,
    spawn: { x: 0, z: 8, rotY: Math.PI },
    bound: WORLD_BOUND,
    update: (dt, px, pz) => {
      time += dt;
      teacher.update(dt, time, px, pz);
      orb.update(dt, time, px, pz);
      markers.update(time);
    },
    setQuality: (q) => orb.setQuality(q),
    onInteract: (id) => {
      if (id === "math-guardian") orb.greet();
    },
  };
}
