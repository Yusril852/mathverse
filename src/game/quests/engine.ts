import { QUESTS } from "@/content/quests";
import type {
  ActiveQuest,
  GameEvent,
  ObjectiveDef,
  PlayerProgress,
  QuestDef,
  QuestEvent,
  QuestRewards,
  QuestStatus,
  StepResult,
} from "./types";

export const MAX_ACTIVE_QUESTS = 3;

type Defs = readonly QuestDef[];

export function createProgress(): PlayerProgress {
  return {
    version: 1,
    active: {},
    completed: {},
    unlockedAreas: [],
    rewards: { xp: { total: 0, bySource: {} }, items: [], badges: [] },
    checkpoint: null,
  };
}

const find = (defs: Defs, id: string) => defs.find((q) => q.questId === id);

const objectiveCount = (a: ActiveQuest, o: ObjectiveDef) =>
  Math.min(a.objectives[o.id] ?? 0, o.count);
const objectiveDone = (a: ActiveQuest, o: ObjectiveDef) => objectiveCount(a, o) >= o.count;
const allDone = (def: QuestDef, a: ActiveQuest) => def.objectives.every((o) => objectiveDone(a, o));

export function isUnlocked(p: PlayerProgress, def: QuestDef): boolean {
  return (
    def.unlockCondition.quests.every((q) => q in p.completed) &&
    def.unlockCondition.areas.every((a) => p.unlockedAreas.includes(a))
  );
}

export function questStatus(p: PlayerProgress, def: QuestDef): QuestStatus {
  if (def.questId in p.completed) return "completed";
  const active = p.active[def.questId];
  if (active) return allDone(def, active) ? "ready" : "active";
  return isUnlocked(p, def) ? "available" : "locked";
}

/** Misi yang bisa diambil sekarang, opsional hanya yang diberikan oleh NPC tertentu. */
export function availableQuests(
  p: PlayerProgress,
  npcId?: string,
  defs: Defs = QUESTS,
): QuestDef[] {
  return defs.filter((d) => (!npcId || d.npc === npcId) && questStatus(p, d) === "available");
}

export interface ObjectiveRow {
  def: ObjectiveDef;
  count: number;
  done: boolean;
}

/** Baris tujuan untuk Quest Journal dan HUD. Misi yang belum diambil menampilkan hitungan nol. */
export function describeObjectives(p: PlayerProgress, def: QuestDef): ObjectiveRow[] {
  const done = def.questId in p.completed;
  const active = p.active[def.questId];
  return def.objectives.map((o) => {
    const count = done ? o.count : active ? objectiveCount(active, o) : 0;
    return { def: o, count, done: count >= o.count };
  });
}

export function acceptQuest(
  p: PlayerProgress,
  questId: string,
  npcId: string,
  nowMs: number,
  defs: Defs = QUESTS,
): StepResult {
  const def = find(defs, questId);
  if (!def) return { progress: p, events: [], ok: false, reason: "unknown-quest" };
  if (def.npc !== npcId) return { progress: p, events: [], ok: false, reason: "wrong-npc" };
  if (questStatus(p, def) !== "available")
    return { progress: p, events: [], ok: false, reason: "not-available" };
  if (Object.keys(p.active).length >= MAX_ACTIVE_QUESTS) {
    return { progress: p, events: [], ok: false, reason: "too-many-active" };
  }
  const next = structuredClone(p);
  next.active[questId] = { startedAt: nowMs, objectives: {}, found: {} };
  return { progress: next, events: [{ type: "accepted", questId }], ok: true };
}

/**
 * Menerapkan satu kejadian dunia pada semua misi aktif. Hanya misi yang sudah diambil yang dihitung, tujuan yang
 * sudah tercapai tidak berubah lagi, dan collectible dengan id yang sama tidak dihitung dua kali. Bila tidak
 * ada yang berubah, objek progres yang sama dikembalikan.
 */
export function applyEvent(p: PlayerProgress, ev: GameEvent, defs: Defs = QUESTS): StepResult {
  const events: QuestEvent[] = [];
  let next: PlayerProgress | null = null;
  for (const [questId, active] of Object.entries(p.active)) {
    const def = find(defs, questId);
    if (!def) continue;
    const wasDone = allDone(def, active);
    let touched = false;
    for (const o of def.objectives) {
      if (o.type !== ev.type || o.target !== ev.target || objectiveDone(active, o)) continue;
      if (ev.type === "collect" && (active.found[o.id] ?? []).includes(ev.id)) continue;
      next ??= structuredClone(p);
      const a = next.active[questId] as ActiveQuest;
      if (ev.type === "collect") {
        const ids = [...(a.found[o.id] ?? []), ev.id];
        a.found[o.id] = ids;
        a.objectives[o.id] = ids.length;
      } else {
        a.objectives[o.id] = (a.objectives[o.id] ?? 0) + 1;
      }
      touched = true;
      const count = Math.min(a.objectives[o.id] ?? 0, o.count);
      events.push({
        type: "objective",
        questId,
        objectiveId: o.id,
        count,
        of: o.count,
        done: count >= o.count,
      });
    }
    if (touched && !wasDone && next && allDone(def, next.active[questId] as ActiveQuest)) {
      events.push({ type: "ready", questId });
    }
  }
  return { progress: next ?? p, events, ok: true };
}

const unique = (xs: string[]) => [...new Set(xs)];

function grant(p: PlayerProgress, r: QuestRewards): void {
  p.rewards.xp.total += r.xp;
  p.rewards.xp.bySource.quest = (p.rewards.xp.bySource.quest ?? 0) + r.xp;
  p.rewards.items = unique([...p.rewards.items, ...r.items]);
  p.rewards.badges = unique([...p.rewards.badges, ...r.badges]);
  p.unlockedAreas = unique([...p.unlockedAreas, ...r.unlockAreas]);
}

/** Menyerahkan misi yang tujuannya lengkap kepada NPC pemberinya: reward dicatat, misi pindah ke `completed`. */
export function turnInQuest(
  p: PlayerProgress,
  questId: string,
  npcId: string,
  nowMs: number,
  defs: Defs = QUESTS,
): StepResult {
  const def = find(defs, questId);
  if (!def) return { progress: p, events: [], ok: false, reason: "unknown-quest" };
  if (def.npc !== npcId) return { progress: p, events: [], ok: false, reason: "wrong-npc" };
  if (questStatus(p, def) !== "ready")
    return { progress: p, events: [], ok: false, reason: "not-ready" };
  const next = structuredClone(p);
  delete next.active[questId];
  next.completed[questId] = nowMs;
  grant(next, def.rewards);
  return {
    progress: next,
    events: [{ type: "completed", questId, rewards: def.rewards }],
    ok: true,
  };
}
