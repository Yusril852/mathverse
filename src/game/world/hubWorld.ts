import * as THREE from "three";
import type { Collider } from "@/game/engine/collision";
import type { Interactable } from "@/game/interaction";

export interface WorldData {
  colliders: Collider[];
  interactables: Interactable[];
  spawn: { x: number; z: number; rotY: number };
  bound: number;
}

const WORLD_BOUND = 32;

/**
 * Arena Central Hub sementara untuk menguji engine (Fase 4): plaza, tiga gerbang kerajaan,
 * tangga kotak, rintangan, pohon, dan satu kristal interaktif. Hub penuh dibangun di Fase 6.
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
  add(scene, 70, 1, 70, "#5fbf5f", 0, -0.5, 0);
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
      action: { type: "message", text: `${g.name} masih terkunci. Dibuka di fase berikutnya.` },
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
    ].every((p) => Math.hypot(p.x - x, p.z - z) > 6);
    if (!clear) continue;
    add(scene, 0.8, 2.4, 0.8, "#7a4a1e", x, 1.2, z);
    add(scene, 2.8, 2.4, 2.8, "#2e9e4a", x, 3.4, z);
    add(scene, 1.7, 1.2, 1.7, "#3fbf5e", x, 4.9, z);
    colliders.push({ kind: "circle", x, z, r: 0.6, top: 5.5 });
  }

  return { colliders, interactables, spawn: { x: 0, z: 8, rotY: Math.PI }, bound: WORLD_BOUND };
}
