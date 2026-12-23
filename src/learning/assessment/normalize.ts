/** Normalisasi dan penguraian isian singkat. Tidak memakai eval. */
import type { NumberForm } from "@/learning/questionBank/types";

export const MAX_INPUT_LENGTH = 64;

const SUPERSCRIPTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** Huruf kecil, spasi dirapikan, dan variasi tanda matematika diseragamkan. */
export function normalizeText(input: string): string {
  return (
    input
      // Pangkat diubah lebih dulu: NFKC akan menjadikan "x²" sebagai "x2".
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (s) => `^${[...s].map((c) => SUPERSCRIPTS.indexOf(c)).join("")}`)
      .normalize("NFKC")
      .replace(/[\u200B-\u200D\u2060\uFEFF]/g, "")
      .replace(/[−–—‐‑‒﹣]/g, "-")
      .replace(/[×·⋅∙]/g, "*")
      .replace(/[÷∕⁄]/g, "/")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim()
  );
}

/** Membuang spasi. Null bila spasi memisahkan dua angka ("3 4" bukan 34). */
export function compact(text: string): string | null {
  return /\d[.,]? [.,]?\d/.test(text) ? null : text.replace(/ /g, "");
}

/** Membuang awalan "x =" bila kunci menyebut variabelnya. */
export function stripVariable(text: string, variable?: string): string {
  if (!variable) return text;
  const prefix = `${variable.toLowerCase()}=`;
  const squeezed = text.replace(/^([a-z]) ?= ?/, "$1=");
  return squeezed.startsWith(prefix) ? squeezed.slice(prefix.length).trim() : text;
}

export interface Rational {
  n: bigint;
  d: bigint;
  form: NumberForm;
}

/**
 * "1.500" dan "12.000,5" dibaca sebagai pemisah ribuan (kebiasaan Indonesia); selain itu titik dan koma
 * sama-sama tanda desimal ("0.75", "0,750").
 */
function parseDecimal(s: string): { n: bigint; d: bigint; form: NumberForm } | null {
  const plain = /^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s) ? s.replace(/\./g, "") : s;
  const m = /^(\d+)(?:[.,](\d+))?$/.exec(plain);
  if (!m) return null;
  const [, whole = "", frac] = m;
  return {
    n: BigInt(whole + (frac ?? "")),
    d: 10n ** BigInt(frac?.length ?? 0),
    form: frac === undefined ? "integer" : "decimal",
  };
}

/** Bilangan bulat, desimal, pecahan, atau campuran dari teks yang sudah dinormalisasi. */
export function parseNumber(text: string): Rational | null {
  if (!text || text.length > MAX_INPUT_LENGTH) return null;
  const sign = /^([+-]) ?/.exec(text);
  const negative = sign?.[1] === "-";
  const body = sign ? text.slice(sign[0].length) : text;
  const signed = (n: bigint, d: bigint, form: NumberForm): Rational => ({
    n: negative ? -n : n,
    d,
    form,
  });

  const mixed = /^(\d+) (\d+) ?\/ ?(\d+)$/.exec(body);
  if (mixed) {
    const [whole, num, den] = [BigInt(mixed[1]!), BigInt(mixed[2]!), BigInt(mixed[3]!)];
    return den === 0n || num >= den ? null : signed(whole * den + num, den, "mixed");
  }
  const squeezed = compact(body);
  if (squeezed === null) return null;
  const fraction = /^(\d+)\/([+-]?)(\d+)$/.exec(squeezed);
  if (fraction) {
    const den = BigInt(fraction[3]!);
    if (den === 0n) return null;
    const num = BigInt(fraction[1]!);
    return signed(fraction[2] === "-" ? -num : num, den, "fraction");
  }
  const decimal = parseDecimal(squeezed);
  return decimal && signed(decimal.n, decimal.d, decimal.form);
}

const TERM = /^([+-]?)(\d[\d.,]*)?((?:[a-z](?:\^\d+)?)*)$/;

/**
 * Daftar suku baku dari bentuk aljabar tanpa kurung. Suku sejenis sengaja tidak digabung, agar "2x+x" tidak
 * dianggap sama dengan "3x" pada soal penyederhanaan. Null bila bentuknya di luar jangkauan pengurai ini.
 */
export function parseTerms(expression: string, anyOrder: boolean): string[] | null {
  const source = expression.replace(/([\da-z])\*(?=[a-z])/g, "$1");
  const terms: string[] = [];
  for (const part of source.split(/(?<=.)(?=[+-])/)) {
    const m = TERM.exec(part);
    if (!m) return null;
    const [, sign, digits, letters = ""] = m;
    if (!digits && !letters) return null;
    const coefficient = digits ? parseDecimal(digits) : { n: 1n, d: 1n };
    if (!coefficient) return null;
    let { n, d } = coefficient;
    // Bentuk baku koefisien: "0,50" dan "0,5" menjadi sama.
    while (d > 1n && n % 10n === 0n) [n, d] = [n / 10n, d / 10n];
    const factors = (letters.match(/[a-z](\^\d+)?/g) ?? []).map((f) => f.replace(/\^1$/, ""));
    if (anyOrder) factors.sort();
    terms.push(`${sign === "-" ? "-" : "+"}${n}/${d}${factors.join(".")}`);
  }
  return anyOrder ? terms.sort() : terms;
}

/** Karakter yang sah, kurung seimbang, dan tidak berakhir dengan operator. */
export function isWellFormed(expression: string): boolean {
  if (!/^[a-z0-9+\-*/^().,=]+$/.test(expression) || /[+\-*/^(=.,]$/.test(expression)) return false;
  let depth = 0;
  for (const c of expression) {
    if (c === "(") depth++;
    if (c === ")" && --depth < 0) return false;
  }
  return depth === 0;
}

/**
 * Urutan baku kelas 7: pangkat tertinggi ke terendah, lalu abjad, konstanta paling belakang. Huruf dalam satu
 * suku juga menurut abjad. Hanya untuk suku tanpa kurung; false bila tidak bisa diurai.
 */
export function isStandardOrder(expression: string): boolean {
  const terms = parseTerms(expression, false);
  if (!terms) return false;
  const letters = terms.map((t) =>
    t
      .replace(/^[+-]\d+\/\d+/, "")
      .split(".")
      .flatMap((f) => (f ? Array<string>(Number(f.split("^")[1] ?? 1)).fill(f[0]!) : []))
      .join(""),
  );
  return letters.every((word, i) => {
    if ([...word].sort().join("") !== word) return false;
    const next = letters[i + 1];
    if (next === undefined) return true;
    return word.length > next.length || (word.length === next.length && word <= next);
  });
}
