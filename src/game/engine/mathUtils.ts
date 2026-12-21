export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Peredam eksponensial yang stabil di FPS berapa pun (bebas dari frame rate). */
export const damp = (current: number, target: number, lambda: number, dt: number) =>
  target + (current - target) * Math.exp(-lambda * dt);

/** Selisih sudut terpendek dari a ke b, dalam (-PI, PI]. */
export function angleDiff(a: number, b: number): number {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d <= -Math.PI) d += Math.PI * 2;
  return d;
}

export const dampAngle = (current: number, target: number, lambda: number, dt: number) =>
  current + angleDiff(current, target) * (1 - Math.exp(-lambda * dt));
