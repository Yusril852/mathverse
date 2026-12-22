import { useEffect, useState } from "react";
import { TEACHER_NAME, TEACHER_TOPICS, type TeacherPlaceId } from "@/game/npc/teacherData";

/** Dialog tanya-jawab (Pak Yusril atau catatan di benda pajangan). Teks tetap per tempat. */
export function TeacherDialog({ place, onClose }: { place: TeacherPlaceId; onClose: () => void }) {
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
        aria-label={`Dialog dengan ${TEACHER_NAME}`}
        onClick={(e) => e.stopPropagation()}
      >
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
        <p>{answer ? answer.a : topic.greeting}</p>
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
        <button type="button" className="btn" onClick={onClose}>
          Tutup
        </button>
      </div>
    </div>
  );
}
