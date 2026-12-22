import * as THREE from "three";
import type { Collider } from "@/game/engine/collision";
import type { Interactable } from "@/game/interaction";
import { TEACHER_NAME, TEACHER_TOPICS, type TeacherPlaceId } from "@/game/npc/teacherData";
import { buildTeacher } from "@/game/npc/teacherModel";

export interface WorldData {
  colliders: Collider[];
  interactables: Interactable[];
  spawn: { x: number; z: number; rotY: number };
  bound: number;
}

const WORLD_BOUND = 34;

/**
 * Central Hub (Fase 6): Spawn, Main Portal, Quest Board, Community Plaza, NPC Math Guardian,
 * tiga gerbang kerajaan, serta Achievement Hall dan Item Shop yang masih terkunci. Tangga kotak,
 * rintangan, dan kristal dari Fase 4 tetap ada untuk menguji gerak. Dialog dan misi menyusul di
 * fase berikutnya, jadi objek di sini hanya menampilkan pesan singkat.
 */
export function buildHubWorld(scene: THREE.Scene): WorldData {
  const colliders: Collider[] = [];
  const interactables: Interactable[] = [];
  const mats = new Map<string, THREE.MeshLambertMaterial>();
  const mat = (c: string) => {
    let m = mats.get(c);
    if (!m) {
      m = new THREE.MeshLambertMaterial({ color: c });
      mats.set(c, m);
    }
    return m;
  };
  const add = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    color: string,
    x: number,
    y: number,
    z: number,
  ) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  /** Kotak yang tampak sekaligus menjadi collider, alasnya di tanah. */
  const solid = (cx: number, cz: number, w: number, d: number, h: number, color: string) => {
    add(scene, w, h, d, color, cx, h / 2, cz);
    colliders.push({
      kind: "box",
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
      top: h,
    });
  };

  // Tanah dan plaza
  add(scene, 76, 1, 76, "#5fbf5f", 0, -0.5, 0);
  add(scene, 16, 0.12, 16, "#2a4aa0", 0, 0.02, 0);
  add(scene, 10, 0.14, 10, "#22d3ee", 0, 0.04, 0);

  // Tiga gerbang kerajaan (sejajar sumbu agar tabrakannya akurat)
  const gates = [
    { name: "Kerajaan Aljabar", x: 0, z: -22, rot: 0, color: "#10b981" },
    { name: "Kerajaan Geometri", x: -22, z: 0, rot: Math.PI / 2, color: "#8b5cf6" },
    { name: "Kerajaan Statistika", x: 22, z: 0, rot: -Math.PI / 2, color: "#fbbf24" },
  ] as const;
  for (const g of gates) {
    const grp = new THREE.Group();
    grp.position.set(g.x, 0, g.z);
    grp.rotation.y = g.rot;
    scene.add(grp);
    add(grp, 0.8, 6, 0.8, "#3a4570", -2.4, 3, 0);
    add(grp, 0.8, 6, 0.8, "#3a4570", 2.4, 3, 0);
    add(grp, 5.6, 0.8, 0.8, "#3a4570", 0, 6.2, 0);
    const gate = new THREE.Mesh(
      new THREE.PlaneGeometry(4, 5.8),
      new THREE.MeshBasicMaterial({
        color: g.color,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      }),
    );
    gate.position.y = 3;
    grp.add(gate);
    const along = g.rot === 0 ? "x" : "z";
    for (const o of [-2.4, 2.4]) {
      colliders.push(
        along === "x"
          ? {
              kind: "box",
              minX: g.x + o - 0.4,
              maxX: g.x + o + 0.4,
              minZ: g.z - 0.4,
              maxZ: g.z + 0.4,
              top: 6,
            }
          : {
              kind: "box",
              minX: g.x - 0.4,
              maxX: g.x + 0.4,
              minZ: g.z + o - 0.4,
              maxZ: g.z + o + 0.4,
              top: 6,
            },
      );
    }
    const towardCenter = { x: -Math.sign(g.x), z: -Math.sign(g.z) };
    interactables.push({
      id: `gate-${g.name}`,
      x: g.x + (g.rot === 0 ? 0 : towardCenter.x * 1.6),
      z: g.z + (g.rot === 0 ? towardCenter.z * 1.6 : 0),
      range: 3.2,
      prompt: g.name,
      action: { type: "message", text: `${g.name} masih terkunci. Segera hadir.` },
    });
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

  // Main Portal: cincin bercahaya di atas alas di tengah plaza
  solid(0, 0, 2.6, 2.6, 0.6, "#3a4570");
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.6, 0.22, 8, 28),
    new THREE.MeshLambertMaterial({ color: "#22d3ee", emissive: "#0b6b7a" }),
  );
  ring.position.set(0, 2.5, 0);
  scene.add(ring);
  interactables.push({
    id: "main-portal",
    x: 0,
    z: 3.2,
    prompt: "Portal Utama",
    action: {
      type: "message",
      text: "Portal Utama menghubungkan tiga kerajaan. Lewati gerbang di utara, barat, atau timur.",
    },
  });

  // Quest Board: papan kayu dengan dua tiang
  solid(-8, 11, 0.4, 0.4, 2.2, "#7a4a1e");
  solid(-5.6, 11, 0.4, 0.4, 2.2, "#7a4a1e");
  add(scene, 3.4, 1.5, 0.25, "#e8d9a8", -6.8, 2.3, 11);
  interactables.push({
    id: "quest-board",
    x: -6.8,
    z: 13.2,
    prompt: "Baca Papan Misi",
    action: { type: "message", text: "Papan Misi masih kosong. Misi pertama segera hadir." },
  });

  // NPC Math Guardian
  const guardian = new THREE.Group();
  guardian.position.set(4, 0, -13);
  guardian.rotation.y = Math.PI * 0.15;
  scene.add(guardian);
  add(guardian, 0.9, 1.3, 0.6, "#5b3fc4", 0, 0.65, 0);
  add(guardian, 0.62, 0.62, 0.62, "#e0b48a", 0, 1.62, 0);
  add(guardian, 0.8, 0.3, 0.8, "#fbbf24", 0, 2.08, 0);
  colliders.push({ kind: "circle", x: 4, z: -13, r: 0.7, top: 2.2 });
  interactables.push({
    id: "math-guardian",
    x: 4,
    z: -11,
    prompt: "Bicara dengan Math Guardian",
    action: {
      type: "message",
      text: "Math Guardian: Selamat datang, petualang! Segera aku akan memberimu misi pertama.",
    },
  });

  // Community Plaza: lantai ubin, bangku, dan dua tiang lampu
  add(scene, 12, 0.1, 9, "#d9c9a3", 0, 0.03, 20);
  for (const bx of [-3.5, 3.5]) solid(bx, 23, 2.4, 0.8, 0.5, "#a76a2b");
  for (const lx of [-5.2, 5.2]) {
    solid(lx, 17.5, 0.4, 0.4, 3, "#3a4570");
    add(scene, 0.9, 0.5, 0.9, "#fde68a", lx, 3.25, 17.5);
  }
  interactables.push({
    id: "community-plaza",
    x: 0,
    z: 18,
    range: 3.4,
    prompt: "Plaza Komunitas",
    action: {
      type: "message",
      text: "Plaza Komunitas: tempat berkumpul. Pemain lain yang sedang online segera terlihat di sini.",
    },
  });

  // Achievement Hall dan Item Shop: bangunan terkunci (pintu menghadap ke tengah)
  const locked = [
    {
      id: "achievement-hall",
      x: -18,
      color: "#8b5cf6",
      prompt: "Aula Prestasi",
      text: "Aula Prestasi masih terkunci. Segera hadir.",
    },
    {
      id: "item-shop",
      x: 18,
      color: "#10b981",
      prompt: "Toko Item",
      text: "Toko Item masih terkunci. Segera hadir.",
    },
  ];
  for (const b of locked) {
    solid(b.x, 14, 8, 6, 5, b.color);
    add(scene, 8.6, 0.6, 6.6, "#3a4570", b.x, 5.3, 14);
    add(scene, 1.8, 3, 0.2, "#1b2554", b.x, 1.5, 10.9);
    add(scene, 0.5, 0.5, 0.25, "#fbbf24", b.x, 1.6, 10.8);
    interactables.push({
      id: b.id,
      x: b.x,
      z: 9,
      range: 3.2,
      prompt: b.prompt,
      action: { type: "message", text: b.text },
    });
  }

  // Pak Yusril di setiap tempat: berdiri di samping tempatnya, menghadap titik interaksi.
  const teachers: { place: TeacherPlaceId; x: number; z: number; fx: number; fz: number }[] = [
    { place: "spawn", x: 3.5, z: 8, fx: 2, fz: 8 },
    { place: "main-portal", x: -5, z: 1, fx: -3.4, fz: 1.4 },
    { place: "quest-board", x: -12, z: 12, fx: -10.4, fz: 12.4 },
    { place: "community-plaza", x: -8, z: 20, fx: -6.4, fz: 20.4 },
    { place: "achievement-hall", x: -23, z: 8, fx: -21.4, fz: 8.4 },
    { place: "item-shop", x: 23, z: 8, fx: 21.4, fz: 8.4 },
    { place: "gate-aljabar", x: -5, z: -20, fx: -3.4, fz: -19.6 },
    { place: "gate-geometri", x: -20, z: -5, fx: -20, fz: -3.4 },
    { place: "gate-statistika", x: 20, z: 5, fx: 20, fz: 3.4 },
  ];
  for (const t of teachers) {
    const npc = buildTeacher();
    npc.position.set(t.x, 0, t.z);
    npc.rotation.y = Math.atan2(t.fx - t.x, t.fz - t.z);
    scene.add(npc);
    colliders.push({ kind: "circle", x: t.x, z: t.z, r: 0.8, top: 4.2 });
    interactables.push({
      id: `teacher-${t.place}`,
      x: t.fx,
      z: t.fz,
      range: 3,
      prompt: `Tanya ${TEACHER_NAME}`,
      action: { type: "teacher", place: t.place, text: TEACHER_TOPICS[t.place].greeting },
    });
  }

  // Pohon (batang menjadi penghalang)
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 40; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 14 + rnd() * 16;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const clear = [
      ...gates.map((g) => ({ x: g.x, z: g.z })),
      { x: -8, z: -5 },
      { x: 8, z: -8 },
      { x: 0, z: 8 },
      { x: -6.8, z: 11 },
      { x: 4, z: -13 },
      { x: 0, z: 20 },
      { x: -18, z: 14 },
      { x: 18, z: 14 },
      ...teachers,
    ].every((p) => Math.hypot(p.x - x, p.z - z) > 6);
    if (!clear) continue;
    add(scene, 0.8, 2.4, 0.8, "#7a4a1e", x, 1.2, z);
    add(scene, 2.8, 2.4, 2.8, "#2e9e4a", x, 3.4, z);
    add(scene, 1.7, 1.2, 1.7, "#3fbf5e", x, 4.9, z);
    colliders.push({ kind: "circle", x, z, r: 0.6, top: 5.5 });
  }

  return { colliders, interactables, spawn: { x: 0, z: 8, rotY: Math.PI }, bound: WORLD_BOUND };
}
