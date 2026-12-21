import type { MoveInput } from "./keyboard";

/**
 * Logika kontrol sentuh, murni tanpa DOM agar mudah dites. Menghasilkan MoveInput dan aksi
 * consume*() yang sama dengan KeyboardInput. Setiap jari dilacak lewat pointerId: satu jari
 * hanya punya satu peran (joystick, kamera, atau tombol).
 */
export const TOUCH = {
  /** Jarak geser (px) untuk kecepatan penuh. */
  stickRadius: 56,
  /** Bagian radius yang diabaikan agar jempol diam tidak menggerakkan pemain. */
  deadzone: 0.15,
  /** Pengali swipe terhadap gerak mouse. */
  lookScale: 1.3,
  sensitivities: [0.5, 0.75, 1, 1.5, 2],
} as const;

export type TouchButton = "jump" | "interact" | "sprint";

export interface Point {
  x: number;
  y: number;
}

/** Ubah geseran joystick (px, y ke bawah) menjadi vektor analog: deadzone, lalu panjang ≤ 1. */
export function stickVector(
  dx: number,
  dy: number,
  radius: number = TOUCH.stickRadius,
  deadzone: number = TOUCH.deadzone,
): { moveX: number; moveZ: number } {
  const len = Math.hypot(dx, dy);
  const mag = len / radius;
  if (mag <= deadzone) return { moveX: 0, moveZ: 0 };
  const scaled = Math.min((mag - deadzone) / (1 - deadzone), 1);
  return { moveX: (dx / len) * scaled, moveZ: (-dy / len) * scaled };
}

/** Gabungkan keyboard dan sentuh. Tiap sumbu dibatasi -1..1; panjang dinormalkan oleh fisika. */
export function combineMove(a: MoveInput, b: MoveInput): MoveInput {
  const axis = (v: number) => Math.max(-1, Math.min(1, v));
  return {
    moveX: axis(a.moveX + b.moveX),
    moveZ: axis(a.moveZ + b.moveZ),
    sprint: a.sprint || b.sprint,
  };
}

export class TouchInput {
  sensitivity = 1;
  private stick: { id: number; origin: Point; current: Point } | null = null;
  private look: { id: number; last: Point } | null = null;
  private readonly buttons = new Map<number, TouchButton>();
  private lookX = 0;
  private lookY = 0;
  private sprint = false;
  private jumpQ = false;
  private interactQ = false;

  private owns(id: number): boolean {
    return this.stick?.id === id || this.look?.id === id || this.buttons.has(id);
  }

  startStick(id: number, x: number, y: number): boolean {
    if (this.stick || this.owns(id)) return false;
    this.stick = { id, origin: { x, y }, current: { x, y } };
    return true;
  }

  startLook(id: number, x: number, y: number): boolean {
    if (this.look || this.owns(id)) return false;
    this.look = { id, last: { x, y } };
    return true;
  }

  /** Lompat dan interaksi aktif saat disentuh. Lari bersifat sakelar agar jempol kanan tetap bebas. */
  press(id: number, button: TouchButton): boolean {
    if (this.owns(id)) return false;
    this.buttons.set(id, button);
    if (button === "jump") this.jumpQ = true;
    else if (button === "interact") this.interactQ = true;
    else this.sprint = !this.sprint;
    return true;
  }

  move(id: number, x: number, y: number): void {
    if (this.stick?.id === id) {
      this.stick.current = { x, y };
    } else if (this.look?.id === id) {
      const k = TOUCH.lookScale * this.sensitivity;
      this.lookX += (x - this.look.last.x) * k;
      this.lookY += (y - this.look.last.y) * k;
      this.look.last = { x, y };
    }
  }

  end(id: number): void {
    if (this.stick?.id === id) this.stick = null;
    else if (this.look?.id === id) this.look = null;
    else this.buttons.delete(id);
  }

  /** Posisi untuk menggambar joystick; knob dibatasi pada radius. */
  stickView(): { origin: Point; knob: Point } | null {
    if (!this.stick) return null;
    const { origin, current } = this.stick;
    const dx = current.x - origin.x;
    const dy = current.y - origin.y;
    const k = Math.min(1, TOUCH.stickRadius / (Math.hypot(dx, dy) || 1));
    return { origin, knob: { x: dx * k, y: dy * k } };
  }

  read(): MoveInput {
    const v = this.stick
      ? stickVector(
          this.stick.current.x - this.stick.origin.x,
          this.stick.current.y - this.stick.origin.y,
        )
      : { moveX: 0, moveZ: 0 };
    return { ...v, sprint: this.sprint };
  }

  /** Total swipe sejak frame lalu (sudah dikali sensitivitas). */
  consumeLook(): Point {
    const d = { x: this.lookX, y: this.lookY };
    this.lookX = 0;
    this.lookY = 0;
    return d;
  }

  consumeJump(): boolean {
    const v = this.jumpQ;
    this.jumpQ = false;
    return v;
  }

  consumeInteract(): boolean {
    const v = this.interactQ;
    this.interactQ = false;
    return v;
  }

  /** Lepas semua jari (tab disembunyikan, jendela kehilangan fokus). Sakelar lari dipertahankan. */
  releaseAll(): void {
    this.stick = null;
    this.look = null;
    this.buttons.clear();
    this.lookX = 0;
    this.lookY = 0;
    this.jumpQ = false;
    this.interactQ = false;
  }
}
