import { describe, expect, it } from "vitest";
import {
  parsePresence,
  PRESENCE,
  quantize,
  shouldSend,
  SnapshotBuffer,
  type PresenceState,
} from "./presence";

const st = (o: Partial<PresenceState> = {}): PresenceState => ({
  x: 0,
  y: 0,
  z: 0,
  rotY: 0,
  anim: "idle",
  t: 0,
  ...o,
});

describe("shouldSend", () => {
  it("tidak mengirim sebelum interval berlalu", () => {
    expect(shouldSend(st(), st({ x: 5 }), 50, 0)).toBe(false);
  });
  it("tidak mengirim bila tidak ada perubahan berarti", () => {
    expect(shouldSend(st(), st({ x: 0.01 }), 1000, 0)).toBe(false);
  });
  it("mengirim saat bergerak, berputar, atau ganti animasi", () => {
    expect(shouldSend(st(), st({ z: 1 }), 1000, 0)).toBe(true);
    expect(shouldSend(st(), st({ rotY: 1 }), 1000, 0)).toBe(true);
    expect(shouldSend(st(), st({ anim: "jump" }), 1000, 0)).toBe(true);
  });
  it("selalu mengirim state pertama", () => {
    expect(shouldSend(null, st(), PRESENCE.sendIntervalMs, 0)).toBe(true);
  });
});

describe("quantize", () => {
  it("membulatkan ke 2 desimal", () => {
    expect(quantize(st({ x: 1.23456, rotY: 0.987 })).x).toBe(1.23);
    expect(quantize(st({ rotY: 0.987 })).rotY).toBe(0.99);
  });
});

describe("SnapshotBuffer", () => {
  it("kosong mengembalikan null; satu snapshot dipakai apa adanya", () => {
    const b = new SnapshotBuffer();
    expect(b.sample(1000)).toBeNull();
    b.push(st({ x: 3, t: 0 }));
    expect(b.sample(1000)?.x).toBe(3);
  });
  it("menginterpolasi posisi di antara dua snapshot dengan penundaan render", () => {
    const b = new SnapshotBuffer();
    b.push(st({ x: 0, t: 1000 }));
    b.push(st({ x: 10, t: 1100 }));
    const mid = b.sample(1050 + PRESENCE.interpDelayMs);
    expect(mid?.x).toBeCloseTo(5, 5);
  });
  it("menginterpolasi sudut lewat sisi terpendek", () => {
    const b = new SnapshotBuffer();
    b.push(st({ rotY: 3.0, t: 0 }));
    b.push(st({ rotY: -3.0, t: 100 }));
    const r = b.sample(50 + PRESENCE.interpDelayMs)?.rotY ?? 0;
    expect(Math.abs(r)).toBeGreaterThan(3.0);
  });
  it("mengabaikan snapshot basi dan membatasi ukuran buffer", () => {
    const b = new SnapshotBuffer();
    b.push(st({ t: 100 }));
    b.push(st({ t: 50 }));
    expect(b.size).toBe(1);
    for (let i = 0; i < 50; i++) b.push(st({ t: 200 + i }));
    expect(b.size).toBe(PRESENCE.maxBuffer);
  });
  it("melewati snapshot terakhir memakai yang terakhir (tanpa ekstrapolasi)", () => {
    const b = new SnapshotBuffer();
    b.push(st({ x: 1, t: 0 }));
    b.push(st({ x: 2, t: 100 }));
    expect(b.sample(5000)?.x).toBe(2);
  });
});

describe("parsePresence", () => {
  const ok = { x: 1, y: 0, z: 2, rotY: 0.5, anim: "walk", t: 1000 };
  it("menerima data sesuai kontrak", () => {
    expect(parsePresence(ok)).toEqual(ok);
  });
  it("menolak data rusak, tipe salah, anim tak dikenal, dan nilai tak hingga", () => {
    expect(parsePresence(null)).toBeNull();
    expect(parsePresence("x")).toBeNull();
    expect(parsePresence({ ...ok, anim: "terbang" })).toBeNull();
    expect(parsePresence({ ...ok, x: "1" })).toBeNull();
    expect(parsePresence({ ...ok, z: Infinity })).toBeNull();
    const tanpaT: Record<string, unknown> = { ...ok };
    delete tanpaT.t;
    expect(parsePresence(tanpaT)).toBeNull();
  });
  it("membuang field tambahan seperti nama atau email", () => {
    const out = parsePresence({ ...ok, email: "x@gmail.com", name: "Budi" });
    expect(Object.keys(out ?? {}).sort()).toEqual(["anim", "rotY", "t", "x", "y", "z"]);
  });
});
