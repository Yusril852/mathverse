import { describe, expect, it } from "vitest";
import { PRESENCE } from "./presence";
import { PresencePublisher, wrapAngle, type PresenceSource } from "./publisher";

const src = (o: Partial<PresenceSource> = {}): PresenceSource => ({
  x: 0,
  y: 0,
  z: 0,
  rotY: 0,
  anim: "idle",
  ...o,
});

describe("PresencePublisher", () => {
  it("mengirim state pertama, lalu diam selama pemain diam", () => {
    const p = new PresencePublisher();
    expect(p.tick(src(), 1000)).not.toBeNull();
    expect(p.tick(src(), 1000 + PRESENCE.sendIntervalMs * 5)).toBeNull();
  });

  it("membatasi laju kirim dan membulatkan muatan", () => {
    const p = new PresencePublisher();
    p.tick(src(), 0);
    expect(p.tick(src({ x: 5 }), PRESENCE.sendIntervalMs - 1)).toBeNull();
    const out = p.tick(src({ x: 5.12345 }), PRESENCE.sendIntervalMs);
    expect(out?.x).toBe(5.12);
    expect(out?.t).toBe(PRESENCE.sendIntervalMs);
  });

  it("mengirim saat ganti animasi atau berputar", () => {
    const p = new PresencePublisher();
    p.tick(src(), 0);
    expect(p.tick(src({ anim: "jump" }), 1000)).not.toBeNull();
    expect(p.tick(src({ anim: "jump", rotY: 1 }), 2000)).not.toBeNull();
  });

  it("reset memaksa kirim ulang walau tidak ada perubahan", () => {
    const p = new PresencePublisher();
    p.tick(src(), 0);
    expect(p.tick(src(), 5000)).toBeNull();
    p.reset();
    expect(p.tick(src(), 5001)).not.toBeNull();
  });

  it("mengirim detak walau diam setelah heartbeatMs, tidak sebelumnya", () => {
    const p = new PresencePublisher();
    p.tick(src(), 0);
    expect(p.tick(src(), PRESENCE.heartbeatMs - 1)).toBeNull();
    expect(p.tick(src(), PRESENCE.heartbeatMs)).not.toBeNull();
    expect(p.tick(src(), PRESENCE.heartbeatMs + 1000)).toBeNull();
  });

  it("selalu mengirim sudut dalam -π..π", () => {
    const p = new PresencePublisher();
    const out = p.tick(src({ rotY: 7.5 }), 0);
    expect(Math.abs(out?.rotY ?? 99)).toBeLessThanOrEqual(3.15);
    expect(wrapAngle(2 * Math.PI)).toBeCloseTo(0);
  });

  it("hanya berisi field yang diizinkan aturan database", () => {
    const out = new PresencePublisher().tick(src(), 1);
    expect(Object.keys(out ?? {}).sort()).toEqual(["anim", "rotY", "t", "x", "y", "z"]);
  });
});
