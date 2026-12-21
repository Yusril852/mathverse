import { describe, expect, it } from "vitest";
import { angleDiff, clamp, damp, dampAngle } from "@/game/engine/mathUtils";
import { CAMERA, cameraOffset, clampPitch } from "./cameraMath";

describe("cameraOffset", () => {
  it("jarak ke fokus sama dengan distance", () => {
    const o = cameraOffset(0.7, 0.5, 9);
    expect(Math.hypot(o.x, o.y, o.z)).toBeCloseTo(9, 5);
  });
  it("yaw 0 menempatkan kamera di belakang (+z) dan di atas", () => {
    const o = cameraOffset(0, 0.5);
    expect(o.z).toBeGreaterThan(0);
    expect(Math.abs(o.x)).toBeLessThan(1e-9);
    expect(o.y).toBeGreaterThan(0);
  });
  it("pitch dibatasi", () => {
    expect(clampPitch(-5)).toBe(CAMERA.minPitch);
    expect(clampPitch(5)).toBe(CAMERA.maxPitch);
  });
});

describe("mathUtils", () => {
  it("damp mendekati target dan tidak melampaui", () => {
    let v = 0;
    for (let i = 0; i < 120; i++) v = damp(v, 10, 10, 1 / 60);
    expect(v).toBeGreaterThan(9.9);
    expect(v).toBeLessThanOrEqual(10);
  });
  it("damp konsisten di FPS berbeda", () => {
    let a = 0;
    for (let i = 0; i < 30; i++) a = damp(a, 10, 8, 1 / 30);
    let b = 0;
    for (let i = 0; i < 120; i++) b = damp(b, 10, 8, 1 / 120);
    expect(a).toBeCloseTo(b, 6);
  });
  it("angleDiff memilih arah terpendek melewati batas PI", () => {
    expect(angleDiff(3, -3)).toBeCloseTo(2 * Math.PI - 6, 6);
    expect(Math.abs(angleDiff(0, Math.PI * 2))).toBeLessThan(1e-9);
  });
  it("dampAngle berputar lewat sisi terpendek", () => {
    const r = dampAngle(3.0, -3.0, 20, 1 / 60);
    expect(r).toBeGreaterThan(3.0);
  });
  it("clamp", () => expect(clamp(5, 0, 3)).toBe(3));
});
