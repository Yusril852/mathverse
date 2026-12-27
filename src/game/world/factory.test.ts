import { type Mesh, Scene } from "three";
import { describe, expect, it } from "vitest";

import { factory } from "./factory";

describe("pos kerajaan", () => {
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
