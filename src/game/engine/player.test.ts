import { describe, expect, it } from "vitest";
import type { Collider } from "./collision";
import {
  createPlayer,
  horizontalSpeed,
  PLAYER,
  updatePlayer,
  type PlayerInput,
  type PlayerState,
} from "./player";

const none: PlayerInput = { moveX: 0, moveZ: 0, sprint: false, jump: false };
const fwd = (sprint = false): PlayerInput => ({ moveX: 0, moveZ: 1, sprint, jump: false });
const run = (
  s: PlayerState,
  input: PlayerInput,
  yaw: number,
  cols: Collider[],
  seconds: number,
  dt = 1 / 60,
) => {
  for (let t = 0; t < seconds; t += dt) updatePlayer(s, input, yaw, cols, dt);
};
const wall = (minZ: number, maxZ: number, top = 2): Collider => ({
  kind: "box",
  minX: -5,
  maxX: 5,
  minZ,
  maxZ,
  top,
});

describe("gerak relatif kamera", () => {
  it("maju pada yaw 0 menuju -z", () => {
    const s = createPlayer(0, 0);
    run(s, fwd(), 0, [], 0.5);
    expect(s.z).toBeLessThan(-1);
    expect(Math.abs(s.x)).toBeLessThan(1e-6);
  });
  it("maju pada yaw 90 derajat menuju -x", () => {
    const s = createPlayer(0, 0);
    run(s, fwd(), Math.PI / 2, [], 0.5);
    expect(s.x).toBeLessThan(-1);
  });
  it("lari lebih cepat dari jalan, dan diagonal tidak lebih cepat", () => {
    const a = createPlayer(0, 0);
    run(a, fwd(false), 0, [], 1);
    const b = createPlayer(0, 0);
    run(b, fwd(true), 0, [], 1);
    const c = createPlayer(0, 0);
    run(c, { moveX: 1, moveZ: 1, sprint: false, jump: false }, 0, [], 1);
    expect(horizontalSpeed(b)).toBeGreaterThan(horizontalSpeed(a));
    expect(horizontalSpeed(c)).toBeLessThanOrEqual(PLAYER.walk + 1e-6);
  });
});

describe("tabrakan", () => {
  it("tidak menembus dinding", () => {
    const s = createPlayer(0, 0);
    run(s, fwd(true), 0, [wall(-3, -2)], 2);
    expect(s.z).toBeGreaterThanOrEqual(-1.5 - 1e-6);
    expect(s.z).toBeLessThan(-1.4);
  });
  it("tidak menembus dinding tipis pada FPS rendah (dt 0,05)", () => {
    const s = createPlayer(0, 0);
    run(s, fwd(true), 0, [wall(-3.1, -2.9)], 3, 0.05);
    expect(s.z).toBeGreaterThanOrEqual(-2.4 - 1e-6);
  });
  it("meluncur menyamping di dinding saat miring", () => {
    const s = createPlayer(0, 0);
    const longWall: Collider = { kind: "box", minX: -50, maxX: 50, minZ: -3, maxZ: -2, top: 2 };
    run(s, { moveX: 1, moveZ: 1, sprint: false, jump: false }, 0, [longWall], 1.5);
    expect(s.x).toBeGreaterThan(2);
    expect(s.z).toBeGreaterThanOrEqual(-1.5 - 1e-6);
  });
  it("tetap di dalam batas dunia", () => {
    const s = createPlayer(0, 0);
    run(s, { moveX: 1, moveZ: 0, sprint: true, jump: false }, 0, [], 10);
    expect(Math.hypot(s.x, s.z)).toBeLessThanOrEqual(PLAYER.bound + 1e-6);
  });
});

describe("lompat dan gravitasi", () => {
  it("jatuh ke tanah dan berhenti", () => {
    const s = createPlayer(0, 0);
    s.y = 5;
    s.grounded = false;
    run(s, none, 0, [], 2);
    expect(s.y).toBe(0);
    expect(s.grounded).toBe(true);
  });
  it("lompat naik lalu mendarat kembali", () => {
    const s = createPlayer(0, 0);
    updatePlayer(s, { ...none, jump: true }, 0, [], 1 / 60);
    expect(s.grounded).toBe(false);
    let peak = 0;
    for (let i = 0; i < 120; i++) {
      updatePlayer(s, none, 0, [], 1 / 60);
      peak = Math.max(peak, s.y);
    }
    expect(peak).toBeGreaterThan(1.4);
    expect(peak).toBeLessThan(1.9);
    expect(s.grounded).toBe(true);
  });
  it("tidak bisa lompat di udara", () => {
    const s = createPlayer(0, 0);
    s.y = 3;
    s.grounded = false;
    updatePlayer(s, { ...none, jump: true }, 0, [], 1 / 60);
    expect(s.vy).toBeLessThan(0);
  });
  it("melompati rintangan rendah", () => {
    const hurdle: Collider = { kind: "box", minX: -2, maxX: 2, minZ: -1, maxZ: 0, top: 1 };
    const s = createPlayer(0, 8);
    let jumped = false;
    for (let i = 0; i < 300; i++) {
      const jump = !jumped && s.z <= 0 + PLAYER.radius + 2.2;
      if (jump) jumped = true;
      updatePlayer(s, { moveX: 0, moveZ: 1, sprint: true, jump }, 0, [hurdle], 1 / 60);
    }
    expect(s.z).toBeLessThan(-1.5);
  });
  it("rintangan tinggi tidak bisa dilompati", () => {
    const tall: Collider = { kind: "box", minX: -2, maxX: 2, minZ: -1, maxZ: 0, top: 3 };
    const s = createPlayer(0, 8);
    let jumped = false;
    for (let i = 0; i < 300; i++) {
      const jump = !jumped && s.z <= 2.7;
      if (jump) jumped = true;
      updatePlayer(s, { moveX: 0, moveZ: 1, sprint: true, jump }, 0, [tall], 1 / 60);
    }
    expect(s.z).toBeGreaterThanOrEqual(0.5 - 1e-6);
  });
  it("mendarat dan berdiri di atas kotak, lalu jatuh saat melangkah turun", () => {
    const crate: Collider = { kind: "box", minX: -2, maxX: 2, minZ: -2, maxZ: 2, top: 1 };
    const s = createPlayer(0, 5);
    let jumped = false;
    for (let i = 0; i < 60 * 2; i++) {
      const jump = !jumped && s.z <= 3.5;
      if (jump) jumped = true;
      updatePlayer(
        s,
        i < 90 ? { moveX: 0, moveZ: 1, sprint: false, jump } : none,
        0,
        [crate],
        1 / 60,
      );
    }
    expect(s.y).toBeCloseTo(1, 5);
    expect(s.grounded).toBe(true);
    for (let i = 0; i < 120; i++)
      updatePlayer(s, { moveX: 0, moveZ: 1, sprint: false, jump: false }, 0, [crate], 1 / 60);
    expect(s.y).toBe(0);
  });
});
