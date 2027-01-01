import { damp } from "@/game/engine/mathUtils";

export type AnimState = "idle" | "walk" | "run" | "jump" | "interact" | "victory";
export type OneShot = "interact" | "victory";

/** Sudut sendi (radian). X mengayun ke depan/belakang, Z membuka ke samping. bodyY = naik-turun badan. */
export interface Pose {
  armLX: number;
  armRX: number;
  armLZ: number;
  armRZ: number;
  legLX: number;
  legRX: number;
  bodyY: number;
  lean: number;
}

export const NEUTRAL_POSE: Pose = {
  armLX: 0,
  armRX: 0,
  armLZ: 0,
  armRZ: 0,
  legLX: 0,
  legRX: 0,
  bodyY: 0,
  lean: 0,
};
export const ONE_SHOT_SECONDS: Record<OneShot, number> = { interact: 0.8, victory: 2.0 };
export const RUN_THRESHOLD = 6;
const IDLE_THRESHOLD = 0.3;
const STRIDE_REF_SPEED = 5;

export function resolveAnimState(i: {
  grounded: boolean;
  speed: number;
  oneShot: OneShot | null;
}): AnimState {
  if (!i.grounded) return "jump";
  if (i.oneShot) return i.oneShot;
  if (i.speed < IDLE_THRESHOLD) return "idle";
  return i.speed > RUN_THRESHOLD ? "run" : "walk";
}

/** Pose target untuk satu state pada waktu t (detik, sudah disesuaikan dengan kecepatan langkah). */
export function poseFor(state: AnimState, t: number): Pose {
  switch (state) {
    case "idle":
      return { ...NEUTRAL_POSE, armLZ: -0.06, armRZ: 0.06, bodyY: Math.sin(t * 2) * 0.02 };
    case "walk": {
      const s = Math.sin(t * 8);
      return {
        armLX: -s * 0.6,
        armRX: s * 0.6,
        armLZ: -0.05,
        armRZ: 0.05,
        legLX: s * 0.75,
        legRX: -s * 0.75,
        bodyY: Math.abs(Math.cos(t * 8)) * 0.06,
        lean: 0.05,
      };
    }
    case "run": {
      const s = Math.sin(t * 12);
      return {
        armLX: -s * 1.2,
        armRX: s * 1.2,
        armLZ: -0.1,
        armRZ: 0.1,
        legLX: s * 1.1,
        legRX: -s * 1.1,
        bodyY: Math.abs(Math.cos(t * 12)) * 0.12,
        lean: 0.22,
      };
    }
    case "jump":
      return {
        armLX: -2.4,
        armRX: -2.4,
        armLZ: -0.3,
        armRZ: 0.3,
        legLX: 0.5,
        legRX: -0.3,
        bodyY: 0,
        lean: 0,
      };
    case "interact":
      return {
        ...NEUTRAL_POSE,
        armRX: -1.65 + Math.sin(t * 10) * 0.25,
        armLZ: -0.06,
        armRZ: 0.26 + Math.sin(t * 12) * 0.16,
        lean: 0.04,
      };
    case "victory": {
      const s = Math.sin(t * 8);
      return {
        armLX: -2.9 + s * 0.25,
        armRX: -2.9 - s * 0.25,
        armLZ: -0.35,
        armRZ: 0.35,
        legLX: 0,
        legRX: 0,
        bodyY: Math.abs(Math.sin(t * 6)) * 0.15,
        lean: -0.05,
      };
    }
  }
}

const KEYS = Object.keys(NEUTRAL_POSE) as (keyof Pose)[];

/** Menggeser pose saat ini ke target dengan peredam eksponensial (perpindahan antaranimasi mulus). Mengubah `cur`. */
export function blendPose(cur: Pose, target: Pose, lambda: number, dt: number): Pose {
  for (const k of KEYS) cur[k] = damp(cur[k], target[k], lambda, dt);
  return cur;
}

/** Mesin keadaan animasi. interact dan victory diputar sekali dan dibatalkan bila pemain melompat atau bergerak. */
export class AnimationController {
  state: AnimState = "idle";
  readonly pose: Pose = { ...NEUTRAL_POSE };
  private t = 0;
  private oneShot: OneShot | null = null;
  private oneShotLeft = 0;

  play(kind: OneShot): void {
    this.oneShot = kind;
    this.oneShotLeft = ONE_SHOT_SECONDS[kind];
    this.t = 0;
  }

  update(dt: number, i: { grounded: boolean; speed: number }): AnimState {
    if (this.oneShot && (!i.grounded || i.speed > 1.5)) this.oneShot = null;
    if (this.oneShot) {
      this.oneShotLeft -= dt;
      if (this.oneShotLeft <= 0) this.oneShot = null;
    }
    const next = resolveAnimState({ grounded: i.grounded, speed: i.speed, oneShot: this.oneShot });
    if (next !== this.state) {
      this.state = next;
      if (next === "idle" || next === "walk" || next === "run") this.t = 0;
    }
    const cycling = next === "walk" || next === "run";
    this.t += dt * (cycling ? Math.max(0.6, i.speed / STRIDE_REF_SPEED) : 1);
    blendPose(this.pose, poseFor(next, this.t), 16, dt);
    return next;
  }
}
