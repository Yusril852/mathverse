import { QUESTS } from "@/content/quests";
import { createProgress, isUnlocked, MAX_ACTIVE_QUESTS } from "./engine";
import type { ActiveQuest, Checkpoint, PlayerProgress, QuestDef } from "./types";

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function cleanActive(raw: unknown, def: QuestDef): ActiveQuest | null {
  if (!isRecord(raw) || !num(raw.startedAt)) return null;
  const objs = isRecord(raw.objectives) ? raw.objectives : {};
  const foundRaw = isRecord(raw.found) ? raw.found : {};
  const out: ActiveQuest = { startedAt: raw.startedAt, objectives: {}, found: {} };
  for (const o of def.objectives) {
    if (o.type === "collect") {
      const ids = Array.isArray(foundRaw[o.id]) ? (foundRaw[o.id] as unknown[]) : [];
      const clean = [
        ...new Set(ids.filter((x): x is string => typeof x === "string" && x.length <= 40)),
      ];
      const kept = clean.slice(0, o.count);
      if (kept.length) out.found[o.id] = kept;
      if (kept.length) out.objectives[o.id] = kept.length;
    } else {
      const n = objs[o.id];
      if (num(n) && n > 0) out.objectives[o.id] = Math.min(Math.floor(n), o.count);
    }
  }
  return out;
}

function cleanCheckpoint(raw: unknown, bound: number): Checkpoint | null {
  if (!isRecord(raw) || !num(raw.x) || !num(raw.z)) return null;
  if (Math.abs(raw.x) > bound || Math.abs(raw.z) > bound) return null;
  const areaId = typeof raw.areaId === "string" && raw.areaId.length <= 40 ? raw.areaId : null;
  return { x: raw.x, z: raw.z, areaId };
}

/**
 * Mengubah data mentah dari Firestore menjadi PlayerProgress yang valid. Misi yang tidak dikenal dibuang,
 * hitungan dibatasi pada target, dan seluruh reward dihitung ulang dari misi yang selesai (nilai tersimpan
 * tidak dipercaya). Titik checkpoint di luar batas dunia dibuang sehingga pemain kembali ke spawn.
 */
export function sanitizeProgress(
  raw: unknown,
  opts: { defs?: readonly QuestDef[]; bound?: number } = {},
): PlayerProgress {
  const defs = opts.defs ?? QUESTS;
  const out = createProgress();
  if (!isRecord(raw)) return out;

  const completedRaw = isRecord(raw.completed) ? raw.completed : {};
  for (const def of defs) {
    const at = completedRaw[def.questId];
    if (!num(at)) continue;
    out.completed[def.questId] = at;
    out.rewards.xp.total += def.rewards.xp;
    out.rewards.xp.bySource.quest = (out.rewards.xp.bySource.quest ?? 0) + def.rewards.xp;
    out.rewards.items = [...new Set([...out.rewards.items, ...def.rewards.items])];
    out.rewards.badges = [...new Set([...out.rewards.badges, ...def.rewards.badges])];
    out.unlockedAreas = [...new Set([...out.unlockedAreas, ...def.rewards.unlockAreas])];
  }

  const activeRaw = isRecord(raw.active) ? raw.active : {};
  for (const def of defs) {
    if (def.questId in out.completed) continue;
    // Misi aktif yang syarat bukanya belum terpenuhi, atau melebihi batas, dianggap data palsu dan dibuang.
    if (!isUnlocked(out, def) || Object.keys(out.active).length >= MAX_ACTIVE_QUESTS) continue;
    const a = cleanActive(activeRaw[def.questId], def);
    if (a) out.active[def.questId] = a;
  }
  out.checkpoint = cleanCheckpoint(raw.checkpoint, opts.bound ?? 34);
  return out;
}
