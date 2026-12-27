import { describe, it, expect } from "vitest";
import { Scene } from "three";
import { factory } from "../factory";
import { createPlayer, updatePlayer } from "../../engine/player";
import { TouchInput } from "../../controls/touch";
import { findInteractable } from "../../interaction";
import { roads, sites, gate, discoveries, directions, type XY } from "./plan";
import { onRoad } from "./city";
import { stations } from "@/learning/algebra/mission";

describe("Equation Forge", () => {
  const world = factory(new Scene());
  it("preserves all bindings at the new anchors", () => {
    expect(world.spawn).toMatchObject({ x: 0, z: 78 });
    expect(findInteractable(0, 78, world.interactables)).toBeNull();
    expect(world.bound).toBeGreaterThan(120);
    sites.forEach(([x, z], i) => {
      expect(findInteractable(x - 90, z - 90, world.interactables)).toMatchObject({
        id: String(i),
        prompt: stations[i]!.npc + " · " + stations[i]!.name,
        range: 4,
        action: { type: "guardian" },
      });
    });
    expect(directions(gate, sites[0]!).remaining).toBe(168);
    for (const [x, z] of discoveries) expect(onRoad(x, z)).toBe(true);
  });
  it("keeps local machinery, inspection lights and channel boundaries solid", () => {
    expect(world.colliders).toContainEqual({
      kind: "box",
      minX: -70.5,
      maxX: -65.5,
      minZ: 21,
      maxZ: 23,
      top: 3,
    });
    expect(world.interactables.filter((it) => it.action.type === "message")).toHaveLength(16);
    const player = createPlayer(0, 66);
    for (let n = 0; n < 100; n++)
      updatePlayer(
        player,
        { moveX: 1, moveZ: 0, jump: n === 1, sprint: true },
        0,
        world.colliders,
        1 / 60,
        world.bound,
      );
    expect(player.x).toBeLessThan(4);
    expect(directions(gate, sites[2]!).remaining).toBe(177);
    expect(directions(sites[0]!, sites[1]!).remaining).toBe(316);
    expect(directions(sites[1]!, sites[2]!).remaining).toBe(349);
  });
  it("walks from the gate through each district with full joystick input, without jumping", () => {
    const touch = new TouchInput();
    const p = createPlayer(0, 78);
    function walk(route: XY[], fps: number) {
      let frames = 0;
      for (const [x, z] of route.slice(1)) {
        touch.startStick(1, 100, 100);
        for (let i = 0; i < fps * 20; i++) {
          const dx = x - 90 - p.x,
            dz = z - 90 - p.z,
            d = Math.hypot(dx, dz);
          if (d < 0.34) break;
          touch.move(1, 100 + (dx / d) * 75, 100 + (dz / d) * 75);
          updatePlayer(
            p,
            { ...touch.read(), jump: false },
            0,
            world.colliders,
            1 / fps,
            world.bound,
          );
          frames++;
          if (!onRoad(p.x + 90, p.z + 90)) throw Error("out of bounds " + [p.x, p.z]);
          if (i === fps * 20 - 1)
            throw Error("blocked at " + [p.x + 90, p.z + 90] + " towards " + [x, z]);
        }
        touch.end(1);
      }
      return frames / fps;
    }
    for (const fps of [30, 45, 60]) {
      const times: number[] = [];
      let tour = 0;
      for (const i of [0, 1, 2, 3]) {
        const duration = walk(roads[i]!, fps);
        times.push(duration);
        tour += duration;
        if (i < 3) {
          expect(findInteractable(p.x, p.z, world.interactables)?.id).toBe(String(i));
          const branch = roads[i + 4]!;
          tour += walk(branch, fps) + walk([...branch].reverse(), fps);
        }
      }
      expect(tour).toBeGreaterThan(300);
      expect(tour).toBeLessThan(480);
      for (const t of [times[1]!, times[2]!, times[0]! + times[3]!]) {
        expect(t).toBeGreaterThan(45);
        expect(t).toBeLessThan(75);
      }
      for (const i of [3, 2, 1, 0]) {
        const reverse = walk([...roads[i]!].reverse(), fps);
        expect(Math.abs(reverse - times[i]!)).toBeLessThan(1);
      }
    }
  });
});
