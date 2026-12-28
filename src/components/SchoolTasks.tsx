import { useEffect, useState } from "react";
import { PracticePanel } from "@/components/practice/PracticePanel";
import { questionBank } from "@/learning/questionBank/all";
import { TOPICS, type Difficulty, type SubtopicId } from "@/learning/questionBank/types";
import {
  closeTask,
  listResults,
  listTasks,
  makeTask,
  publishTask,
  resultScore,
  saveTaskAttempt,
  type Kind,
  type Results,
  type SchoolTask,
  type Stage,
  type Task,
} from "@/services/schoolAssignments";
import type { UserProfile } from "@/types";

function Comparison({ results }: { results: Results }) {
  const a = resultScore(results, "awal"),
    b = resultScore(results, "akhir"),
    e = resultScore(results, "pengayaan");
  return (
    <p>
      Awal {a === undefined ? "—" : a + "/5"} · Akhir {b === undefined ? "—" : b + "/5"}
      {a !== undefined && b !== undefined
        ? " · Perubahan " + (b - a) * 20 + " poin persentase"
        : ""}
      {e !== undefined ? " · Pengayaan " + e + "/5" : ""}
    </p>
  );
}
function TaskList({
  uid,
  admin,
  revision = 0,
}: {
  uid: string;
  admin: boolean;
  revision?: number;
}) {
  const [rows, setRows] = useState<{ task: Task; results: Results }[]>([]);
  const [busy, setBusy] = useState(true),
    [error, setError] = useState(""),
    [reload, refresh] = useState(0);
  const [exam, open] = useState<{ task: Task; stage: Stage }>();
  useEffect(() => {
    let live = true;
    setBusy(true);
    setError("");
    setRows([]);
    listTasks(uid)
      .then((tasks) =>
        Promise.all(
          tasks.map(async (task) => ({ task, results: await listResults(uid, task.id) })),
        ),
      )
      .then((value) => {
        if (live) setRows(value);
      })
      .catch(() => {
        if (live) setError("Tugas gagal dimuat.");
      })
      .finally(() => {
        if (live) setBusy(false);
      });
    return () => {
      live = false;
    };
  }, [uid, revision, reload]);
  return (
    <section className="card">
      <h3>{admin ? "Tugas siswa" : "Tugas belajar saya"}</h3>
      <p role="status">
        {error ||
          (busy
            ? "Memuat tugas…"
            : rows.length
              ? "Skor latihan dihitung di perangkat siswa."
              : "Belum ada tugas.")}
      </p>
      <button className="btn alt slim" disabled={busy} onClick={() => refresh((n) => n + 1)}>
        Muat ulang tugas
      </button>
      {rows.map(({ task, results }) => {
        const stage: Stage =
          task.kind === "pengayaan" ? "pengayaan" : results.awal ? "akhir" : "awal";
        const enabled = task.status === "open" && task.due.toMillis() > Date.now();
        const done = Boolean(task.kind === "pengayaan" ? results.pengayaan : results.akhir);
        return (
          <article className="card" key={task.id}>
            <strong>
              {TOPICS[task.subtopic]} · {task.kind} · Tingkat {task.difficulty}
            </strong>
            <p>
              {done
                ? "Selesai"
                : enabled
                  ? "Belum selesai"
                  : task.status === "closed"
                    ? "Ditutup"
                    : "Lewat tenggat"}{" "}
              · {task.due.toDate().toLocaleString("id-ID")}
            </p>
            <Comparison results={results} />
            {admin && task.status === "open" && (
              <button
                className="btn alt slim"
                onClick={() =>
                  void closeTask(uid, task.id)
                    .then(() => refresh((n) => n + 1))
                    .catch(() => setError("Gagal menutup tugas."))
                }
              >
                Tutup tugas
              </button>
            )}
            {!admin && enabled && !done && (
              <button className="btn" onClick={() => open({ task, stage })}>
                {stage === "awal"
                  ? "Kerjakan tes awal"
                  : stage === "akhir"
                    ? "Kerjakan tes akhir"
                    : "Kerjakan pengayaan"}
              </button>
            )}
            {!admin && results.awal && !done && (
              <p>Tinjau pembahasan tes awal dan berlatih di subbab ini sebelum tes akhir.</p>
            )}
          </article>
        );
      })}
      {exam && (
        <div className="school-task-exam">
          <PracticePanel
            initialTopic={exam.task.subtopic}
            initialDifficulty={exam.task.difficulty}
            mission={(exam.stage === "awal" ? exam.task.before : exam.task.after).flatMap((id) =>
              questionBank.filter((q) => q.id === id),
            )}
            onClose={() => {
              open(undefined);
              refresh((n) => n + 1);
            }}
            onSave={async (attempt) => {
              try {
                await saveTaskAttempt(uid, exam.task.id, exam.stage, attempt);
                refresh((n) => n + 1);
                return "saved";
              } catch {
                return "failed";
              }
            }}
          />
        </div>
      )}
    </section>
  );
}
export function StudentTasks({ uid }: { uid: string }) {
  return <TaskList uid={uid} admin={false} />;
}

export function AssignmentsAdmin({ students }: { students: readonly UserProfile[] }) {
  const [selection, select] = useState(""),
    [student, inspect] = useState(""),
    [kind, setKind] = useState<Kind>("remedial");
  const [topic, setTopic] = useState<SubtopicId>("unsur-aljabar"),
    [difficulty, setDifficulty] = useState<Difficulty>(1),
    [due, setDue] = useState("");
  const [pending, setPending] = useState<{ id: string; uids: string[]; draft: SchoolTask }>();
  const [busy, lock] = useState(false),
    [message, tell] = useState(""),
    [revision, refresh] = useState(0);
  const active = students.filter((s) => s.isActive);
  const key = (s: UserProfile) => JSON.stringify([s.school, s.classId]);
  const classes = new Map(active.map((s) => [key(s), s.school + " · " + s.classId]));
  const recipients = active.filter(
    (s) => selection === "u:" + s.uid || selection === "c:" + key(s),
  );
  async function issue() {
    lock(true);
    try {
      const job = pending ?? {
        id: crypto.randomUUID(),
        uids: recipients.map((s) => s.uid),
        draft: makeTask(kind, topic, difficulty, new Date(due)),
      };
      let count = 0;
      const failed: string[] = [];
      for (const uid of job.uids) {
        try {
          await publishTask(uid, job.id, job.draft);
          count++;
        } catch {
          failed.push(uid);
        }
      }
      setPending(failed.length ? { ...job, uids: failed } : undefined);
      tell(
        count +
          " tugas diterbitkan atau sudah ada. " +
          (failed.length
            ? failed.length + " gagal, dapat dicoba lagi selama halaman terbuka."
            : ""),
      );
      if (job.uids.length === 1) inspect(job.uids[0]!);
      refresh((n) => n + 1);
    } catch {
      tell("Tenggat tidak valid.");
    } finally {
      lock(false);
    }
  }
  return (
    <section className="card">
      <h3>Remedial dan pengayaan</h3>
      <fieldset disabled={busy || Boolean(pending)}>
        <legend>Tugas baru</legend>
        <label>
          Penerima
          <select className="field" value={selection} onChange={(e) => select(e.target.value)}>
            <option value="">Pilih siswa atau kelas</option>
            {[...classes].map(([id, label]) => (
              <option key={id} value={"c:" + id}>
                Kelas · {label}
              </option>
            ))}
            {active.map((s) => (
              <option key={s.uid} value={"u:" + s.uid}>
                {s.fullName} ({s.school} · {s.classId})
              </option>
            ))}
          </select>
        </label>
        <label>
          Jenis
          <select className="field" value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
            <option value="remedial">Remedial</option>
            <option value="pengayaan">Pengayaan</option>
          </select>
        </label>
        <label>
          Subbab
          <select
            className="field"
            value={topic}
            onChange={(e) => setTopic(e.target.value as SubtopicId)}
          >
            {Object.entries(TOPICS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Tingkat
          <select
            className="field"
            value={difficulty}
            onChange={(e) => setDifficulty(Number(e.target.value) as Difficulty)}
          >
            {[1, 2, 3].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          Tenggat
          <input
            className="field"
            type="datetime-local"
            value={due}
            onChange={(e) => setDue(e.target.value)}
          />
        </label>
        {recipients.length > 0 && (
          <details>
            <summary>{recipients.length} siswa aktif akan menerima tugas</summary>
            <ul>
              {recipients.map((s) => (
                <li key={s.uid}>{s.fullName}</li>
              ))}
            </ul>
          </details>
        )}
      </fieldset>
      <button
        className="btn"
        disabled={busy || (!pending && (!recipients.length || !due))}
        onClick={() => void issue()}
      >
        {pending ? "Ulangi penerbitan yang gagal" : "Terbitkan tugas"}
      </button>
      {pending && (
        <button className="btn alt" disabled={busy} onClick={() => setPending(undefined)}>
          Berhenti mencoba ulang
        </button>
      )}
      <p role="status">{busy ? "Menerbitkan…" : message}</p>
      <label>
        Pantau siswa
        <select className="field" value={student} onChange={(e) => inspect(e.target.value)}>
          <option value="">Pilih siswa</option>
          {students.map((s) => (
            <option value={s.uid} key={s.uid}>
              {s.fullName} ({s.school} · {s.classId})
            </option>
          ))}
        </select>
      </label>
      {student && <TaskList key={student} uid={student} admin revision={revision} />}
    </section>
  );
}
