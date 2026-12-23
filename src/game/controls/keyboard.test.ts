import { describe, expect, it } from "vitest";
import { KeyboardInput } from "./keyboard";

const setup = () => {
  const target = new EventTarget();
  const input = new KeyboardInput(target);
  const fire = (type: "keydown" | "keyup", code: string, repeat = false) => {
    const e = Object.assign(new Event(type, { cancelable: true }), { code, repeat });
    target.dispatchEvent(e);
    return e;
  };
  return { target, input, fire };
};

describe("KeyboardInput", () => {
  it("WASD dan panah menghasilkan vektor gerak", () => {
    const { input, fire } = setup();
    fire("keydown", "KeyW");
    fire("keydown", "ArrowRight");
    expect(input.read()).toEqual({ moveX: 1, moveZ: 1, sprint: false });
    fire("keyup", "KeyW");
    expect(input.read().moveZ).toBe(0);
  });
  it("tombol berlawanan saling meniadakan; Shift = sprint", () => {
    const { input, fire } = setup();
    fire("keydown", "KeyA");
    fire("keydown", "KeyD");
    fire("keydown", "ShiftLeft");
    expect(input.read()).toEqual({ moveX: 0, moveZ: 0, sprint: true });
  });
  it("lompat/interaksi/kemenangan sekali tekan, bukan menahan", () => {
    const { input, fire } = setup();
    fire("keydown", "Space");
    fire("keydown", "Space", true);
    expect(input.consumeJump()).toBe(true);
    expect(input.consumeJump()).toBe(false);
    fire("keydown", "KeyE");
    expect(input.consumeInteract()).toBe(true);
    fire("keydown", "KeyV");
    expect(input.consumeVictory()).toBe(true);
  });
  it("mencegah scroll bawaan untuk tombol game saja", () => {
    const { fire } = setup();
    expect(fire("keydown", "Space").defaultPrevented).toBe(true);
    expect(fire("keydown", "KeyP").defaultPrevented).toBe(false);
  });
  it("kehilangan fokus melepas semua tombol; dispose berhenti mendengar", () => {
    const { input, fire, target } = setup();
    fire("keydown", "KeyW");
    target.dispatchEvent(new Event("blur"));
    expect(input.read().moveZ).toBe(0);
    input.dispose();
    fire("keydown", "KeyW");
    expect(input.read().moveZ).toBe(0);
  });
});

describe("mengetik di input", () => {
  it("tidak dianggap perintah gerak dan tidak dicegah", () => {
    const target = new EventTarget();
    const input = new KeyboardInput(target);
    const event = new Event("keydown", { cancelable: true });
    Object.defineProperty(event, "code", { value: "KeyA" });
    Object.defineProperty(event, "target", { value: { tagName: "INPUT" } });
    target.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(input.read().moveX).toBe(0);
    input.dispose();
  });
});
