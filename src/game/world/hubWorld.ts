import type { PlayerState } from "../engine/player";
import type { PrismControls } from "@/game/world/prism/skylands";
import type { ForgeControls } from "./variableFactory";
import * as THREE from "three";
import type { QualityLevel } from "@/config/quality";
import type { Collider } from "@/game/engine/collision";
import type { Interactable } from "@/game/interaction";
import { buildGuardianOrb } from "@/game/npc/orb";
import { TEACHER_NAME, TEACHER_TOPICS, type TeacherPlaceId } from "@/game/npc/teacherData";
import { buildTeacher } from "@/game/npc/teacherModel";
import { StaticBatch } from "./batch";
import { createMarkers } from "./markers";
import { kit } from "./forge/kit";
import { person } from "./coast/models";
import { districts } from "./nexus/districts";
import { plaza } from "./nexus/plaza";
import { gates, NEXUS_BOUND, NEXUS_SPAWN } from "./nexus/plan";
import { block, gold, night, sign, stone, stoneDark } from "./nexus/props";

export interface WorldData {
  setResearch?: (completed: readonly boolean[]) => void;
  setNexus?: (stage: number, cores: readonly boolean[]) => void;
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

/** Central Hub. Tata letak dan aset Nexus tetap terpisah dari ID dan dialog quest. */
export function buildHubWorld(scene: THREE.Scene): WorldData {
  const colliders: Collider[] = [];
  const interactables: Interactable[] = [];
  const batch = new StaticBatch();
  const decor = kit();
  const animateDistricts = districts(scene, colliders);
  const animatePlaza = plaza(scene, colliders);
  const markerPoints: { x: number; y: number; z: number }[] = [];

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
    interactables.push({
      id: place,
      x: from.x,
      z: from.z,
      range: 3,
      prompt,
      action: { type: "info", place, text: TEACHER_TOPICS[place].greeting },
    });
  };

  for (const gate of gates) {
    const point = { x: gate.action[0], z: gate.action[1] };
    info(gate.id, `Masuk Kerajaan ${gate.name}`, point, point, 3.3);
  }

  interactables.push({
    id: "nexus-monument",
    x: 0,
    z: 3.1,
    range: 2.8,
    prompt: "Buka panel Monumen Nexus",
    action: { type: "nexus" },
  });
  let restoration = 0;
  let collected: readonly boolean[] = [];
  const nexusGems = ["#53e5ac", "#b667f4", "#43d7ef"].map((color, i) => {
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42),
      new THREE.MeshLambertMaterial({ color: "#657180", emissive: color, emissiveIntensity: 0 }),
    );
    const angle = (2 * Math.PI * i) / 3;
    gem.position.set(Math.cos(angle) * 1.6, 1.62, Math.sin(angle) * 1.6);
    scene.add(gem);
    const gate = gates.find((g) => g.color === color)!;
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.12, 6, 32),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 }),
    );
    halo.position.set(gate.at[0], 2.75, gate.at[1] + 0.22);
    halo.visible = false;
    scene.add(halo);
    return { gem, halo, color };
  });
  // Tangga latihan opsional di taman selatan, jauh dari tiga jalur gerbang.
  for (const [i, h] of [0.8, 1.6, 2.4].entries()) {
    solid(-13.5, 21 + i * 2.6, 2.4, 2.4, h, stoneDark);
    decor.box(-13.5, h + 0.025, 22.14 + i * 2.6, 2.28, 0.05, 0.17, gold);
  }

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

  // Kios lama tetap berada di sisi monumen, dengan model meja informasi baru.
  solid(3.8, -0.8, 0.9, 0.9, 1.1, night);
  decor.box(3.8, 1.13, -0.8, 1.3, 0.24, 1.18, stone);
  decor.box(3.8, 1.54, -0.8, 1.3, 0.65, 0.45, night);
  sign(scene, "PLAZA UTAMA", 3.8, 1.54, -0.564, 1.29, "#66e6dd");
  info("main-portal", "Baca papan Plaza Utama", { x: 3.8, z: -0.8 }, { x: 3.8, z: 1.0 }, 2.4);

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
    { x: -18, color: "#8059ad", name: "AULA PRESTASI" },
    { x: 18, color: "#377e6a", name: "TOKO ITEM" },
  ];
  for (const b of halls) {
    block(colliders, b.x, 14, 8, 5, 5.8);
    decor.box(b.x, 2.5, 14, 8, 5, 5, stone);
    decor.box(b.x, 4.85, 14, 8.8, 0.55, 5.7, b.color);
    decor.box(b.x, 5.22, 14, 8.4, 0.28, 5.4, stoneDark);
    decor.box(b.x, 1.39, 11.46, 2.3, 2.78, 0.15, night);
    decor.box(b.x, 3.66, 11.48, 4.3, 1.1, 0.19, b.color);
    sign(scene, b.name, b.x, 3.66, 11.374, 3.98, gold, Math.PI);
    for (const side of [-1, 1]) {
      decor.box(b.x + side * 3.65, 2.25, 11.36, 0.47, 4.5, 0.38, stoneDark);
      decor.box(b.x + side * 2.42, 2.37, 11.45, 1.35, 2.25, 0.14, night);
      decor.box(b.x + side * 2.42, 2.37, 11.365, 1.07, 1.96, 0.07, "#65b7ce");
      decor.box(b.x + side * 2.42, 2.38, 11.314, 1.1, 0.12, 0.044, gold);
    }
  }
  // Dua bangunan memakai siluet berbeda agar mudah dikenali dari plaza.
  for (const side of [-1, 1]) {
    decor.box(-18 + side * 3.1, 6.0, 14, 1.25, 1.8, 4.5, "#aa8bd0");
    decor.box(-18 + side * 3.1, 7.0, 14, 1.55, 0.25, 4.8, gold);
    decor.box(18 + side * 3.5, 5.65, 13.8, 0.55, 1.4, 4.8, "#245e58");
  }
  decor.box(-18, 6.1, 14, 3.4, 1.5, 3.3, "#b998de");
  decor.box(-18, 7, 14, 3.8, 0.28, 3.7, gold);
  decor.box(18, 5.8, 14, 7.5, 0.45, 4.8, "#51aa92");
  for (let i = -2; i <= 2; i++)
    decor.box(18 + i * 1.35, 4.2, 11.15, 1.15, 0.35, 0.75, i % 2 ? "#e2c892" : "#74d3b4");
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

  const citizens = [
    { name: "Teknisi Nexus", look: 1, x: 7.8, z: -18 },
    { name: "Penjaga prisma", look: 2, x: -22, z: -8.5 },
    { name: "Bu Guru Statistika", look: 2, x: 12.9, z: -16.4 },
    { name: "Warga Nexus", look: 3, x: -8, z: 13 },
    { name: "Penjelajah Nexus", look: 5, x: 8, z: 14 },
  ].map(({ name, look, x, z }) => {
    block(colliders, x, z, 1, 1, 3);
    // Model warga pesisir berpatokan pada koordinat peta 0–180.
    return person(scene, name, look, x + 90, 0, z + 90);
  });
  const celebration = new THREE.Group();
  celebration.name = "Perayaan Nexus";
  celebration.visible = false;
  scene.add(celebration);
  const greet = [
    person(celebration, "Teknisi Forge", 1, 87.1, 0, 88.4),
    person(celebration, "Pemandu Prism", 2, 90, 0, 86.5),
    person(celebration, "Peneliti Kepulauan", 0, 92.9, 0, 88.4),
  ];
  const glitter = new THREE.BufferGeometry();
  const dots = Array.from({ length: 48 }, (_, i) => {
    const r = 2 + (i % 7) * 0.54;
    return [r * Math.cos(i * 2.4), 0.55 + ((i * 17) % 47) * 0.13, r * Math.sin(i * 2.4)];
  });
  glitter.setAttribute("position", new THREE.Float32BufferAttribute(dots.flat(), 3));
  const sparks = new THREE.Points(
    glitter,
    new THREE.PointsMaterial({
      color: "#ffe3a1",
      size: 0.085,
      transparent: true,
      depthWrite: false,
    }),
  );
  celebration.add(sparks);
  decor.finish(scene, "Bangunan dan perabot Plaza Komunitas");
  batch.flush(scene);
  const markers = createMarkers(markerPoints);
  scene.add(markers.object);

  let time = 0;
  const reduced =
    typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  return {
    colliders,
    interactables,
    spawn: NEXUS_SPAWN,
    bound: NEXUS_BOUND,
    setNexus: (stage, cores) => {
      restoration = stage;
      celebration.visible = stage === 3;
      collected = cores;
      nexusGems.forEach(({ gem, halo, color }, i) => {
        gem.material.color.set(cores[i] ? color : "#657180");
        halo.visible = stage === 3;
      });
    },
    update: (dt, px, pz) => {
      time += dt;
      teacher.update(dt, time, px, pz, restoration === 3 && Math.hypot(px, pz) < 10);
      orb.update(dt, time, px, pz);
      markers.update(time);
      const ambience = reduced ? 0 : time;
      animateDistricts(ambience);
      animatePlaza(ambience);
      nexusGems.forEach(({ gem, halo }, i) => {
        gem.rotation.y = ambience * 0.65 + i;
        gem.material.emissiveIntensity =
          restoration > i ? 0.95 + Math.sin(ambience * 2 - i) * 0.22 : collected[i] ? 0.23 : 0;
        if (halo.visible) halo.rotation.z = ambience * 0.1;
      });
      citizens.forEach((update) => update(ambience, px, pz));
      if (celebration.visible) {
        sparks.rotation.y = ambience * 0.16;
        sparks.position.y = 0.32 * Math.sin(ambience * 1.5);
        greet.forEach((update, i) => update(reduced ? 0 : ambience * 1.4 + i, px, pz));
      }
    },
    setQuality: (q) => {
      scene.fog = new THREE.Fog("#b8e2f8", 25, q === "low" ? 54 : 85);
      orb.setQuality(q);
    },
    onInteract: (id) => {
      if (id === "math-guardian") orb.greet();
    },
  };
}
