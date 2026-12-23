import { areasAt } from "@/content/quests";
import { pushOut, type Collider } from "@/game/engine/collision";
import { PLAYER } from "@/game/engine/player";
import type { Checkpoint } from "./types";

export interface Point {
  x: number;
  z: number;
}

const round = (n: number) => Math.round(n * 100) / 100;

export function makeCheckpoint({ x, z }: Point): Checkpoint {
  return { x: round(x), z: round(z), areaId: areasAt(x, z)[0] ?? null };
}

/** Titik mulai: checkpoint bila di dalam batas dunia dan tidak menembus penghalang, selain itu spawn. */
export function startPoint(
  checkpoint: Checkpoint | null,
  world: { spawn: Point; bound: number; colliders: readonly Collider[] },
): Point {
  if (!checkpoint) return world.spawn;
  const { x, z } = checkpoint;
  const limit = world.bound - PLAYER.radius;
  if (!(Math.abs(x) <= limit && Math.abs(z) <= limit)) return world.spawn;
  const probe = { x, y: 0, z, r: PLAYER.radius };
  pushOut(probe, world.colliders);
  return Math.hypot(probe.x - x, probe.z - z) > 0.05 ? world.spawn : { x, z };
}
