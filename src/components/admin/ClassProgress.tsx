import { useState } from "react";
import { doc, getDocFromServer } from "firebase/firestore";
import { requireFirebase } from "@/firebase/app";
import { questionBank } from "@/learning/questionBank/all";
import { TOPICS } from "@/learning/questionBank/types";
import type { UserProfile } from "@/types";

const subjects = Object.entries(TOPICS);
function mastery(ids: string[], topic: string) {
  const pool = questionBank.filter((q) => q.subtopic === topic);
  const known = new Set(ids);
  return [pool.filter((q) => known.has(q.id)).length, pool.length] as const;
}
export function ClassProgress({ students }: { students: readonly UserProfile[] }) {
  const [offset, setOffset] = useState(0),
    [report, setReport] = useState<{ uid: string; ids: string[]; xp: number | null }[]>([]);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const page = students.slice(offset, offset + 20);
  async function load() {
    setBusy(true);
    setError("");
    setReport([]);
    try {
      setReport(
        await Promise.all(
          page.map(async ({ uid }) => {
            const data = (
              await getDocFromServer(doc(requireFirebase().db, "progressSummaries", uid))
            ).data();
            return {
              uid,
              ids: Array.isArray(data?.mastered) ? data.mastered : [],
              xp: typeof data?.xp?.total === "number" ? data.xp.total : null,
            };
          }),
        ),
      );
    } catch {
      setError("Progres gagal dimuat. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }
  const present = report.filter((r) => page.some((s) => s.uid === r.uid));
  const measured = present.filter((r) => r.xp !== null);
  return (
    <details className="card">
      <summary>Penguasaan subbab dan progres kelas</summary>
      <p>
        Cakupan {Math.min(offset + 1, students.length)}–{Math.min(offset + 20, students.length)}{" "}
        dari {students.length} siswa. XP adalah progres permainan.
      </p>
      <button className="btn alt" disabled={busy || !page.length} onClick={() => void load()}>
        Muat progres
      </button>
      <button
        className="btn alt"
        disabled={busy || offset === 0}
        onClick={() => setOffset(offset - 20)}
      >
        Sebelumnya
      </button>
      <button
        className="btn alt"
        disabled={busy || offset + 20 >= students.length}
        onClick={() => setOffset(offset + 20)}
      >
        Berikutnya
      </button>
      <p role="status">
        {error ||
          (busy
            ? "Memuat…"
            : present.length
              ? measured.length + " siswa dengan ringkasan progres"
              : "")}
      </p>
      {measured.length > 0 && (
        <ul>
          {subjects.map(([id, label]) => (
            <li key={id}>
              {label} ·{" "}
              {Math.round(
                measured.reduce((sum, r) => {
                  const [n, total] = mastery(r.ids, id);
                  return sum + (100 * n) / total;
                }, 0) / measured.length,
              )}
              % rata-rata pada halaman ini
            </li>
          ))}
        </ul>
      )}
      {present.map((r) => (
        <details key={r.uid}>
          <summary>
            {page.find((s) => s.uid === r.uid)?.fullName} ·{" "}
            {r.xp === null ? "Belum ada ringkasan" : r.xp + " XP"}
          </summary>
          {r.xp !== null && (
            <ul>
              {subjects.map(([id, label]) => {
                const [count, total] = mastery(r.ids, id);
                return (
                  <li key={id}>
                    {label} · {count}/{total} soal unik benar
                  </li>
                );
              })}
            </ul>
          )}
        </details>
      ))}
    </details>
  );
}
