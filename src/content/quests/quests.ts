import type { QuestDef } from "@/game/quests/types";
import { COLLECTIBLES, CRYSTAL_KIND } from "./collectibles";

export const NPC = { guardian: "math-guardian", yusril: "pak-yusril" } as const;

const noReward = { items: [], badges: [], unlockAreas: [] };

/**
 * Tiga misi pengantar di Hub. Tanpa soal matematika (bank soal baru di Fase 8). XP hanya dicatat; sistem XP,
 * level, dan leaderboard aktif di Fase 9.
 */
export const QUESTS: readonly QuestDef[] = [
  {
    questId: "hub-selamat-datang",
    name: "Selamat Datang",
    kingdom: "hub",
    subtopic: null,
    description: "Kenali penjaga dunia dan tempat mengambil misi.",
    npc: NPC.guardian,
    objectives: [
      { id: "sapa-guru", type: "talk", target: NPC.yusril, count: 1, text: "Sapa Pak Yusril" },
      {
        id: "baca-papan",
        type: "interact",
        target: "quest-board",
        count: 1,
        text: "Baca Papan Misi",
      },
    ],
    questions: [],
    difficulty: 1,
    rewards: { xp: 10, ...noReward },
    unlockCondition: { quests: [], areas: [] },
    completionCondition: "all-objectives",
    dialog: {
      offer:
        "Selamat datang, petualang! Aku Math Guardian. Untuk memulai, sapa Pak Yusril lalu baca Papan Misi. Kembalilah kepadaku setelah itu.",
      progress: "Sapa Pak Yusril dan baca Papan Misi dulu, ya. Aku menunggu di sini.",
      ready: "Kamu sudah menyapa Pak Yusril dan membaca Papan Misi. Hebat! Ini hadiah pertamamu.",
      complete: "Misi pertama selesai. Siap menjelajah lebih jauh?",
    },
  },
  {
    questId: "hub-jelajah",
    name: "Jelajah Hub",
    kingdom: "hub",
    subtopic: null,
    description: "Kunjungi tempat-tempat penting di Hub dan baca petunjuknya.",
    npc: NPC.guardian,
    objectives: [
      {
        id: "ke-plaza",
        type: "visit",
        target: "plaza-komunitas",
        count: 1,
        text: "Kunjungi Plaza Komunitas",
      },
      {
        id: "baca-aturan",
        type: "interact",
        target: "community-plaza",
        count: 1,
        text: "Baca papan aturan Plaza",
      },
      {
        id: "ke-toko",
        type: "visit",
        target: "depan-toko-item",
        count: 1,
        text: "Datangi Toko Item",
      },
      {
        id: "baca-kios",
        type: "interact",
        target: "main-portal",
        count: 1,
        text: "Baca kios Portal Utama",
      },
    ],
    questions: [],
    difficulty: 1,
    rewards: { xp: 20, ...noReward },
    unlockCondition: { quests: ["hub-selamat-datang"], areas: [] },
    completionCondition: "all-objectives",
    dialog: {
      offer:
        "Sekarang kenali Hub. Kunjungi Plaza Komunitas dan Toko Item, lalu baca papan aturan dan kios Portal Utama.",
      progress: "Masih ada tempat yang belum kamu datangi. Lihat daftar tujuannya di Jurnal Misi.",
      ready: "Kamu sudah mengenal Hub dengan baik. Ini hadiahmu!",
      complete: "Jelajah Hub selesai. Ada misi berikutnya untukmu.",
    },
  },
  {
    questId: "hub-kristal-angka",
    name: "Kristal Angka",
    kingdom: "hub",
    subtopic: null,
    description: "Kumpulkan Kristal Angka yang tersebar di Hub.",
    npc: NPC.guardian,
    objectives: [
      {
        id: "kumpul-kristal",
        type: "collect",
        target: CRYSTAL_KIND,
        count: COLLECTIBLES.filter((c) => c.kind === CRYSTAL_KIND).length,
        text: "Kumpulkan Kristal Angka",
      },
    ],
    questions: [],
    difficulty: 1,
    rewards: { xp: 30, ...noReward },
    unlockCondition: { quests: ["hub-jelajah"], areas: [] },
    completionCondition: "all-objectives",
    dialog: {
      offer:
        "Ada lima Kristal Angka yang tersebar di Hub, masing-masing bertuliskan satu angka. Kumpulkan semuanya dan bawa kepadaku.",
      progress: "Kristal Angka belum lengkap. Jelajahi sudut-sudut Hub untuk menemukannya.",
      ready:
        "Semua kristal terkumpul! Angka-angkanya 1, 2, 3, 4, dan 5. Berapa jumlahnya? Tanyakan pada dirimu sendiri.",
      complete: "Terima kasih, kolektor kristal! Kamu sudah menuntaskan semua misi pengantar.",
    },
  },
];

export const QUEST_IDS: readonly string[] = QUESTS.map((q) => q.questId);
/** Dipakai Langkah 4 untuk menyinkronkan batas reward di firestore.rules (diuji agar tidak melenceng). */
export const MAX_QUEST_XP = Math.max(...QUESTS.map((q) => q.rewards.xp));
export const MAX_TOTAL_XP = QUESTS.reduce((sum, q) => sum + q.rewards.xp, 0);
