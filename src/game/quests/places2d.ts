/** Tempat-tempat Hub dalam bentuk daftar untuk Mode 2D, dengan kejadian yang sama seperti dunia 3D. */
import { NPC } from "@/content/quests";
import type { TeacherPlaceId } from "@/game/npc/teacherData";
import type { GameEvent } from "./types";

export interface Place2D {
  label: string;
  event: GameEvent;
  /** Tempat yang membuka tanya-jawab tetap. */
  dialog?: TeacherPlaceId;
}

export const PLACES_2D: readonly Place2D[] = [
  {
    label: "Gerbang Statistika",
    event: { type: "interact", target: "gate-statistika" },
    dialog: "gate-statistika",
  },
  {
    label: "Gerbang Geometri",
    event: { type: "interact", target: "gate-geometri" },
    dialog: "gate-geometri",
  },
  {
    label: "Gerbang Aljabar",
    event: { type: "interact", target: "gate-aljabar" },
    dialog: "gate-aljabar",
  },
  {
    label: "Buka Aula Prestasi",
    event: { type: "interact", target: "achievement-hall" },
    dialog: "achievement-hall",
  },
  { label: "Sapa Pak Yusril", event: { type: "talk", target: NPC.yusril }, dialog: "spawn" },
  {
    label: "Baca Papan Misi",
    event: { type: "interact", target: "quest-board" },
    dialog: "quest-board",
  },
  { label: "Kunjungi Plaza Komunitas", event: { type: "visit", target: "plaza-komunitas" } },
  {
    label: "Baca papan aturan Plaza",
    event: { type: "interact", target: "community-plaza" },
    dialog: "community-plaza",
  },
  {
    label: "Datangi Toko Item",
    event: { type: "visit", target: "depan-toko-item" },
    dialog: "item-shop",
  },
  {
    label: "Baca kios Portal Utama",
    event: { type: "interact", target: "main-portal" },
    dialog: "main-portal",
  },
];
