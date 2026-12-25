/** Skema bank soal (Fase 8). Murni: tanpa DOM, Three.js, atau jaringan. Soal disimpan di kode. */

export type Difficulty = 1 | 2 | 3;
/** Taksonomi Bloom revisi: C1 mengingat sampai C6 mencipta. */
export type CognitiveLevel = "C1" | "C2" | "C3" | "C4" | "C5" | "C6";

export const ALGEBRA_SUBTOPICS = {
  "unsur-aljabar": "Unsur-unsur bentuk aljabar",
  "operasi-aljabar": "Sifat-sifat dan operasi aljabar",
  "pemodelan-aljabar": "Pemodelan dengan bentuk aljabar",
} as const;
export const TOPICS = {
  ...ALGEBRA_SUBTOPICS,
  investigasi: "Investigasi statistika",
  "jenis-data": "Macam-macam data",
  "diagram-data": "Diagram dalam statistika",
  batang: "Diagram batang",
  lingkaran: "Diagram lingkaran",
  "pilih-diagram": "Memilih diagram yang tepat",

  sudut: "Hubungan antarsudut",
  sebangun: "Arti kesebangunan",
  segitiga: "Kesebangunan pada segitiga",
} as const;
export type SubtopicId = keyof typeof TOPICS;

/** Bentuk penulisan bilangan. `mixed` = pecahan campuran, mis. "1 1/2". */
export type NumberForm = "integer" | "decimal" | "fraction" | "mixed";

export type AnswerKey =
  | {
      kind: "number";
      /** Bentuk baku jawaban, mis. "-5", "0,75", "3/4", "1 1/2". */
      value: string;
      /** true: semua bentuk yang nilainya sama diterima. Bila tidak, bentuk harus sama dengan `value`. */
      equivalent?: boolean;
      /** Siswa boleh menulis "x = 5". */
      variable?: string;
      /** Satuan atau awalan yang boleh ikut ditulis, mis. "cm" atau "Rp". */
      units?: string[];
    }
  | {
      kind: "expression";
      accepted: string[];
      /**
       * Default false: urutan baku ketat ("5+3x" ditolak untuk "3x+5"). true membebaskan urutan suku dan
       * huruf; tidak dipakai bank soal kelas 7.
       */
      anyOrder?: boolean;
      variable?: string;
    }
  | { kind: "text"; accepted: string[] };

export interface ChoiceOption {
  id: string;
  text: string;
}

interface QuestionBase {
  id: string;
  prompt: string;
  /** Materi (bab) dan subbab. */
  topic: string;
  subtopic: SubtopicId;
  learningObjective: string;
  difficulty: Difficulty;
  cognitiveLevel: CognitiveLevel;
  /** Pembahasan, satu langkah per elemen. */
  explanation: string[];
  timeSeconds?: number;
}

export type Question = QuestionBase &
  (
    | { type: "multiple-choice"; options: ChoiceOption[]; correctOptionId: string }
    | { type: "true-false"; correct: boolean }
    | { type: "short-answer"; answer: AnswerKey }
  );

export type QuestionType = Question["type"];
