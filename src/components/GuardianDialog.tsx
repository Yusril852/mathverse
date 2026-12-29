import { useEffect, useState } from "react";
import { QuestObjectives } from "@/components/QuestObjectives";
import { describeObjectives } from "@/game/quests/engine";
import type { PlayerProgress } from "@/game/quests/types";
import { guardianState } from "@/game/quests/view";
import type { SyncStatus } from "@/services/questSession";
import { SyncNote } from "./SyncNote";

/** Dialog Math Guardian: tawarkan, progres, serahkan. Teks tetap, tanpa kotak pertanyaan bebas. */
export function GuardianDialog({
  progress,
  sync,
  onAccept,
  onTurnIn,
  onClose,
}: {
  sync: SyncStatus;
  progress: PlayerProgress;
  onAccept: (questId: string) => void;
  onTurnIn: (questId: string) => void;
  onClose: () => void;
}) {
  const state = guardianState(progress);
  /** Ucapan penutup misi yang baru saja diserahkan. */
  const [thanks, setThanks] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="teacher-backdrop" onClick={onClose}>
      <div
        className="teacher-dialog"
        role="dialog"
        aria-label="Dialog dengan Math Guardian"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dialog-body">
          <p className="teacher-name">
            Math Guardian <span className="muted">· pemberi misi</span>
          </p>
          {thanks && <p>{thanks}</p>}
          {state.kind === "done" ? (
            !thanks && (
              <p>
                Kristal Angka sudah terkumpul. Mulailah di The Equation Forge atau pilih kerajaan
                lain. Bawa ketiga Core kembali ke Monumen Nexus.
              </p>
            )
          ) : (
            <div className="quest-note">
              <strong>{state.quest.name}</strong>
              <p>
                {state.kind === "offer" ? state.quest.dialog.offer : state.quest.dialog[state.kind]}
              </p>
              <QuestObjectives rows={describeObjectives(progress, state.quest)} />
              <p className="muted">Hadiah: {state.quest.rewards.xp} XP</p>
            </div>
          )}
          <p className="muted">
            Tiga Core padam saat Nexus terganggu. Periksa monumen dan ikuti petunjuk di Jurnal Misi.
          </p>
          <SyncNote status={sync} />
        </div>
        <div className="dialog-actions">
          {state.kind === "offer" && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setThanks(null);
                onAccept(state.quest.questId);
              }}
            >
              Terima misi
            </button>
          )}
          {state.kind === "ready" && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                setThanks(state.quest.dialog.complete);
                onTurnIn(state.quest.questId);
              }}
            >
              Serahkan misi
            </button>
          )}
          <button type="button" className="btn alt" onClick={onClose}>
            {state.kind === "offer" ? "Nanti saja" : "Tutup"}
          </button>
        </div>
      </div>
    </div>
  );
}
