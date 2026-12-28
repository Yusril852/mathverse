import { ClassProgress } from "./ClassProgress";
import { LearningReport } from "./LearningReport";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { QueryDocumentSnapshot } from "firebase/firestore";
import { RichText } from "@/components/practice/RichText";
import { PRACTICE_LABEL } from "@/learning/assessment/grade";
import {
  filterSubmissions,
  type SubmissionFilter,
  type SubmissionRow,
} from "@/learning/assessment/submissionView";
import { questionBank } from "@/learning/questionBank/all";
import { TOPICS, type Difficulty, type SubtopicId } from "@/learning/questionBank/types";
import { errorMessage } from "@/services/errors";
import { listSubmissions } from "@/services/submissionAdmin";
import type { UserProfile } from "@/types";

const OUTCOME = { correct: "Benar", incorrect: "Belum tepat", skipped: "Dilewati" } as const;
const PROMPTS = new Map(questionBank.map((q) => [q.id, q.prompt]));

export function PracticeResults({ students }: { students: readonly UserProfile[] }) {
  const [rows, setRows] = useState<SubmissionRow[]>([]);
  const [cursor, setCursor] = useState<QueryDocumentSnapshot | null>(null);
  const [filter, setFilter] = useState<SubmissionFilter>({});
  const [busy, setBusy] = useState(true);
  const [err, setErr] = useState("");

  const load = useCallback(async (after: QueryDocumentSnapshot | null) => {
    setBusy(true);
    setErr("");
    try {
      const page = await listSubmissions(after);
      setRows((old) => (after ? [...old, ...page.rows] : page.rows));
      setCursor(page.cursor);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }, []);
  useEffect(() => {
    void load(null);
  }, [load]);

  const [school, setSchool] = useState("");
  const schools = [...new Set(students.map((s) => s.school))].sort();
  const scoped = students.filter(
    (s) => (!school || s.school === school) && (!filter.classId || s.classId === filter.classId),
  );
  const classes = [
    ...new Set(students.filter((s) => !school || s.school === school).map((s) => s.classId)),
  ].sort();
  const byUid = useMemo(() => new Map(students.map((s) => [s.uid, s])), [students]);
  const shown = filterSubmissions(
    school ? rows.filter((r) => byUid.get(r.uid)?.school === school) : rows,
    filter,
    (uid) => {
      const s = byUid.get(uid);
      return s?.classId;
    },
  );

  return (
    <section className="card">
      <h3>Hasil latihan</h3>
      <ClassProgress key={school + JSON.stringify(filter.classId)} students={scoped} />
      <LearningReport rows={shown} students={scoped} />
      <p>
        <b>{PRACTICE_LABEL}.</b>
      </p>
      <p className="muted small">
        Dimuat {rows.length} sesi terbaru, tampil {shown.length}. Saringan hanya berlaku pada sesi
        yang sudah dimuat. Sesi yang tidak selesai atau semua dilewati tidak tercatat.
      </p>

      <select
        className="field"
        aria-label="Saring sekolah"
        value={school}
        onChange={(e) => {
          setSchool(e.target.value);
          setFilter({ ...filter, classId: undefined });
        }}
      >
        <option value="">Semua sekolah</option>
        {schools.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      <select
        className="field"
        aria-label="Saring kelas"
        value={filter.classId ?? ""}
        onChange={(e) => setFilter({ ...filter, classId: e.target.value || undefined })}
      >
        <option value="">Semua kelas dan akun</option>
        {classes.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <select
        className="field"
        aria-label="Saring subbab"
        value={filter.subtopic ?? ""}
        onChange={(e) =>
          setFilter({ ...filter, subtopic: (e.target.value || undefined) as SubtopicId })
        }
      >
        <option value="">Semua subbab</option>
        {Object.entries(TOPICS).map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
      <select
        className="field"
        aria-label="Saring tingkat"
        value={filter.difficulty ?? ""}
        onChange={(e) =>
          setFilter({
            ...filter,
            difficulty: (Number(e.target.value) || undefined) as Difficulty | undefined,
          })
        }
      >
        <option value="">Semua tingkat</option>
        <option value="1">Mudah</option>
        <option value="2">Sedang</option>
        <option value="3">Menantang</option>
      </select>

      {err && (
        <p className="err" role="alert">
          {err}
        </p>
      )}
      {!busy && !err && shown.length === 0 && <p className="muted">Belum ada sesi yang cocok.</p>}

      {shown.map((r) => {
        const s = byUid.get(r.uid);
        return (
          <article className="item" key={r.id}>
            <div>
              <b>{s?.fullName ?? `Akun lain (${r.uid.slice(0, 6)}…)`}</b>
              <div className="muted small">
                {s ? `${s.classId} · ` : ""}
                {r.createdAt?.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
              </div>
              <div>
                {TOPICS[r.subtopic]}, tingkat {r.difficulty}
              </div>
              <div>
                Benar {r.score} dari {r.questions.length}, dilewati {r.skipped}
              </div>
              <details>
                <summary>Rincian soal</summary>
                <ol>
                  {r.questions.map((q) => (
                    <li key={q.id}>
                      <b>{OUTCOME[q.outcome]}:</b> <RichText text={PROMPTS.get(q.id) ?? q.id} />
                    </li>
                  ))}
                </ol>
              </details>
            </div>
          </article>
        );
      })}

      <button className="btn alt slim" disabled={busy} onClick={() => void load(null)}>
        {busy ? "Memuat..." : "Muat ulang hasil"}
      </button>
      {cursor && (
        <button className="btn alt slim" disabled={busy} onClick={() => void load(cursor)}>
          Muat 20 lagi
        </button>
      )}
    </section>
  );
}
