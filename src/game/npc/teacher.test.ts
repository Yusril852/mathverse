import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { buildHubWorld } from "@/game/world/hubWorld";
import { TEACHER_NAME, TEACHER_PLACES, TEACHER_TOPICS } from "./teacherData";
import { buildTeacher, TEACHER_SCALE } from "./teacherModel";

describe("data Pak Yusril", () => {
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
    const all = JSON.stringify(TEACHER_TOPICS);
    expect(all).not.toMatch(/@|\b\d{8,}\b/);
  });
});

describe("model Pak Yusril", () => {
  it("lebih tinggi daripada avatar pemain (±3,1 satuan)", () => {
    const box = new THREE.Box3().setFromObject(buildTeacher());
    expect(box.max.y - box.min.y).toBeGreaterThan(3.1 * 1.2);
    expect(TEACHER_SCALE).toBeGreaterThan(1.2);
  });

  it("satu mesh gabungan agar draw call hemat", () => {
    const meshes: THREE.Mesh[] = [];
    buildTeacher().traverse((o) => o instanceof THREE.Mesh && meshes.push(o));
    expect(meshes).toHaveLength(1);
  });
});

describe("Pak Yusril di dunia", () => {
  const world = buildHubWorld(new THREE.Scene());
  const teachers = world.interactables.filter((i) => i.action.type === "teacher");

  it("ada satu di setiap tempat, tanpa duplikat", () => {
    const places = teachers.map((t) => (t.action.type === "teacher" ? t.action.place : ""));
    expect([...places].sort()).toEqual([...TEACHER_PLACES].sort());
  });

  it("promptnya memuat nama display", () => {
    for (const t of teachers) expect(t.prompt).toContain(TEACHER_NAME);
  });

  it("titik spawn menjangkau Pak Yusril pertama", () => {
    const near = world.interactables
      .filter((i) => Math.hypot(i.x - world.spawn.x, i.z - world.spawn.z) <= (i.range ?? 3.6))
      .map((i) => i.id);
    expect(near).toContain("teacher-spawn");
  });
});
