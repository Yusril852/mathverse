import { describe, expect, it } from "vitest";
import { combineMove, stickVector, TOUCH, TouchInput } from "./touch";

const R = TOUCH.stickRadius;

describe("stickVector", () => {
  it("mengabaikan geseran di dalam deadzone", () => {
    expect(stickVector(0, 0)).toEqual({ moveX: 0, moveZ: 0 });
    expect(stickVector(R * TOUCH.deadzone, 0)).toEqual({ moveX: 0, moveZ: 0 });
  });

  it("analog: geseran setengah menghasilkan kecepatan sebagian", () => {
    const v = stickVector(R / 2, 0);
    expect(v.moveX).toBeGreaterThan(0);
    expect(v.moveX).toBeLessThan(1);
  });

  it("membatasi panjang vektor pada 1, juga diagonal", () => {
    const v = stickVector(R * 5, -R * 5);
    expect(Math.hypot(v.moveX, v.moveZ)).toBeCloseTo(1);
    expect(v.moveX).toBeGreaterThan(0);
    expect(v.moveZ).toBeGreaterThan(0);
  });

  it("geser ke atas berarti maju", () => {
    expect(stickVector(0, -R).moveZ).toBeCloseTo(1);
    expect(stickVector(0, R).moveZ).toBeCloseTo(-1);
  });
});

describe("combineMove", () => {
  it("membatasi tiap sumbu dan menggabungkan lari", () => {
    expect(
      combineMove({ moveX: 1, moveZ: 0, sprint: false }, { moveX: 0.5, moveZ: -0.5, sprint: true }),
    ).toEqual({ moveX: 1, moveZ: -0.5, sprint: true });
  });
});

describe("TouchInput", () => {
  it("menjumlahkan delta swipe, memakai sensitivitas, lalu mengosongkannya", () => {
    const t = new TouchInput();
    t.sensitivity = 2;
    t.startLook(1, 100, 100);
    t.move(1, 110, 95);
    t.move(1, 115, 95);
    const d = t.consumeLook();
    expect(d.x).toBeCloseTo(15 * TOUCH.lookScale * 2);
    expect(d.y).toBeCloseTo(-5 * TOUCH.lookScale * 2);
    expect(t.consumeLook()).toEqual({ x: 0, y: 0 });
  });

  it("memisahkan pointerId joystick, kamera, dan tombol", () => {
    const t = new TouchInput();
    t.startStick(1, 50, 300);
    t.startLook(2, 300, 300);
    t.press(3, "jump");
    t.move(1, 50, 300 - R);
    t.move(2, 320, 300);
    expect(t.read().moveZ).toBeCloseTo(1);
    expect(t.read().moveX).toBeCloseTo(0);
    expect(t.consumeLook().x).toBeCloseTo(20 * TOUCH.lookScale);
    expect(t.consumeJump()).toBe(true);
    expect(t.consumeJump()).toBe(false);

    t.end(2);
    t.end(3);
    expect(t.read().moveZ).toBeCloseTo(1);
    t.end(1);
    expect(t.read().moveZ).toBe(0);
  });

  it("menolak jari kedua di zona yang sama dan jari yang sudah punya peran", () => {
    const t = new TouchInput();
    expect(t.startStick(1, 0, 0)).toBe(true);
    expect(t.startStick(2, 10, 10)).toBe(false);
    expect(t.startLook(1, 0, 0)).toBe(false);
    expect(t.press(1, "jump")).toBe(false);
    t.move(2, 500, 500);
    t.end(2);
    expect(t.stickView()?.origin).toEqual({ x: 0, y: 0 });
  });

  it("lari bersifat sakelar; interaksi sekali tekan; releaseAll melepas jari", () => {
    const t = new TouchInput();
    t.press(1, "sprint");
    t.end(1);
    expect(t.read().sprint).toBe(true);
    t.startStick(2, 0, 0);
    t.move(2, R, 0);
    t.press(3, "interact");
    expect(t.consumeInteract()).toBe(true);
    t.releaseAll();
    expect(t.read()).toEqual({ moveX: 0, moveZ: 0, sprint: true });
    t.press(4, "sprint");
    expect(t.read().sprint).toBe(false);
  });

  it("knob joystick tidak melewati radius", () => {
    const t = new TouchInput();
    t.startStick(1, 0, 0);
    t.move(1, R * 3, 0);
    expect(t.stickView()?.knob).toEqual({ x: R, y: 0 });
  });
});
