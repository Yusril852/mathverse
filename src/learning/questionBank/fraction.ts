/**
 * Markup pecahan bersusun: `$\frac{a}{b}$`, `$-\frac{a}{b}$`, atau campuran `$2\frac{1}{3}$`. Diurai menjadi
 * data agar UI merendernya sebagai elemen biasa, tanpa HTML mentah.
 */
export type Segment =
  | { type: "text"; value: string }
  | { type: "fraction"; negative: boolean; whole: string; num: string; den: string };

const PART = String.raw`[0-9a-z +\-−×().,²³]+`;
const TOKEN = new RegExp(String.raw`^([-−]?)(\d*)\\frac\{(${PART})\}\{(${PART})\}$`);

/** Null bila ada `$` tanpa pasangan atau token yang tidak sah. */
export function parseRichText(text: string): Segment[] | null {
  const pieces = text.split("$");
  if (pieces.length % 2 === 0) return null;
  const out: Segment[] = [];
  for (const [i, piece] of pieces.entries()) {
    if (i % 2 === 0) {
      if (piece) out.push({ type: "text", value: piece });
      continue;
    }
    const m = TOKEN.exec(piece);
    if (!m) return null;
    const [, sign, whole = "", num = "", den = ""] = m;
    if (!num.trim() || !den.trim() || den.trim() === "0") return null;
    out.push({ type: "fraction", negative: sign !== "", whole, num, den });
  }
  return out;
}

export function richTextProblems(text: string): string[] {
  const segments = parseRichText(text);
  if (!segments) return ["markup pecahan tidak sah"];
  const sideways = segments.some(
    (s) => s.type === "text" && /[¼-¾⅐-⅞]|\\frac|[0-9a-z)²³]\s*[/⁄∕]\s*[0-9a-z(]/i.test(s.value),
  );
  return sideways ? ["pecahan harus bersusun"] : [];
}

/** Kunci ketikan "a/b" menjadi token bersusun; bentuk lain tidak diubah. */
export function displayKey(key: string): string {
  return key.replace(/^([+-]?)([\d.]*[a-z]?)\/(\d+)$/, "$$$1\\frac{$2}{$3}$$");
}

/** Pratinjau bersusun untuk ketikan siswa; null bila bukan bentuk a/b. */
export function previewFraction(input: string): Segment | null {
  const m = /^\s*([-−]?)\s*(?:\(([^()]+)\)|([0-9a-z.,²³]+))\s*\/\s*([0-9]+)\s*$/i.exec(input);
  if (!m) return null;
  const [, sign, grouped, single = "", den = ""] = m;
  return { type: "fraction", negative: sign !== "", whole: "", num: grouped ?? single, den };
}
