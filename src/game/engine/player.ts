import { pushOut, supportHeight, type Collider, type Footprint } from "./collision";
import { clamp, dampAngle } from "./mathUtils";

export const PLAYER = {
  radius: 0.5,
  walk: 5,
  run: 8.5,
  accel: 40,
  airControl: 0.55,
  jumpVelocity: 9,
  gravity: 24,
  maxFall: 40,
  turnLambda: 14,
  bound: 32,
} as const;

export interface PlayerState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rotY: number;
  grounded: boolean;
}

/** moveZ > 0 = maju, moveX > 0 = kanan (relatif terhadap arah kamera). */
export interface PlayerInput {
  moveX: number;
  moveZ: number;
  sprint: boolean;
  jump: boolean;
}

export const createPlayer = (x: number, z: number, rotY = Math.PI): PlayerState => ({
  x,
  y: 0,
  z,
  vx: 0,
  vy: 0,
  vz: 0,
  rotY,
  grounded: true,
});

export const horizontalSpeed = (s: PlayerState) => Math.hypot(s.vx, s.vz);

const SUBSTEP = 1 / 60;
const fp: Footprint = { x: 0, y: 0, z: 0, r: PLAYER.radius };

function stepOnce(
  s: PlayerState,
  input: PlayerInput,
  camYaw: number,
  colliders: readonly Collider[],
  h: number,
  bound: number,
  jump: boolean,
) {
  // Kecepatan target, arah relatif kamera (kamera di belakang pemain, maju = menjauhi kamera).
  const mag = Math.hypot(input.moveX, input.moveZ);
  let tx = 0;
  let tz = 0;
  if (mag > 1e-6) {
    const nx = input.moveX / Math.max(mag, 1);
    const nz = input.moveZ / Math.max(mag, 1);
    const sinY = Math.sin(camYaw);
    const cosY = Math.cos(camYaw);
    const sp = input.sprint ? PLAYER.run : PLAYER.walk;
    tx = (-sinY * nz + cosY * nx) * sp;
    tz = (-cosY * nz - sinY * nx) * sp;
  }
  const a = PLAYER.accel * (s.grounded ? 1 : PLAYER.airControl) * h;
  const dvx = tx - s.vx;
  const dvz = tz - s.vz;
  const dl = Math.hypot(dvx, dvz);
  const k = dl > a ? a / dl : 1;
  s.vx += dvx * k;
  s.vz += dvz * k;

  if (jump && s.grounded) {
    s.vy = PLAYER.jumpVelocity;
    s.grounded = false;
  }

  const yPrev = s.y;
  s.vy = Math.max(s.vy - PLAYER.gravity * h, -PLAYER.maxFall);
  s.y += s.vy * h;
  s.x += s.vx * h;
  s.z += s.vz * h;

  const r = Math.hypot(s.x, s.z);
  if (r > bound) {
    s.x *= bound / r;
    s.z *= bound / r;
  }

  // Dinding diperiksa pada tinggi kaki sebelum bergerak agar pendaratan di atas kotak tidak terdorong ke samping.
  fp.x = s.x;
  fp.y = yPrev;
  fp.z = s.z;
  pushOut(fp, colliders);
  s.x = fp.x;
  s.z = fp.z;

  const support = supportHeight(fp, colliders);
  if (s.vy <= 0 && s.y <= support + 1e-4) {
    s.y = support;
    s.vy = 0;
    s.grounded = true;
  } else {
    s.grounded = false;
  }

  if (Math.hypot(s.vx, s.vz) > 0.15)
    s.rotY = dampAngle(s.rotY, Math.atan2(s.vx, s.vz), PLAYER.turnLambda, h);
}

/** Memperbarui pemain. dt dipecah menjadi langkah ≤ 1/60 detik agar tabrakan tetap akurat di FPS rendah. */
export function updatePlayer(
  s: PlayerState,
  input: PlayerInput,
  camYaw: number,
  colliders: readonly Collider[],
  dt: number,
  bound: number = PLAYER.bound,
): void {
  const n = clamp(Math.ceil(dt / SUBSTEP - 1e-9), 1, 6);
  const h = dt / n;
  let jump = input.jump;
  for (let i = 0; i < n; i++) {
    stepOnce(s, input, camYaw, colliders, h, bound, jump);
    jump = false;
  }
}
