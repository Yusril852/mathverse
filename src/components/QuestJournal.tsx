import { useEffect, useState } from "react";
import { QuestObjectives } from "@/components/QuestObjectives";
import { describeObjectives } from "@/game/quests/engine";
import type { PlayerProgress } from "@/game/quests/types";
import type { Journal } from "@/game/quests/view";

const TABS = [
  { id: "active", label: "Aktif", empty: "Belum ada misi aktif. Temui Math Guardian." },
  { id: "available", label: "Tersedia", empty: "Belum ada misi yang bisa diambil sekarang." },
  { id: "completed", label: "Selesai", empty: "Belum ada misi yang selesai." },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function QuestJournal({
  journal,
  progress,
  onClose,
}: {
  journal: Journal;
  progress: PlayerProgress;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<TabId>(
    journal.active.length ? "active" : journal.available.length ? "available" : "completed",
  );
  const current = TABS.find((t) => t.id === tab) ?? TABS[0];
  const quests = journal[tab];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="journal-backdrop" onClick={onClose}>
      <div
        className="journal"
        role="dialog"
        aria-label="Jurnal Misi"
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <div className="journal-title">
            <h2>Jurnal Misi</h2>
            <button type="button" className="btn alt slim" onClick={onClose}>
              Tutup
            </button>
          </div>
          <p>
            <strong>{journal.xp} XP</strong> tercatat.{" "}
            <span className="muted">Level dan leaderboard aktif di Fase 9.</span>
          </p>
          <div className="journal-tabs">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={t.id === tab}
                onClick={() => setTab(t.id)}
              >
                {t.label} ({journal[t.id].length})
              </button>
            ))}
          </div>
        </header>
        <div className="dialog-body">
          {quests.length === 0 && <p>{current.empty}</p>}
          {quests.map((q) => (
            <article key={q.questId} className="quest-note">
              <strong>{q.name}</strong>
              <p>{q.description}</p>
              <QuestObjectives rows={describeObjectives(progress, q)} />
              <p className="muted">
                {tab === "completed" ? "Diperoleh" : "Hadiah"}: {q.rewards.xp} XP
                {tab === "available" && ". Ambil dari Math Guardian."}
              </p>
            </article>
          ))}
          {tab === "available" && journal.locked > 0 && (
            <p className="muted">
              {journal.locked} misi lagi terbuka setelah misi sebelumnya selesai.
            </p>
          )}
          <p className="muted">
            Progres masih sementara di memori: hilang bila halaman dimuat ulang (penyimpanan
            menyusul).
          </p>
        </div>
      </div>
    </div>
  );
}
