const WORDS = [
  "Aljabar",
  "Prisma",
  "Vektor",
  "Sudut",
  "Garis",
  "Titik",
  "Kubus",
  "Limas",
  "Pecahan",
  "Segitiga",
  "Lingkaran",
  "Variabel",
  "Konstanta",
  "Rumus",
  "Logika",
  "Pola",
  "Grafik",
  "Diagram",
  "Simetri",
  "Rotasi",
  "Orbit",
  "Komet",
  "Galaksi",
  "Kristal",
  "Rajawali",
  "Elang",
  "Naga",
  "Petualang",
  "Penjelajah",
  "Kompas",
  "Meteor",
  "Nova",
  "Pendekar",
  "Ksatria",
  "Penyihir",
  "Pilot",
  "Arsitek",
  "Penemu",
  "Detektif",
  "Navigator",
] as const;
/** Tanpa 0, 1, I, O agar tidak membingungkan saat dibaca di HP. */
export const SUFFIX_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const SUFFIX_LENGTH = 5;

type RandomBytes = (n: number) => Uint8Array;
const secureRandom: RandomBytes = (n) => crypto.getRandomValues(new Uint8Array(n));

/**
 * Contoh hasil: Aljabar-7K4M2. Entropi dari crypto.getRandomValues dicampur dengan akhir uid
 * sehingga praktis unik tanpa server. Bukan jaminan unik mutlak; admin dapat mengacak ulang.
 */
export function generatePublicUsername(uid: string, random: RandomBytes = secureRandom): string {
  const bytes = random(SUFFIX_LENGTH + 1);
  const tail = uid.slice(-SUFFIX_LENGTH).padStart(SUFFIX_LENGTH, "x");
  let suffix = "";
  for (let i = 0; i < SUFFIX_LENGTH; i++) {
    const mixed = (bytes[i] ?? 0) + tail.charCodeAt(i);
    suffix += SUFFIX_ALPHABET[mixed % SUFFIX_ALPHABET.length];
  }
  const word = WORDS[(bytes[SUFFIX_LENGTH] ?? 0) % WORDS.length];
  return `${word}-${suffix}`;
}

const publicPattern = new RegExp(`^(?:${WORDS.join("|")})-[${SUFFIX_ALPHABET}]{${SUFFIX_LENGTH}}$`);
export function isPublicUsername(value: unknown): value is string {
  return typeof value === "string" && publicPattern.test(value);
}
