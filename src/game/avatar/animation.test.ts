import { describe, expect, it } from "vitest";
import {
  AnimationController,
  blendPose,
  NEUTRAL_POSE,
  ONE_SHOT_SECONDS,
  poseFor,
  resolveAnimState,
} from "./animation";

describe("resolveAnimState", () => {
  it("di udara selalu jump, bahkan saat one-shot", () => {
    expect(resolveAnimState({ grounded: false, speed: 0, oneShot: "victory" })).toBe("jump");
  });
  it("diam, jalan, lari menurut kecepatan", () => {
    expect(resolveAnimState({ grounded: true, speed: 0, oneShot: null })).toBe("idle");
    expect(resolveAnimState({ grounded: true, speed: 4.5, oneShot: null })).toBe("walk");
    expect(resolveAnimState({ grounded: true, speed: 8, oneShot: null })).toBe("run");
  });
  it("one-shot menang atas idle", () => {
    expect(resolveAnimState({ grounded: true, speed: 0, oneShot: "interact" })).toBe("interact");
  });
});

describe("poseFor", () => {
  it("jalan: kaki kiri dan kanan berlawanan, lengan berlawanan dengan kaki sisinya", () => {
    const p = poseFor("walk", 0.1);
    expect(p.legLX).toBeCloseTo(-p.legRX, 6);
    expect(p.armLX * p.legLX).toBeLessThan(0);
  });
  it("lari lebih lebar dan lebih condong daripada jalan", () => {
    let wa = 0,
      ra = 0;
    for (let t = 0; t < 2; t += 0.01) {
      wa = Math.max(wa, Math.abs(poseFor("walk", t).legLX));
      ra = Math.max(ra, Math.abs(poseFor("run", t).legLX));
    }
    expect(ra).toBeGreaterThan(wa);
    expect(poseFor("run", 0).lean).toBeGreaterThan(poseFor("walk", 0).lean);
  });
  it("kemenangan mengangkat kedua tangan; lompat juga mengangkat tangan", () => {
    const v = poseFor("victory", 0);
    expect(v.armLX).toBeLessThan(-2.4);
    expect(v.armRX).toBeLessThan(-2.4);
    expect(poseFor("jump", 0).armLX).toBeLessThan(-2);
  });
  it("interaksi mengangkat tangan kanan saja", () => {
    const p = poseFor("interact", 0);
    expect(p.armRX).toBeLessThan(-1);
    expect(Math.abs(p.armLX)).toBeLessThan(0.1);
  });
  it("idle nyaris diam", () => {
    const p = poseFor("idle", 1);
    expect(Math.abs(p.legLX)).toBe(0);
    expect(Math.abs(p.bodyY)).toBeLessThan(0.03);
  });
});

describe("blendPose", () => {
  it("konvergen ke target tanpa melompat", () => {
    const cur = { ...NEUTRAL_POSE };
    const target = poseFor("jump", 0);
    blendPose(cur, target, 16, 1 / 60);
    expect(Math.abs(cur.armLX)).toBeGreaterThan(0);
    expect(Math.abs(cur.armLX)).toBeLessThan(Math.abs(target.armLX));
    for (let i = 0; i < 120; i++) blendPose(cur, target, 16, 1 / 60);
    expect(cur.armLX).toBeCloseTo(target.armLX, 3);
  });
});

describe("AnimationController", () => {
  const still = { grounded: true, speed: 0 };
  it("victory diputar lalu kembali ke idle", () => {
    const c = new AnimationController();
    c.play("victory");
    expect(c.update(0.1, still)).toBe("victory");
    let s = c.state;
    for (let t = 0; t < ONE_SHOT_SECONDS.victory + 0.2; t += 0.05) s = c.update(0.05, still);
    expect(s).toBe("idle");
  });
  it("bergerak membatalkan one-shot; melompat juga", () => {
    const a = new AnimationController();
    a.play("interact");
    expect(a.update(0.05, { grounded: true, speed: 5 })).toBe("walk");
    const b = new AnimationController();
    b.play("victory");
    expect(b.update(0.05, { grounded: false, speed: 0 })).toBe("jump");
    expect(b.update(0.05, still)).toBe("idle");
  });
  it("transisi jalan ke lari memakai state run", () => {
    const c = new AnimationController();
    expect(c.update(0.05, { grounded: true, speed: 5 })).toBe("walk");
    expect(c.update(0.05, { grounded: true, speed: 8.5 })).toBe("run");
  });
});
