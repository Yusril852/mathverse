import type { SubmissionRow } from "@/learning/assessment/submissionView";
import { TOPICS } from "@/learning/questionBank/types";
import type { UserProfile } from "@/types";
export function LearningReport({
  rows,
  students,
}: {
  rows: SubmissionRow[];
  students: readonly UserProfile[];
}) {
  const results = students
    .map((s) => {
      const sessions = rows.filter((r) => r.uid === s.uid),
        answered = sessions.reduce(
          (n, r) => n + r.questions.filter((q) => q.outcome !== "skipped").length,
          0,
        ),
        correct = sessions.reduce((n, r) => n + r.score, 0);
      const errors = Object.keys(TOPICS)
        .map((topic) => ({
          topic,
          wrong: sessions
            .filter((r) => r.subtopic === topic)
            .reduce((n, r) => n + r.questions.filter((q) => q.outcome === "incorrect").length, 0),
        }))
        .sort((a, b) => b.wrong - a.wrong);
      return {
        name: s.fullName,
        room: s.classId,
        sessions: sessions.length,
        answered,
        correct,
        suggestion: errors[0]?.wrong
          ? TOPICS[errors[0].topic as keyof typeof TOPICS]
          : "Belum ada kesalahan tercatat",
      };
    })
    .filter((s) => s.sessions);
  function download() {
    const data = [
      ["Nama", "Kelas", "Sesi", "Dijawab", "Benar", "Saran"],
      ...results.map((s) => [s.name, s.room, s.sessions, s.answered, s.correct, s.suggestion]),
    ];
    const csv =
      "\ufeff" +
      data
        .map((row) =>
          row
            .map(
              (v) =>
                '"' +
                String(v)
                  .replace(/^(\s*[=+@-])/, "'$1")
                  .replaceAll('"', '""') +
                '"',
            )
            .join(","),
        )
        .join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })),
      a = document.createElement("a");
    a.href = url;
    a.download = "mathverse-laporan.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <section className="card">
      <h3>Ringkasan belajar</h3>
      <p>Mengikuti sesi dan saringan yang sudah dimuat. Saran berdasarkan jumlah jawaban salah.</p>
      <button className="btn alt" disabled={!results.length} onClick={download}>
        Ekspor CSV untuk Excel
      </button>
      {results.map((s, i) => (
        <p key={i}>
          {s.name} · {s.correct}/{s.answered} tepat · {s.suggestion}
        </p>
      ))}
    </section>
  );
}
