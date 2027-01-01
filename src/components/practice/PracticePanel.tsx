import { useEffect, useRef, useState } from "react";
import { gameAudio } from "@/game/audio";
import { FEEDBACK, PRACTICE_LABEL, type InvalidReason } from "@/learning/assessment/grade";
import {
  isFinished,
  next,
  skip,
  startPractice,
  submit,
  type PracticeState,
} from "@/learning/assessment/practice";
import { summarizeSession } from "@/learning/assessment/submission";
import type { PracticeSaver, SaveResult } from "@/services/submissionStore";
import { questionBank } from "@/learning/questionBank/all";
import { displayKey, previewFraction } from "@/learning/questionBank/fraction";
import {
  TOPICS,
  type Difficulty,
  type Question,
  type SubtopicId,
} from "@/learning/questionBank/types";
import { Fraction, RichText } from "./RichText";

const LEVELS: Record<Difficulty, string> = { 1: "Mudah", 2: "Sedang", 3: "Menantang" };

const RETRY: Record<InvalidReason, string> = {
  empty: "Jawaban masih kosong. Isi dulu, atau tekan Lewati.",
  "too-long": "Jawaban terlalu panjang. Persingkat lalu periksa lagi.",
  unreadable: "Jawaban belum terbaca. Periksa penulisannya lalu isi lagi.",
  "wrong-type": "Pilih atau isi jawaban dulu.",
  "unknown-option": "Pilih salah satu jawaban.",
};

const SAVE_NOTE: Record<SaveResult | "saving" | "none", string> = {
  saving: "Menyimpan riwayat latihan…",
  saved: "Riwayat latihan tersimpan.",
  cooldown:
    "Dua latihan dikirim berdekatan, jadi sesi ini tidak masuk riwayat. XP untuk soal yang baru pertama kali kamu jawab benar tetap dihitung. Beri jeda 3 detik sebelum mengirim lagi, ya.",
  limit:
    "Dua latihan untuk subbab dan tingkat ini sudah tersimpan. Kamu tetap bisa berlatih dan mendapat XP untuk setiap soal yang baru pertama kali kamu jawab benar.",
  pending: "Koneksi lambat. Penyimpanan riwayat belum terkonfirmasi.",
  failed: "Belum tersimpan. Periksa koneksi lalu coba lagi sebelum menutup hasil.",
  none: "Sesi ini tidak disimpan.",
};

const TITLE = { correct: "Benar", incorrect: "Belum tepat", skipped: "Dilewati" } as const;

/** Riwayat soal selama tab terbuka, agar soal baru didahulukan. Tidak disimpan ke server. */
const seen: string[] = [];

function correctAnswer(q: Question): string {
  if (q.type === "true-false") return q.correct ? "Benar" : "Salah";
  if (q.type === "multiple-choice") {
    return q.options.find((o) => o.id === q.correctOptionId)?.text ?? "";
  }
  if (q.answer.kind === "text") return q.answer.accepted[0] ?? "";
  return displayKey(q.answer.kind === "number" ? q.answer.value : (q.answer.accepted[0] ?? ""));
}

export function PracticePanel({
  initialTopic = "unsur-aljabar",
  initialDifficulty = 1,
  mission,
  onClose,
  onSave,
}: {
  initialTopic?: SubtopicId;
  initialDifficulty?: Difficulty;
  mission?: Question[];
  onClose: () => void;
  onSave?: PracticeSaver;
}) {
  const [subtopic, setSubtopic] = useState<SubtopicId>(initialTopic);
  const [difficulty, setDifficulty] = useState<Difficulty>(initialDifficulty);
  const [state, setState] = useState<PracticeState | null>(null);
  const [choice, setChoice] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [save, setSave] = useState<keyof typeof SAVE_NOTE>("none");
  // Balasan simpan dari sesi lama tidak boleh menimpa status sesi baru.
  const session = useRef(0);
  const body = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const item = state && !isFinished(state) ? state.items[state.index] : undefined;
  const question = item?.question;
  const feedback = state?.feedback;
  const preview = previewFraction(text);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Soal baru mulai dari atas.
  useEffect(() => {
    body.current?.scrollTo(0, 0);
  }, [state?.index]);

  // Di lanskap hasil bisa berada di bawah lipatan; geser agar terlihat.
  useEffect(() => {
    if (feedback && feedback.outcome !== "skipped") gameAudio.play(feedback.outcome);
    if (feedback || state?.retry) result.current?.scrollIntoView({ block: "nearest" });
  }, [feedback, state?.retry]);

  const reset = () => {
    setChoice(null);
    setText("");
  };
  const start = () => {
    reset();
    session.current += 1;
    setSave("none");
    const fresh = startPractice(mission ?? questionBank, { subtopic, difficulty, history: seen });
    seen.push(...fresh.items.map((i) => i.question.id));
    setState(fresh);
  };
  const check = () => {
    if (!state || !question) return;
    if (question.type === "short-answer") {
      setState(submit(state, { type: question.type, text }));
    } else if (question.type === "true-false") {
      const value = choice === null ? undefined : choice === "true";
      setState(submit(state, { type: question.type, value: value as boolean }));
    } else {
      setState(submit(state, { type: question.type, optionId: choice ?? "" }));
    }
  };

  const advance = () => {
    reset();
    const after = next(state!);
    setState(after);
    persist(after);
  };
  const persist = (after: PracticeState) => {
    const summary = summarizeSession(after);
    if (!summary || !onSave) return;
    const current = session.current;
    setSave("saving");
    const report = (result: SaveResult) => {
      if (session.current === current) setSave(result);
    };
    void onSave(
      {
        questionIds: summary.questionIds,
        bankVersion: summary.bankVersion,
        answers: after.answers,
      },
      report,
    ).then(report);
  };

  const options =
    question?.type === "true-false"
      ? [
          { id: "true", text: "Benar" },
          { id: "false", text: "Salah" },
        ]
      : (item?.options ?? []);
  const rightId =
    question?.type === "multiple-choice"
      ? question.correctOptionId
      : question?.type === "true-false"
        ? String(question.correct)
        : null;
  const count = (o: string) => state?.outcomes.filter((x) => x === o).length ?? 0;

  return (
    <div className="journal-backdrop">
      <div className="journal practice" role="dialog" aria-label="Latihan soal">
        <header>
          <div className="journal-title">
            <h2>Latihan matematika</h2>
            <button type="button" className="btn alt slim" onClick={onClose}>
              Tutup
            </button>
          </div>
          <p className="practice-label">{PRACTICE_LABEL}</p>
        </header>

        <div className="dialog-body" ref={body}>
          {!state && mission && <p>Misi · {TOPICS[subtopic]} · 5 soal</p>}
          {!state && !mission && (
            <>
              <fieldset>
                <legend>Pilih subbab</legend>
                {(Object.keys(TOPICS) as SubtopicId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    className="choice"
                    aria-pressed={id === subtopic}
                    onClick={() => setSubtopic(id)}
                  >
                    {TOPICS[id]}
                  </button>
                ))}
              </fieldset>
              <fieldset>
                <legend>Pilih tingkat</legend>
                <div className="choice-row">
                  {([1, 2, 3] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      className="choice"
                      aria-pressed={d === difficulty}
                      onClick={() => setDifficulty(d)}
                    >
                      {LEVELS[d]}
                    </button>
                  ))}
                </div>
              </fieldset>
            </>
          )}

          {question && (
            <>
              <p className="muted">
                Soal {state!.index + 1} dari {state!.items.length}
              </p>
              <p className="practice-prompt">
                <RichText text={question.prompt} />
              </p>

              {question.type === "short-answer" ? (
                <>
                  <label htmlFor="practice-answer">
                    {question.id.startsWith("geo-")
                      ? "Jawabanmu (angka tanpa satuan)"
                      : "Jawabanmu"}
                  </label>
                  <input
                    id="practice-answer"
                    type="text"
                    value={text}
                    readOnly={!!feedback}
                    autoComplete="off"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="done"
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") check();
                    }}
                  />
                  {preview?.type === "fraction" && (
                    <p>
                      Terbaca: <Fraction part={preview} />
                    </p>
                  )}
                  {question.answer.kind !== "text" && (
                    <p className="muted">
                      Desimal pakai koma, contoh 1,5 (1.500 dibaca seribu lima ratus). Pecahan
                      diketik a/b.
                    </p>
                  )}
                </>
              ) : (
                <div role="group" aria-label="Pilihan jawaban">
                  {options.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      className={`choice${feedback && o.id === rightId ? " right" : ""}`}
                      aria-pressed={o.id === choice}
                      disabled={!!feedback}
                      onClick={() => setChoice(o.id)}
                    >
                      <RichText text={o.text} />
                      {feedback && o.id === rightId && " ✓"}
                    </button>
                  ))}
                </div>
              )}

              <div role="status" ref={result}>
                {state!.retry && <p className="practice-retry">{RETRY[state!.retry]}</p>}
                {feedback && (
                  <div className={`practice-result ${feedback.outcome}`}>
                    <strong>{TITLE[feedback.outcome]}</strong>
                    {feedback.note && <p>{FEEDBACK[feedback.note]}</p>}
                    {feedback.outcome !== "correct" && (
                      <p>
                        Jawaban yang benar: <RichText text={correctAnswer(question)} />
                      </p>
                    )}
                  </div>
                )}
              </div>
              {feedback && (
                <>
                  <h3>Pembahasan</h3>
                  <ol>
                    {question.explanation.map((step) => (
                      <li key={step}>
                        <RichText text={step} />
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </>
          )}

          {state && isFinished(state) && (
            <>
              <h3>Latihan selesai</h3>
              <p>
                Benar {count("correct")} dari {state.items.length} soal. Belum tepat{" "}
                {count("incorrect")}, dilewati {count("skipped")}.
              </p>
              <p className="muted" role="status">
                {SAVE_NOTE[save]}
              </p>
              {save === "failed" && (
                <button className="btn" onClick={() => persist(state)}>
                  Coba simpan lagi
                </button>
              )}
            </>
          )}
        </div>

        <div className="dialog-actions">
          {!state && (
            <button type="button" className="btn" onClick={start}>
              Mulai latihan
            </button>
          )}
          {question && !feedback && (
            <>
              <button type="button" className="btn alt" onClick={() => setState(skip(state!))}>
                Lewati
              </button>
              <button type="button" className="btn" onClick={check}>
                Periksa
              </button>
            </>
          )}
          {feedback && (
            <button type="button" className="btn" onClick={advance}>
              {state!.index + 1 < state!.items.length ? "Soal berikutnya" : "Lihat hasil"}
            </button>
          )}
          {state && isFinished(state) && (
            <button type="button" className="btn" onClick={() => setState(null)}>
              Latihan lagi
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
