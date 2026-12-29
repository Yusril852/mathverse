import * as THREE from "three";
import { buildHubWorld } from "@/game/world/hubWorld";
import { coast } from "@/game/world/coast/islands";
import { expect, it } from "vitest";
import { storyCores, storyMissions } from "./chapters";
import { correctFinale } from "./finale";

it("menggunakan 60 soal unik dari 12 subbab, tanpa urutan wajib antarkerajaan", () => {
  const ids = storyMissions.flatMap(({ questions }) => questions.map(({ id }) => id));
  expect(storyMissions).toHaveLength(12);
  expect(new Set(ids).size).toBe(60);
  expect(storyCores(new Set(ids.slice(30)))).toEqual([false, false, true]);
  expect(storyCores(new Set(ids))).toEqual([true, true, true]);
});

it("memeriksa hasil hitung dan alasan distribusi", () => {
  expect(correctFinale(0, [8])).toBe(true);
  expect(correctFinale(1, [20, 16])).toBe(false);
  expect(correctFinale(1, [16, 20])).toBe(true);
  expect(correctFinale(2, [10, 6, 4, 0])).toBe(false);
  expect(correctFinale(2, [10, 6, 4, 1])).toBe(true);
  expect(correctFinale(3, [])).toBe(false);
});

it("menampilkan perayaan Hub dan kapal hanya setelah pemain memulihkan Nexus", () => {
  const hubScene = new THREE.Scene();
  const coastScene = new THREE.Scene();
  const hub = buildHubWorld(hubScene);
  const statistics = coast(coastScene);
  const party = hubScene.getObjectByName("Perayaan Nexus");
  const shipment = coastScene.getObjectByName("Pengangkut Komponen Nexus");

  expect(party?.visible).toBe(false);
  expect(shipment?.visible).toBe(false);
  hub.setNexus?.(2, [true, true, true]);
  statistics.setNexus?.(2, [true, true, true]);
  expect(party?.visible).toBe(false);
  expect(shipment?.visible).toBe(false);

  hub.setNexus?.(3, [true, true, true]);
  statistics.setNexus?.(3, [true, true, true]);
  expect(party?.visible).toBe(true);
  expect(shipment?.visible).toBe(true);
  statistics.update(1, 0, 0);
  const position = shipment?.position.clone();
  statistics.update(1, 0, 0);
  expect(shipment?.position).not.toEqual(position);
});
