import { type Mesh, Scene } from "three";
import { describe, expect, it } from "vitest";
import { createPlayer, updatePlayer } from "../engine/player";
import { findInteractable } from "../interaction";
import { factory } from "./factory";

describe("pos kerajaan", () => {
  it.each([
    [false, false, [-13, 0, 13], -8],
    [true, false, [-13, 0, 13], 0],
    [false, true, [-16.5, -5.5, 5.5, 16.5], -5.5],
  ] as const)(
    "menjaga pemicu serta spawn (geometri %s, statistika %s)",
    (geo, stat, xs, spawnX) => {
      const scene = new Scene();
      const world = factory(scene, geo, stat);
      expect(world.spawn).toEqual({ x: spawnX, z: 10, rotY: Math.PI });
      expect(world.bound).toBe(22);
      if (stat) expect(world.colliders).toHaveLength(35);
      if (geo)
        for (const npc of ["Arka", "Skala", "Tria"])
          expect(scene.getObjectByName(npc)).toBeDefined();
      expect(world.interactables).toHaveLength(xs.length);
      xs.forEach((x, i) => {
        expect(findInteractable(x, 6, world.interactables)).toMatchObject({
          id: String(i),
          x,
          z: 2,
          range: 4,
          action: { type: "guardian" },
        });
        expect(findInteractable(x, 6.01, world.interactables)).toBeNull();
      });
      expect(!!world.forge).toBe(!geo && !stat);
      expect(!!scene.getObjectByName("Delta")).toBe(!geo && !stat);
      expect(!!scene.getObjectByName("Sigma")).toBe(!geo && !stat);
      expect(!!scene.getObjectByName("Vara")).toBe(!geo && !stat);
    },
  );
  it("jalur pejalan kaki mencapai Vara, Sigma dan Delta tanpa melompat", () => {
    const world = factory(new Scene());
    const p = createPlayer(world.spawn.x, world.spawn.z);
    function go(x: number, z: number) {
      for (let i = 0; i < 240; i++) {
        const moveX = x - p.x,
          moveZ = p.z - z;
        if (Math.hypot(moveX, moveZ) < 0.09) return;
        updatePlayer(
          p,
          { moveX: moveX * 3, moveZ: moveZ * 3, jump: false, sprint: false },
          0,
          world.colliders,
          1 / 60,
          world.bound,
        );
      }
      throw Error("Pos terhalang " + x + " " + z);
    }
    go(-11, 4);
    expect(findInteractable(p.x, p.z, world.interactables)?.prompt).toBe("Vara · Variable Factory");
    go(-8, 2);
    go(0, 2);
    expect(findInteractable(p.x, p.z, world.interactables)?.id).toBe("1");
    go(13, 2);
    go(13, -13);
    go(13, 2);
    expect(findInteractable(p.x, p.z, world.interactables)?.id).toBe("2");
    go(0, 2);
    go(0, 13.5);
    go(-8, 13.5);
    go(-8, 10);
  });
  it("kanal menahan lompatan dan mesin mempertahankan tapak awal", () => {
    const world = factory(new Scene());
    expect(world.colliders).toContainEqual({
      kind: "box",
      minX: -15.5,
      maxX: -10.5,
      minZ: -7,
      maxZ: -5,
      top: 3,
    });
    for (const z of [-2, 8, 16]) {
      const p = createPlayer(-7, z);
      for (let i = 0; i < 75; i++)
        updatePlayer(
          p,
          { moveX: 1, moveZ: 0, jump: i === 5, sprint: true },
          0,
          world.colliders,
          1 / 60,
          world.bound,
        );
      expect(p.x).toBeLessThan(-5.49);
    }
  });
  it("uji sesaat tidak menyalakan indikator permanen", () => {
    const scene = new Scene(),
      world = factory(scene),
      f = world.forge!;
    const x = scene.getObjectByName("variable-x")!,
      start = x.position.x;
    const lights = scene.getObjectByName("mastery-lights") as Mesh;
    const wheel = scene.getObjectByName("forge-wheel")!;
    const step = (seconds: number) => {
      for (let i = 0; i < seconds * 20; i++) world.update(0.05, -11, 4);
    };
    expect(lights.visible).toBe(false);
    f.setProgress([3, 5, 5]);
    f.testRun();
    step(1);
    expect(x.position.x).toBeLessThan(start);
    step(4);
    expect(x.position.x).toBe(start);
    expect(lights.geometry.drawRange.count).toBe(3 * 36);
    expect(scene.getObjectByName("forge-check")?.visible).toBe(false);
    f.setProgress([5, 5, 4]);
    step(1);
    expect(x.position.x).toBeLessThan(start);
    expect(wheel.rotation.z).toBe(0);
    f.setProgress([5, 5, 5]);
    step(1);
    expect(wheel.rotation.z).toBeGreaterThan(0);
    expect(lights.geometry.drawRange.count).toBe(5 * 36);
  });

  it("memisahkan uji Sigma dari Vara dan penguasaan operasi", () => {
    const scene = new Scene(),
      world = factory(scene),
      controls = world.forge!;
    const output = scene.getObjectByName("sigma-output") as Mesh;
    const lights = scene.getObjectByName("sigma-mastery") as Mesh;
    const answer = scene.getObjectByName("sigma-answer")!;
    const question = scene.getObjectByName("sigma-question")!;
    const crate = scene.getObjectByName("variable-x")!;
    const start = crate.position.x;
    expect(world.interactables[1]?.prompt).toBe("Sigma · Algebra Laboratory");
    controls.setProgress([0, 2, 0]);
    world.update(0.1, 0, 2);
    expect(question.visible).toBe(true);
    expect(output.visible).toBe(false);
    controls.testRun("operasi");
    world.update(1, 0, 2);
    expect(crate.position.x).toBe(start);
    expect(output.geometry.drawRange.count).toBe(5 * 36);
    expect(answer.visible).toBe(false);
    world.update(1, 0, 2);
    expect(output.geometry.drawRange.count).toBe(8 * 36);
    expect(answer.visible).toBe(true);
    expect(lights.geometry.drawRange.count).toBe(2 * 36);
    expect(scene.getObjectByName("forge-check")?.visible).toBe(false);
    world.update(4, 0, 2);
    expect(output.visible).toBe(false);
    controls.testRun("unsur");
    world.update(1, 0, 2);
    expect(output.visible).toBe(false);
    controls.setProgress([0, 5, 0]);
    world.update(7, 0, 2);
    expect(answer.visible).toBe(true);
    expect(lights.geometry.drawRange.count).toBe(5 * 36);
    expect(scene.getObjectByName("forge-wheel")?.rotation.z).toBe(0);
  });

  it("menyeimbangkan Delta hanya saat uji model atau kelima soal dikuasai", () => {
    const scene = new Scene(),
      world = factory(scene),
      controls = world.forge!;
    const panels = scene.getObjectByName("delta-panels") as Mesh;
    const scale = scene.getObjectByName("delta-scale")!;
    controls.setProgress([5, 5, 4]);
    world.update(0.1, 13, 2);
    expect(scale.rotation.z).toBeGreaterThan(0);
    controls.testRun("model");
    world.update(0.5, 13, 2);
    expect(panels.geometry.drawRange.count).toBe(72);
    world.update(1, 13, 2);
    expect(scale.rotation.z).toBe(0);
    world.update(5, 13, 2);
    expect(panels.geometry.drawRange.count).toBe(0);
    controls.setProgress([0, 0, 5]);
    world.update(10, 13, 2);
    expect(panels.geometry.drawRange.count).toBe(180);
    expect(scale.rotation.z).toBe(0);
  });
});

describe("Prism Skylands", () => {
  it("mencapai tiga pos dan puncak tanpa lompat serta kembali dari celah", () => {
    const w = factory(new Scene(), true),
      p = createPlayer(0, 10);
    const go = (x: number, z: number) => {
      for (let i = 0; i < 420 && Math.hypot(p.x - x, p.z - z) > 0.08; i++) {
        updatePlayer(
          p,
          { moveX: (x - p.x) * 3, moveZ: (p.z - z) * 3, jump: false, sprint: false },
          0,
          w.colliders,
          1 / 60,
          w.bound,
        );
        w.prism!.land(p);
      }
      expect(Math.hypot(p.x - x, p.z - z)).toBeLessThan(0.1);
    };
    go(0, 2);
    go(-13, 2);
    go(13, 2);
    go(0, 2);
    go(0, -20.5);
    expect(p.y).toBeCloseTo(4);
    go(0, 2);
    const fall = createPlayer(7, 7);
    w.prism!.land(fall);
    expect([fall.x, fall.z]).toEqual([0, 10]);
    const pad = createPlayer(6.7, 9.4);
    w.prism!.land(pad);
    expect(pad.x).toBe(6.7);
  });
  it("membuka pintasan dari sudut dan memisahkan ketiga proyeksi", () => {
    const scene = new Scene(),
      w = factory(scene, true);
    w.update(1, 0, 10);
    const path = scene.getObjectByName("prism-shortcut")!;
    expect(path.visible).toBe(false);
    w.prism!.project("angle");
    w.update(1, 0, 10);
    expect(scene.getObjectByName("angle-ray")!.rotation.z).toBeCloseTo(Math.PI / 3);
    expect(path.visible).toBe(true);
    expect(scene.getObjectByName("triangle-frame")!.scale.x).toBeCloseTo(2 / 3);
    w.prism!.setMastery([false, true, true]);
    w.update(10, 0, 10);
    expect(scene.getObjectByName("scale-frame")!.scale.x).toBe(1);
    expect(scene.getObjectByName("triangle-frame")!.scale.x).toBe(1);
  });
});
