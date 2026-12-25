import { expanded } from "./expanded";
import type { Question } from "../types";
import { operasiQuestions } from "./operasi";
import { pemodelanQuestions } from "./pemodelan";
import { unsurQuestions } from "./unsur";

/** Naikkan bila id atau isi soal berubah berarti; samakan dengan BANK_VERSION() di firestore.rules. */
export const BANK_VERSION = 1;

/** 225 soal Aljabar kelas 7 (draf, menunggu tinjauan pemilik). */
export const algebraBank: readonly Question[] = [
  ...unsurQuestions,
  ...operasiQuestions,
  ...pemodelanQuestions,
  ...expanded,
];
