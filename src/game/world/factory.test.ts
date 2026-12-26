import { type Mesh, Scene } from "three";
import { describe, expect, it } from "vitest";
import { findInteractable } from "../interaction";
import { factory } from "./factory";

describe("pos kerajaan", () => {
  it.each([
    [false, false, [-13, 0, 13], 19],
    [true, false, [-13, 0, 13], 17],
    [false, true, [-16.5, -5.5, 5.5, 16.5], 35],
  ] as const)(
    "menjaga pemicu dan collider (geometri %s, statistika %s)",
    (geo, stat, xs, total) => {
      const scene = new Scene();
      const world = factory(scene, geo, stat);
      expect(world.spawn).toEqual({ x: stat ? -5.5 : 0, z: 10, rotY: Math.PI });
      expect(world.bound).toBe(22);
      expect(world.colliders).toHaveLength(total);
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
      expect(scene.getObjectByName("variable-x") !== undefined).toBe(!geo && !stat);
    },
  );

  it("blok turun saat dilintasi tanpa memindahkan Vara atau mengubah jalur", () => {
    const scene = new Scene();
    const world = factory(scene);
    expect(world.interactables[0]?.prompt).toBe("Vara · Variable Factory");
    expect(world.colliders).toContainEqual({
      kind: "box",
      minX: -15.5,
      maxX: -10.5,
      minZ: -7,
      maxZ: -5,
      top: 3,
    });
    const cube = scene.getObjectByName("variable-x") as Mesh;
    world.update(0.05, cube.position.x, cube.position.z);
    expect(cube.scale.y).toBeLessThan(0.05);
    world.update(0.05, -13, 3);
    expect(cube.scale.y).toBe(1);
    expect(scene.getObjectByName("variable-y")?.scale.y).toBe(1);
  });
});
