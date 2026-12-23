import { describe, expect, it } from "vitest";
import { startPoint } from "./checkpoint";

const world = {
  spawn: { x: 0, z: 8 },
  bound: 34,
  colliders: [{ kind: "circle" as const, x: 5, z: 5, r: 1, top: 4 }],
};
const at = (x: number, z: number) => startPoint({ x, z, areaId: null }, world);

describe("titik mulai dari checkpoint", () => {
  it("memakai checkpoint yang aman", () => {
    expect(at(-3, 4)).toEqual({ x: -3, z: 4 });
  });
  it("kembali ke spawn bila kosong, di luar batas, atau di dalam penghalang", () => {
    expect(startPoint(null, world)).toBe(world.spawn);
    expect(at(34, 0)).toBe(world.spawn);
    expect(at(0, Number.NaN)).toBe(world.spawn);
    expect(at(5.2, 5)).toBe(world.spawn);
  });
});
