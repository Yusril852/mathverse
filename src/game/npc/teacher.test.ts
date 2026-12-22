import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildHubWorld } from "@/game/world/hubWorld";
import { TEACHER_NAME, TEACHER_PLACES, TEACHER_TOPICS } from "./teacherData";
import { buildTeacher, TEACHER_SCALE } from "./teacherModel";

describe("data tanya-jawab", () => {
  it("setiap tempat punya sapaan dan minimal tiga pertanyaan berjawaban", () => {
    for (const id of TEACHER_PLACES) {
      const t = TEACHER_TOPICS[id];
      expect(t.greeting.length).toBeGreaterThan(10);
      expect(t.questions.length).toBeGreaterThanOrEqual(3);
      expect(new Set(t.questions.map((q) => q.id)).size).toBe(t.questions.length);
      for (const q of t.questions) {
        expect(q.q.trim().length).toBeGreaterThan(5);
        expect(q.a.trim().length).toBeGreaterThan(20);
      }
    }
  });

  it("tidak memuat email atau nomor telepon", () => {
    expect(JSON.stringify(TEACHER_TOPICS)).not.toMatch(/@|\b\d{8,}\b/);
  });

  it("sapaan Pak Yusril mengarahkan pemain ke orb di sebelah Papan Misi", () => {
    expect(TEACHER_TOPICS.spawn.greeting).toMatch(/orb/);
    expect(TEACHER_TOPICS.spawn.greeting).toMatch(/Papan Misi/);
  });

  it("hanya ada satu Pak Yusril, jadi tidak ada teks yang menyuruh mencarinya di setiap tempat", () => {
    expect(JSON.stringify(TEACHER_TOPICS)).not.toMatch(/di setiap tempat/);
  });
});

describe("model Pak Yusril", () => {
  it("lebih tinggi daripada avatar pemain (±3,1 satuan)", () => {
    const box = new THREE.Box3().setFromObject(buildTeacher(0, 0, 0).object);
    expect(box.max.y - box.min.y).toBeGreaterThan(3.1 * 1.2);
    expect(TEACHER_SCALE).toBeGreaterThan(1.2);
  });

  it("hanya dua mesh (badan dan lengan)", () => {
    const meshes: THREE.Mesh[] = [];
    buildTeacher(0, 0, 0).object.traverse((o) => o instanceof THREE.Mesh && meshes.push(o));
    expect(meshes).toHaveLength(2);
  });

  it("diam di tempat, bernapas, dan menoleh ke pemain saat didekati", () => {
    const t = buildTeacher(0, 0, 0);
    const figure = t.object.children[0] as THREE.Group;
    const ys = new Set<number>();
    for (let i = 0; i < 20; i++) {
      t.update(0.1, i * 0.1, 30, 0);
      ys.add(Math.round(figure.scale.y * 10000));
    }
    expect(ys.size).toBeGreaterThan(5);
    expect(t.object.position.x).toBe(0);
    expect(t.object.position.z).toBe(0);
    expect(t.object.rotation.y).toBeCloseTo(0, 1);
    for (let i = 0; i < 60; i++) t.update(0.1, 2 + i * 0.1, 5, 0);
    expect(t.object.rotation.y).toBeCloseTo(Math.PI / 2, 1);
    for (let i = 0; i < 60; i++) t.update(0.1, 8 + i * 0.1, 40, 0);
    expect(t.object.rotation.y).toBeCloseTo(0, 1);
  });
});

describe("tanya-jawab di dunia", () => {
  const world = buildHubWorld(new THREE.Scene());
  const kind = (t: string) => world.interactables.filter((i) => i.action.type === t);

  it("hanya satu Pak Yusril, dekat titik awal dan terjangkau dari spawn", () => {
    const [teacher] = kind("teacher");
    expect(kind("teacher")).toHaveLength(1);
    expect(teacher?.prompt).toContain(TEACHER_NAME);
    expect(
      Math.hypot((teacher?.x ?? 99) - world.spawn.x, (teacher?.z ?? 99) - world.spawn.z),
    ).toBeLessThan(teacher?.range ?? 0);
  });

  it("delapan tempat lain memakai benda pajangan, tanpa duplikat", () => {
    const places = kind("info").map((i) => (i.action.type === "info" ? i.action.place : ""));
    expect([...places].sort()).toEqual(TEACHER_PLACES.filter((p) => p !== "spawn").sort());
    expect(new Set(kind("info").map((i) => i.id)).size).toBe(8);
  });

  it("orb Math Guardian berada dekat Papan Misi", () => {
    const orb = world.interactables.find((i) => i.id === "math-guardian");
    const board = world.interactables.find((i) => i.id === "quest-board");
    expect(
      Math.hypot((orb?.x ?? 99) - (board?.x ?? 0), (orb?.z ?? 99) - (board?.z ?? 0)),
    ).toBeLessThan(5);
  });
});
