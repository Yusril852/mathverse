import { CLASS_IDS, isClassId, type ClassId } from "./constants";

export interface ParsedRoster {
  classes: Record<ClassId, string[]>;
  warnings: string[];
  total: number;
}

const HEADER = /^=+\s*KELAS\s*7\s*([A-Z])\s*=+$/i;

const emptyClasses = (): Record<ClassId, string[]> =>
  Object.fromEntries(CLASS_IDS.map((c) => [c, [] as string[]])) as Record<ClassId, string[]>;

/** Rapikan spasi saja. Apostrof, tanda hubung, dan titik dipertahankan. */
export const cleanName = (raw: string) => raw.replace(/\s+/g, " ").trim();

function finish(classes: Record<ClassId, string[]>, warnings: string[]): ParsedRoster {
  let total = 0;
  for (const id of CLASS_IDS) {
    const list = classes[id];
    list.sort((a, b) => a.localeCompare(b, "id"));
    // Nama mirip TIDAK dihapus. Nama persis sama hanya diberi peringatan.
    for (let i = 1; i < list.length; i++) {
      if (list[i] === list[i - 1])
        warnings.push(`Kelas ${id}: nama kembar persis "${list[i]}" (tetap disimpan).`);
    }
    total += list.length;
  }
  return { classes, warnings, total };
}

/** Format .txt: header "=== KELAS 7 A ===" lalu satu nama per baris. */
export function parseRosterTxt(text: string): ParsedRoster {
  const classes = emptyClasses();
  const warnings: string[] = [];
  let current: ClassId | null = null;
  text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .forEach((line, idx) => {
      const t = line.trim();
      if (!t) return;
      const m = HEADER.exec(t);
      if (m) {
        const id = `7${(m[1] ?? "").toUpperCase()}`;
        if (isClassId(id)) current = id;
        else {
          current = null;
          warnings.push(`Baris ${idx + 1}: kelas ${id} tidak dikenal, dilewati.`);
        }
        return;
      }
      if (t.startsWith("=")) {
        current = null;
        warnings.push(`Baris ${idx + 1}: header tidak dikenali, dilewati.`);
        return;
      }
      if (!current) {
        warnings.push(`Baris ${idx + 1}: nama di luar header kelas, dilewati.`);
        return;
      }
      classes[current].push(cleanName(t));
    });
  return finish(classes, warnings);
}

/** Format .json: { "7A": ["Nama", ...], ... } atau { "classes": { ... } }. */
export function parseRosterJson(text: string): ParsedRoster {
  let data: unknown;
  try {
    data = JSON.parse(text.replace(/^\uFEFF/, ""));
  } catch {
    throw new Error("File JSON tidak valid.");
  }
  if (typeof data !== "object" || data === null) throw new Error("Isi JSON harus berupa objek.");
  const obj = data as Record<string, unknown>;
  const src = (
    typeof obj["classes"] === "object" && obj["classes"] !== null ? obj["classes"] : obj
  ) as Record<string, unknown>;
  const classes = emptyClasses();
  const warnings: string[] = [];
  for (const [key, val] of Object.entries(src)) {
    const id = key.replace(/\s+/g, "").toUpperCase();
    if (!isClassId(id)) {
      warnings.push(`Kunci "${key}" tidak dikenal, dilewati.`);
      continue;
    }
    if (!Array.isArray(val)) {
      warnings.push(`Kelas ${id}: isi harus berupa daftar.`);
      continue;
    }
    for (const n of val) if (typeof n === "string" && cleanName(n)) classes[id].push(cleanName(n));
  }
  return finish(classes, warnings);
}

export function parseRoster(text: string): ParsedRoster {
  return text.trimStart().startsWith("{") ? parseRosterJson(text) : parseRosterTxt(text);
}
