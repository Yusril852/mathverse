import { describe, expect, it } from "vitest";
import { pushOut, supportHeight, type Collider, type Footprint } from "./collision";

const box = (top: number): Collider => ({ kind: "box", minX: -1, maxX: 1, minZ: -1, maxZ: 1, top });
const at = (x: number, y: number, z: number): Footprint => ({ x, y, z, r: 0.5 });

describe("pushOut", () => {
  it("mendorong keluar dari kotak yang lebih tinggi dari kaki", () => {
    const f = at(1.2, 0, 0);
    pushOut(f, [box(2)]);
    expect(f.x).toBeCloseTo(1.5, 5);
  });
  it("mengabaikan kotak yang lebih rendah dari kaki (bisa dilangkahi)", () => {
    const f = at(1.2, 1.0, 0);
    pushOut(f, [box(1)]);
    expect(f.x).toBeCloseTo(1.2, 5);
  });
  it("mendorong keluar dari lingkaran", () => {
    const f = at(0.7, 0, 0);
    pushOut(f, [{ kind: "circle", x: 0, z: 0, r: 0.6, top: 5 }]);
    expect(Math.hypot(f.x, f.z)).toBeCloseTo(1.1, 5);
  });
  it("pusat di dalam kotak tetap keluar lewat sisi terdekat", () => {
    const f = at(0.9, 0, 0);
    pushOut(f, [box(2)]);
    expect(f.x).toBeGreaterThanOrEqual(1.5 - 1e-6);
  });
  it("sudut dua kotak tidak membuat pemain terjepit", () => {
    const f = at(1.1, 0, 1.1);
    pushOut(f, [box(2), { kind: "box", minX: 1.2, maxX: 3, minZ: -1, maxZ: 3, top: 2 }]);
    for (const c of [box(2)]) expect(supportHeight(f, [c])).toBe(0);
  });
});

describe("supportHeight", () => {
  it("0 di tanah kosong", () => expect(supportHeight(at(5, 0, 5), [box(1)])).toBe(0));
  it("tinggi kotak bila kaki setinggi atau di atas kotak dan menumpang", () => {
    expect(supportHeight(at(0, 1, 0), [box(1)])).toBe(1);
    expect(supportHeight(at(0, 3, 0), [box(1)])).toBe(1);
  });
  it("kotak lebih tinggi dari kaki bukan pijakan", () =>
    expect(supportHeight(at(0, 0.2, 0), [box(1)])).toBe(0));
});
