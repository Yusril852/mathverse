import { gradeShortAnswer } from "@/learning/assessment/grade";
import { isStandardOrder, normalizeText } from "@/learning/assessment/normalize";
import { richTextProblems } from "./fraction";
import { unorderedExpressions } from "./order";
import { ALGEBRA_SUBTOPICS, type AnswerKey, type Question } from "./types";

const filled = (s: unknown) => typeof s === "string" && s.trim().length > 0;

/** Setiap jawaban baku pada kunci harus dinilai benar oleh mesin penilai sendiri. */
function keyProblems(key: AnswerKey): string[] {
  const samples = key.kind === "number" ? [key.value] : key.accepted;
  if (samples.length === 0) return ["kunci jawaban kosong"];
  const out = samples
    .filter((s) => gradeShortAnswer(s, key).status !== "correct")
    .map((s) => `kunci "${s}" tidak bisa dinilai`);
  if (key.kind === "expression" && !key.anyOrder) {
    for (const s of key.accepted) {
      const plain = normalizeText(s).replace(/ /g, "");
      const numerator = /^\((.+)\)\/\d+$/.exec(plain)?.[1] ?? plain.replace(/\/\d+$/, "");
      if (!numerator.includes("(") && !isStandardOrder(numerator)) {
        out.push(`kunci "${s}" tidak dalam urutan baku`);
      }
    }
  }
  return out;
}

export function validateQuestion(q: Question): string[] {
  const out: string[] = [];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(q.id)) out.push("id harus huruf kecil dan tanda hubung");
  for (const field of ["prompt", "topic", "learningObjective"] as const) {
    if (!filled(q[field])) out.push(`${field} kosong`);
  }
  if (!Object.hasOwn(ALGEBRA_SUBTOPICS, q.subtopic)) out.push("subbab tidak dikenal");
  if (![1, 2, 3].includes(q.difficulty)) out.push("tingkat kesulitan harus 1 sampai 3");
  if (!/^C[1-6]$/.test(q.cognitiveLevel)) out.push("level kognitif harus C1 sampai C6");
  if (q.explanation.length === 0 || !q.explanation.every(filled)) out.push("pembahasan kosong");
  const shown = [q.prompt, ...q.explanation];
  if (q.type === "multiple-choice") shown.push(...q.options.map((o) => o.text));
  out.push(...new Set(shown.flatMap(richTextProblems)));
  out.push(...shown.flatMap(unorderedExpressions).map((e) => `urutan tidak baku: "${e}"`));
  if (q.timeSeconds !== undefined && !(Number.isInteger(q.timeSeconds) && q.timeSeconds > 0)) {
    out.push("waktu harus bilangan bulat positif");
  }

  if (q.type === "multiple-choice") {
    const ids = q.options.map((o) => o.id);
    const texts = q.options.map((o) => normalizeText(o.text));
    if (ids.length < 3 || ids.length > 5) out.push("opsi harus 3 sampai 5");
    if (new Set(ids).size !== ids.length) out.push("id opsi ganda");
    if (new Set(texts).size !== texts.length || texts.includes(""))
      out.push("teks opsi ganda/kosong");
    if (!ids.includes(q.correctOptionId)) out.push("kunci tidak ada di opsi");
  } else if (q.type === "true-false") {
    if (typeof q.correct !== "boolean") out.push("kunci benar/salah bukan boolean");
  } else if (q.type === "short-answer") {
    out.push(...keyProblems(q.answer));
  } else {
    out.push("jenis soal tidak dikenal");
  }
  return out;
}

/** Daftar masalah "id: pesan" untuk seluruh bank; kosong berarti sah. */
export function validateBank(bank: readonly Question[]): string[] {
  const seen = new Set<string>();
  return bank.flatMap((q) => {
    const problems = validateQuestion(q);
    if (seen.has(q.id)) problems.push("id ganda");
    seen.add(q.id);
    return problems.map((p) => `${q.id}: ${p}`);
  });
}
