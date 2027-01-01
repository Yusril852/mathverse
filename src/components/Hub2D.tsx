import { gameAudio } from "@/game/audio";
import { NexusMap } from "./NexusMap";
import { AudioMenu } from "@/components/AudioMenu";
import { useCallback, useState } from "react";
import { GuardianDialog } from "@/components/GuardianDialog";
import { PracticePanel } from "@/components/practice/PracticePanel";
import { QuestJournal } from "@/components/QuestJournal";
import { SyncNote } from "@/components/SyncNote";
import { TeacherDialog } from "@/components/TeacherDialog";
import { COLLECTIBLES, CRYSTAL_KIND } from "@/content/quests/collectibles";
import type { TeacherPlaceId } from "@/game/npc/teacherData";
import { PLACES_2D } from "@/game/quests/places2d";
import type { GameEvent, PlayerProgress } from "@/game/quests/types";
import {
  crystalState,
  describeEvents,
  journal,
  questNote,
  spawnGreeting,
  tracker,
} from "@/game/quests/view";
import type { QuestSession, SyncStatus } from "@/services/questSession";
import type { PracticeSaver } from "@/services/submissionStore";

export type Hub2DReason = "unsupported" | "error" | "chosen";

const REASONS: Record<Hub2DReason, string> = {
  unsupported: "Perangkat ini tidak mendukung dunia 3D, jadi kamu memakai mode 2D ringan.",
  error: "Dunia 3D gagal dimuat, jadi kamu memakai mode 2D ringan.",
  chosen: "Mode 2D · Pilih tempat untuk menjelajah.",
};

type Panel = "guardian" | "journal" | "practice" | { place: TeacherPlaceId } | null;

/** Antarmuka 2D: misi pengantar dan latihan soal tanpa WebGL, dengan progres yang sama. */
export function Hub2D({
  cores,
  reason,
  onUse3D,
  session,
  progress,
  sync,
  loaded,
  onSavePractice,
  storyJournal,
  onOpenNexus,
}: {
  cores: readonly boolean[];
  reason: Hub2DReason;
  onUse3D?: () => void;
  session: QuestSession;
  progress: PlayerProgress;
  sync: SyncStatus;
  /** Progres sudah selesai dimuat (atau gagal dimuat). */
  loaded: boolean;
  onSavePractice?: PracticeSaver;
  storyJournal?: React.ReactNode;
  onOpenNexus?: () => void;
}) {
  const [panel, setPanel] = useState<Panel>(null);
  const [message, setMessage] = useState<string | null>(null);
  const close = useCallback(() => setPanel(null), []);
  const emit = (event: GameEvent) => setMessage(describeEvents(session.emit(event).events));
  const current = tracker(progress);
  const crystals = crystalState(progress);

  return (
    <>
      <main className="hub-2d">
        <AudioMenu />
        <div className="page">
          <h1>Central Hub</h1>
          <p>{REASONS[reason]}</p>
          <NexusMap cores={cores} />
          <button type="button" className="btn" onClick={() => setPanel("practice")}>
            Latihan soal
          </button>

          {onOpenNexus && (
            <button type="button" className="btn alt" onClick={onOpenNexus}>
              Monumen Nexus
            </button>
          )}
          <section className="card">
            <h3>Misi pengantar</h3>
            {!loaded ? (
              <p role="status">Memuat progres…</p>
            ) : (
              <>
                <p>
                  {current
                    ? `${current.name}: ${current.line} (${current.done}/${current.total})`
                    : progress.completed["hub-kristal-angka"]
                      ? "Misi pengantar selesai. Buka Monumen Nexus untuk melihat ketiga Core."
                      : "Temui Math Guardian untuk melihat misi."}
                </p>
                <p className="hub-2d-message" role="status">
                  {message}
                </p>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    gameAudio.play("npc");
                    setPanel("guardian");
                  }}
                >
                  Temui Math Guardian
                </button>
                <button type="button" className="btn alt" onClick={() => setPanel("journal")}>
                  Jurnal Misi
                </button>
                <SyncNote status={sync} />
              </>
            )}
          </section>

          {loaded && (
            <section className="card">
              <h3>Tempat di Hub</h3>
              {PLACES_2D.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  className="btn alt"
                  onClick={() => {
                    emit(p.event);
                    if (p.dialog) {
                      gameAudio.play("npc");
                      setPanel({ place: p.dialog });
                    }
                  }}
                >
                  {p.label}
                </button>
              ))}
            </section>
          )}

          {loaded && crystals.mode === "active" && (
            <section className="card">
              <h3>Kristal Angka</h3>
              {COLLECTIBLES.filter((c) => c.kind === CRYSTAL_KIND).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="btn alt"
                  disabled={crystals.found.includes(c.id)}
                  onClick={() => emit({ type: "collect", target: c.kind, id: c.id })}
                >
                  {crystals.found.includes(c.id) ? "Sudah diambil: " : "Ambil "}kristal {c.value}
                </button>
              ))}
            </section>
          )}

          {onUse3D && (
            <button type="button" className="btn alt" onClick={onUse3D}>
              Coba dunia 3D
            </button>
          )}
        </div>
      </main>

      {panel === "practice" && <PracticePanel onClose={close} onSave={onSavePractice} />}
      {panel === "journal" && (
        <QuestJournal
          story={storyJournal}
          journal={journal(progress)}
          progress={progress}
          sync={sync}
          onClose={close}
        />
      )}
      {panel === "guardian" && (
        <GuardianDialog
          progress={progress}
          sync={sync}
          onAccept={(id) => setMessage(describeEvents(session.accept(id).events))}
          onTurnIn={(id) => {
            const result = session.turnIn(id);
            if (result.ok) gameAudio.play("quest");
            setMessage(describeEvents(result.events));
          }}
          onClose={close}
        />
      )}
      {typeof panel === "object" && panel && (
        <TeacherDialog
          place={panel.place}
          note={questNote(progress)}
          greeting={panel.place === "spawn" ? spawnGreeting(progress) : undefined}
          onClose={close}
        />
      )}
    </>
  );
}
