import { clamp } from "@/game/engine/mathUtils";

export const CAMERA = {
  distance: 9,
  minPitch: 0.12,
  maxPitch: 1.25,
  lookHeight: 1.8,
  followLambda: 10,
  followLambdaY: 6,
  minHeight: 0.6,
  dragYaw: 0.005,
  dragPitch: 0.004,
} as const;

export const clampPitch = (p: number) => clamp(p, CAMERA.minPitch, CAMERA.maxPitch);

/** Posisi kamera relatif terhadap titik fokus. yaw 0 = kamera di belakang (+z) yang menatap ke -z. */
export function cameraOffset(yaw: number, pitch: number, distance: number = CAMERA.distance) {
  const cp = Math.cos(pitch);
  return {
    x: Math.sin(yaw) * cp * distance,
    y: Math.sin(pitch) * distance,
    z: Math.cos(yaw) * cp * distance,
  };
}
