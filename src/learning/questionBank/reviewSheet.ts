/** Lembar tinjauan Markdown dibuat dari bank soal agar tidak berbeda dengan kode. */
import { ALGEBRA_SUBTOPICS, type AnswerKey, type Question } from "./types";

const TYPE = {
  "multiple-choice": "Pilihan ganda",
  "true-false": "Benar/salah",
  "short-answer": "Isian singkat",
} as const;

const shown = (s: string) => s.replace(/^([+-]?)([\d.]*[a-z]?)\/(\d+)$/, "$$$1\\frac{$2}{$3}$$");

function acceptance(key: AnswerKey): string {
  if (key.kind === "text") {
    return `Terima kata: ${key.accepted.join("; ")}. Huruf besar, spasi ganda, dan tanda baca ujung diabaikan.`;
  }
  if (key.kind === "number") {
    const units = key.units ? ` Boleh menulis satuan/awalan: ${key.units.join(", ")}.` : "";
    return `Terima bilangan bernilai sama dengan bentuk yang sama (bulat ditulis bulat); spasi dan minus Unicode boleh; titik ribuan boleh.${units}`;
  }
  const ordered = key.accepted.some((a) => /[+-]/.test(a.slice(1)))
    ? " Urutan suku harus baku; urutan terbalik ditolak dengan pesan urutan baku."
    : "";
  const fraction = key.accepted.some((a) => a.includes("/"))
    ? " Ketik bentuk a/b; senilai tetapi belum sederhana ditolak dengan pesan khusus."
    : "";
  return `Spasi bebas. Suku sejenis harus sudah digabung.${ordered}${fraction}`;
}

function keyText(q: Question): string {
  if (q.type === "true-false") return q.correct ? "Benar" : "Salah";
  if (q.type === "short-answer") {
    return q.answer.kind === "number" ? q.answer.value : q.answer.accepted.map(shown).join("; ");
  }
  const i = q.options.findIndex((o) => o.id === q.correctOptionId);
  return `${"ABCDE"[i]}. ${q.options[i]!.text}`;
}

export function reviewSheet(bank: readonly Question[]): string {
  const out = [
    "# Lembar tinjauan soal Aljabar kelas 7 (Fase 8)",
    "",
    `Draf AI, ${bank.length} soal, menunggu tinjauan pemilik. Latihan mandiri, bukan nilai akademik.`,
    "",
    "Berkas ini dibuat dari `src/learning/questionBank/algebra/`. Koreksi soal di sana, lalu buat ulang dengan `UPDATE_REVIEW=1 npx vitest run reviewSheet`.",
    "",
    "Catatan untuk semua isian: kosong atau tidak terbaca diminta isi ulang, tidak dihitung salah. Opsi pilihan ganda diacak saat dikerjakan.",
  ];
  let section = "";
  for (const q of bank) {
    const title = `${ALGEBRA_SUBTOPICS[q.subtopic]}, tingkat ${q.difficulty}`;
    if (title !== section)
      out.push("", `## ${(section = title)}`, "", `Tujuan: ${q.learningObjective}.`);
    out.push("", `### ${q.id} (${TYPE[q.type]}, ${q.cognitiveLevel})`, "", q.prompt, "");
    if (q.type === "multiple-choice") {
      out.push(...q.options.map((o, i) => `- ${"ABCDE"[i]}. ${o.text}`), "");
    }
    out.push(`**Kunci:** ${keyText(q)}`);
    if (q.type === "short-answer") out.push("", `**Aturan terima:** ${acceptance(q.answer)}`);
    out.push("", "**Pembahasan:**", "", ...q.explanation.map((s, i) => `${i + 1}. ${s}`));
    out.push("", "Tinjauan: [ ] setuju [ ] perlu diubah");
  }
  return out.join("\n") + "\n";
}
