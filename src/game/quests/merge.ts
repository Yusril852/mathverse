import { sanitizeProgress } from "./sanitize";
import type { ActiveQuest, PlayerProgress } from "./types";

function mergeActive(a: ActiveQuest, b: ActiveQuest): ActiveQuest {
  const objectives = { ...a.objectives };
  for (const [id, n] of Object.entries(b.objectives)) {
    objectives[id] = Math.max(objectives[id] ?? 0, n);
  }
  const found = { ...a.found };
  for (const [id, ids] of Object.entries(b.found)) {
    found[id] = [...new Set([...(found[id] ?? []), ...ids])];
  }
  return { startedAt: Math.min(a.startedAt, b.startedAt), objectives, found };
}

/**
 * Menggabungkan progres server dan lokal tanpa menghilangkan apa pun: misi selesai digabung (waktu di server
 * menang, karena rules melarang mengubahnya), tujuan diambil yang paling maju, reward dihitung ulang.
 */
export function mergeProgress(
  remote: PlayerProgress,
  local: PlayerProgress,
  preferLocalCheckpoint: boolean,
): PlayerProgress {
  const active: Record<string, ActiveQuest> = { ...remote.active };
  for (const [id, quest] of Object.entries(local.active)) {
    const other = active[id];
    active[id] = other ? mergeActive(other, quest) : quest;
  }
  const [first, second] = preferLocalCheckpoint ? [local, remote] : [remote, local];
  return sanitizeProgress({
    completed: { ...local.completed, ...remote.completed },
    active,
    checkpoint: first.checkpoint ?? second.checkpoint,
  });
}
