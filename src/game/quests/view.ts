import { CRYSTAL_KIND, NPC, QUESTS } from "@/content/quests";
import { availableQuests, describeObjectives, questStatus, type ObjectiveRow } from "./engine";
import type { PlayerProgress, QuestDef, QuestEvent } from "./types";

/** Turunan progres untuk tampilan. Murni. */

export type GuardianState =
  { kind: "offer" | "progress" | "ready"; quest: QuestDef } | { kind: "done" };

/** Yang dibicarakan pemberi misi sekarang: serahkan, lalu progres, lalu tawaran. */
export function guardianState(p: PlayerProgress): GuardianState {
  const ready = QUESTS.find((q) => questStatus(p, q) === "ready");
  if (ready) return { kind: "ready", quest: ready };
  const active = QUESTS.find((q) => questStatus(p, q) === "active");
  if (active) return { kind: "progress", quest: active };
  const next = availableQuests(p, NPC.guardian)[0];
  return next ? { kind: "offer", quest: next } : { kind: "done" };
}

export interface QuestNote {
  title: string;
  rows: ObjectiveRow[];
  hint: string | null;
}

/** Catatan misi yang disisipkan ke dialog statis (Pak Yusril dan benda info). */
export function questNote(p: PlayerProgress): QuestNote | null {
  const s = guardianState(p);
  if (s.kind === "done") return null;
  if (s.kind === "offer") {
    return {
      title: `Misi baru: ${s.quest.name}`,
      rows: [],
      hint: "Temui Math Guardian untuk mengambilnya.",
    };
  }
  return {
    title: `Misi: ${s.quest.name}`,
    rows: describeObjectives(p, s.quest),
    hint: s.kind === "ready" ? "Serahkan kepada Math Guardian." : null,
  };
}

/** Pesan singkat HUD untuk hasil satu langkah mesin misi. */
export function describeEvents(events: readonly QuestEvent[]): string | null {
  const lines: string[] = [];
  for (const e of events) {
    const quest = QUESTS.find((q) => q.questId === e.questId);
    if (!quest) continue;
    if (e.type === "accepted") lines.push(`Misi diambil: ${quest.name}`);
    else if (e.type === "ready") lines.push("Serahkan misi ke Math Guardian.");
    else if (e.type === "completed")
      lines.push(`Misi selesai: ${quest.name} (+${e.rewards.xp} XP)`);
    else {
      const o = quest.objectives.find((x) => x.id === e.objectiveId);
      if (o) lines.push(e.of > 1 ? `${o.text}: ${e.count}/${e.of}` : `Tercapai: ${o.text}`);
    }
  }
  return lines.length ? lines.join(" · ") : null;
}

export interface CrystalState {
  /** idle: misi belum diambil (redup); active: bisa dipungut; done: sudah terkumpul semua. */
  mode: "idle" | "active" | "done";
  found: string[];
}

export function crystalState(p: PlayerProgress): CrystalState {
  const quest = QUESTS.find((q) => q.objectives.some((o) => o.target === CRYSTAL_KIND));
  if (!quest) return { mode: "idle", found: [] };
  const status = questStatus(p, quest);
  if (status === "ready" || status === "completed") return { mode: "done", found: [] };
  if (status !== "active") return { mode: "idle", found: [] };
  const found = Object.values(p.active[quest.questId]?.found ?? {}).flat();
  return { mode: "active", found };
}
