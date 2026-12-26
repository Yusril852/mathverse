import { useAuth } from "@/app/authContext";
import { Link } from "react-router-dom";
import { ROUTES } from "@/app/routes";
import { ProgressPanel } from "./ProgressPanel";
import { useEffect, useState } from "react";
import { QuestObjectives } from "@/components/QuestObjectives";
import type { QuestNote } from "@/game/quests/view";
import { TEACHER_NAME, TEACHER_TOPICS, type TeacherPlaceId } from "@/game/npc/teacherData";

/** Dialog tanya-jawab (Pak Yusril atau catatan di benda pajangan). Teks tetap per tempat. */
export function TeacherDialog({
  place,
  note,
  greeting,
  onClose,
}: {
  place: TeacherPlaceId;
  note: QuestNote | null;
  /** Pengganti sapaan bawaan (Pak Yusril mengikuti status misi). */
  greeting?: string;
  onClose: () => void;
}) {
  const { isAdmin } = useAuth();
  const topic = TEACHER_TOPICS[place];
  const [answerId, setAnswerId] = useState<string | null>(null);
  const answer = topic.questions.find((q) => q.id === answerId);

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
        aria-label={place === "achievement-hall" ? topic.place : `Dialog dengan ${TEACHER_NAME}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dialog-body">
          <p className="teacher-name">
            {place === "spawn" ? (
              <>
                {TEACHER_NAME} <span className="muted">· {topic.place}</span>
              </>
            ) : (
              <>
                {topic.place} <span className="muted">· catatan dari {TEACHER_NAME}</span>
              </>
            )}
          </p>
          <p>{answer ? answer.a : (greeting ?? topic.greeting)}</p>
          {(place === "gate-aljabar" || place === "main-portal") && (
            <Link className="btn" to={ROUTES.algebra}>
              Masuk Kerajaan Aljabar
            </Link>
          )}
          {place === "item-shop" && !isAdmin && (
            <Link className="btn" to={ROUTES.shop}>
              Buka Creator Shop
            </Link>
          )}
          {place === "achievement-hall" && (
            <>
              <Link className="btn alt" to={ROUTES.leaderboard}>
                Papan Peringkat
              </Link>
              <ProgressPanel detailed />
            </>
          )}
          {(place === "gate-geometri" || place === "main-portal") && (
            <Link className="btn" to={ROUTES.geometry}>
              Masuk Kerajaan Geometri
            </Link>
          )}
          {(place === "gate-statistika" || place === "main-portal") && (
            <Link className="btn" to={ROUTES.statistics}>
              Masuk Kerajaan Statistika
            </Link>
          )}
          {note && (
            <div className="quest-note">
              <strong>{note.title}</strong>
              <QuestObjectives rows={note.rows} />
              {note.hint && <p className="muted">{note.hint}</p>}
            </div>
          )}
          <div className="teacher-options">
            {topic.questions
              .filter((q) => q.id !== answerId)
              .map((q) => (
                <button
                  key={q.id}
                  type="button"
                  className="btn alt"
                  onClick={() => setAnswerId(q.id)}
                >
                  {q.q}
                </button>
              ))}
          </div>
        </div>
        <div className="dialog-actions">
          <button type="button" className="btn" onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
