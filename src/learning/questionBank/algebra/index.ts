import type { Question } from "../types";
import { operasiQuestions } from "./operasi";
import { pemodelanQuestions } from "./pemodelan";
import { unsurQuestions } from "./unsur";

/** 45 soal sampel Aljabar kelas 7 (draf, menunggu tinjauan pemilik). */
export const algebraBank: readonly Question[] = [
  ...unsurQuestions,
  ...operasiQuestions,
  ...pemodelanQuestions,
];
