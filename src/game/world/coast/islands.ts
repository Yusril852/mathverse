import * as T from "three";
import type { WorldData } from "../hubWorld";
import { dataSites } from "@/learning/statistics/bank";
import { kit, type Kit } from "../forge/kit";
import type { XY } from "../forge/plan";
import {
  roads,
  gate,
  hub,
  stops,
  heights,
  spans,
  radius,
  surface,
  notes,
  discoveries,
} from "./plan";
import {
  palm,
  lamp,
  mast,
  boat,
  beacon,
  lab,
  bars,
  landmark,
  person,
  white,
  navy,
  blue,
  gold,
  coral,
  lime,
  glass,
  wood,
  sand,
} from "./models";

function pier(k: Kit, s: (typeof spans)[number]) {
  const { a, ux, uz, start, end, y, rise, width: w, i } = s;
  const len = end - start,
    hyp = Math.hypot(len, rise),
    angle = Math.atan2(rise, len);
  const deck = (
    t: number,
    v: number,
    d: number,
    l: number,
    h: number,
    b: number,
    c: string,
    slope = false,
  ) =>
    k.box(
      a[0] + ux * (start + t) - uz * d,
      y + (rise * t) / len + v,
      a[1] + uz * (start + t) + ux * d,
      l,
      h,
      b,
      c,
      slope ? angle : 0,
      -Math.atan2(uz, ux),
    );
  const n = Math.ceil(len / 1.43);
  deck(len / 2, -0.45, 0, hyp, 0.72, w * 2, navy, true);
  for (let j = 0; j < n; j++)
    deck(
      ((j + 0.5) * len) / n,
      -0.12,
      0,
      hyp / n - 0.015,
      0.24,
      w * 2,
      i >= 5 ? (j % 2 ? wood : "#d99862") : j % 3 ? "#dacabe" : "#cfbfb8",
      true,
    );
  for (const side of [-1, 1]) {
    deck(len / 2, 0.05, side * w, hyp, 0.18, 0.29, white, true);
    deck(len / 2, 0.85, side * w, hyp, 0.14, 0.16, i < 5 ? gold : wood, true);
    const count = Math.ceil(len / 4);
    for (let j = 0; j <= count; j++) {
      const t = (j * len) / count,
        h = y + (rise * t) / len + 2.55;
      deck(t, 1 - h / 2, side * w, 0.37, h, 0.4, navy);
      deck(t, 1, side * w, 0.48, 0.14, 0.5, white);
      if (!j || j === count) deck(t, 1.28, side * w, 0.44, 0.46, 0.44, "#ffef79");
    }
  }
}
function ground(k: Kit, x: number, y: number, z: number, r: number, c: string) {
  k.part(
    new T.CylinderGeometry(r + 0.48, r + 1.4, y + 1.34, 24),
    y > 4 ? "#7f91a2" : sand,
    x,
    (y - 1.34) / 2 - 0.32,
    z,
  );
  k.part(new T.CylinderGeometry(r + 0.28, r + 0.28, 0.6, 32), c, x, y - 0.3, z);
  k.part(new T.CylinderGeometry(r * 0.81, r * 0.81, 0.12, 32), "#c6b8ab", x, y - 0.056, z);
}
export function coast(scene: T.Scene): WorldData {
  const colliders: WorldData["colliders"] = [];
  const zones = new Map<string, Kit>();
  function zone(x: number, z: number) {
    const id = Math.floor(x / 34) + "-" + Math.floor(z / 34);
    if (!zones.has(id)) zones.set(id, kit());
    return zones.get(id)!;
  }
  const ocean = new T.Mesh(
    new T.PlaneGeometry(430, 430),
    new T.MeshBasicMaterial({ color: "#08b9cd" }),
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -1.09;
  scene.add(ocean);
  const vessel = kit();
  boat(vessel, 0, 0);
  const shipment = vessel.finish(scene, "Pengangkut Komponen Nexus", gate[0] - 71, 0, gate[1] - 82);
  shipment.visible = false;
  const sky = new T.Mesh(
    new T.SphereGeometry(149, 24, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        "varying float h;void main(){h=position.y/149.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying float h;void main(){
 gl_FragColor=vec4(mix(vec3(.74,.95,1.),vec3(.068,.41,1.),smoothstep(-.08,.42,h)),1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  sky.renderOrder = -3;
  scene.add(sky);
  for (let i = 0; i < 42; i++) {
    const a = (i * 2 * Math.PI) / 42,
      x = 90 + 113 * Math.sin(a),
      z = 90 + 113 * Math.cos(a),
      h = (i * 17) % 9;
    const k = zone(x, z);
    ground(k, x, h, z, 7, lime);
    palm(k, x, h, z, 4 + (i % 4));
    k.box(x, h + 12, z, 12, 0.93, 4, white);
    k.box(x + 2, h + 13, z, 5, 1.3, 4, white);
  }
  for (let j = 0; j < 750; j++) {
    const x = ((j * 73.71) % 194) - 7,
      z = ((j * 319.481) % 198) - 9;
    zone(x, z).box(
      x,
      -1.086,
      z,
      0.7 + (j % 5),
      0.025,
      0.16 + (j % 3) * 0.13,
      j % 3 ? "#32d4dd" : "#81eeef",
    );
  }
  for (const s of spans) pier(zone((s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2), s);
  const researchMarkers: T.Object3D[][] = [];
  const people: ReturnType<typeof person>[] = [];
  const flags: T.Mesh[] = [];
  const instruments = new Map<number, T.Mesh>();
  const readings = new Set<string>();
  const solid = (x: number, z: number, r: number, top = 4) =>
    colliders.push({ kind: "circle", x: x - 90, z: z - 90, r, top });
  for (const [p, y] of heights) {
    const [x, z] = p,
      k = zone(x, z),
      r = radius(p);
    ground(k, x, y, z, r, p === gate || p === hub ? "#c1c2c1" : lime);
    const neighbors = spans
      .filter((s) => s.a === p || s.b === p)
      .map((s) => (s.a === p ? s.b : s.a));
    const directions = Array.from({ length: 16 }, (_, n) => (n * Math.PI) / 8).filter((a) =>
      neighbors.every((q) => Math.cos(a - Math.atan2(q[1] - z, q[0] - x)) < 0.48),
    );
    const index = stops.indexOf(p) - 1;
    if (index >= 0) {
      const site = dataSites[index]!;
      const ax = x + (index === 0 ? -5 : index === 3 ? 5 : 0),
        az = z - (index === 2 ? 9 : 7);
      landmark(k, index, ax, y, az);
      researchMarkers[index] = Array.from({ length: index < 2 ? 2 : 1 }, (_, segment) => {
        const indicator = kit();
        indicator.box(0, 0.15, 0, 0.8, 0.8, 0.43, site.color, Math.PI / 4);
        indicator.box(0, -0.37, 0, 0.94, 0.105, 0.47, white);
        const panel = indicator.finish(
          scene,
          site.code + "-restored-" + segment,
          ax - 91.1 + 2.2 * segment,
          y + 3.38,
          az - 84.7,
        );
        panel.visible = false;
        return panel;
      });
      ground(k, ax, y - 0.04, az, 7, lime);
      colliders.push({
        kind: "box",
        minX: ax - 95.8,
        maxX: ax - 84.2,
        minZ: az - 95,
        maxZ: az - 90 + (index === 2 ? 5.8 : index === 1 ? 2 : 3),
        top: 10,
      });
      people.push(person(scene, site.npc, index, x - 2.15, y, z));
      solid(x - 2.15, z, 0.62, 3);
      for (const d of [-1, 1]) {
        mast(k, x + d * 4.7, y, z + 0.7);
        palm(k, x + d * 7, y, z - 2, 5);
        lamp(k, x + d * 3.9, y, z + 2);
      }
      continue;
    }
    if (p === gate) continue;
    const a = p === roads[0]![1] ? Math.PI : (directions[0] ?? 0),
      dx = Math.cos(a),
      dz = Math.sin(a);
    const b = x + dx * 3.95,
      c = z + dz * 3.95,
      n = discoveries.indexOf(p);
    if (n >= 0) {
      const [, , name, text, category] = notes[n]!;
      if (n === 7 || n === 10 || n === 18 || n === 16) {
        const instrument = kit();
        k.box(b, y + 0.96, c, 0.4, 1.92, 0.42, navy);
        k.box(b, y + 0.21, c, 1.5, 0.42, 1.5, white);
        if (n === 7 || n === 16) {
          instrument.box(0, 0.24, 0, 2.05, 0.51, 0.51, white, 0.34);
          instrument.box(0.89, 0.56, 0, 0.53, 0.77, 0.77, blue, 0.34);
          instrument.box(1.21, 0.66, 0, 0.15, 0.63, 0.63, glass, 0.34);
          instrument.box(-1.1, -0.15, 0, 0.41, 0.34, 0.34, navy, 0.34);
        } else {
          instrument.disc(0, 0.45, 0, 1.19, 0.46, white);
          instrument.disc(0, 0.45, 0.24, 0.96, 0.09, blue);
          instrument.box(0, 0.45, 0.72, 0.14, 0.14, 1.25, gold);
          instrument.box(0, 0.45, 1.33, 0.32, 0.32, 0.27, glass);
        }
        instruments.set(n, instrument.finish(scene, "scope-" + n, b - 90, y + 1.98, c - 90));
      } else if (text.includes(" · ") && !text.startsWith("Radar") && !text.startsWith("Arsip")) {
        people.push(person(scene, name, 4 + (n % 2), b, y, c));
      } else {
        k.box(b, y + 0.31, c, 1.6, 0.62, 1.55, navy);
        k.box(b, y + 1.04, c, 1.36, 1.13, 1.35, blue);
        k.box(b, y + 1.15, c, 1.46, 0.25, 1.45, white);
        k.box(b, y + 1.89, c, 0.23, 0.94, 0.23, navy);
        k.box(b, y + 2.24, c, 0.83, 0.53, 0.83, category === undefined ? glass : gold);
      }
      solid(b, c, 0.73);
      const f = kit();
      f.box(0, 0, 0, 0.62, 0.62, 0.62, category === undefined ? glass : gold, Math.PI / 4);
      flags[n] = f.finish(scene, "signal-" + n, b - 90, y + 3.99, c - 90);
    }
    if (p === hub) {
      for (const sign of [-1, 1]) mast(k, x + sign * 5, y, z + 3);
      continue;
    }
    if (n === 0) continue;
    const u = x + dx * 10,
      v = z + dz * 10;
    if (
      spans.some(({ a, ux, uz, start, end, width }) => {
        const t = Math.min(end, Math.max(start, (u - a[0]) * ux + (v - a[1]) * uz));
        return Math.hypot(a[0] + t * ux - u, a[1] + t * uz - v) < width + 5.4;
      })
    )
      continue;
    ground(k, u, y - 0.2, v, 4.8, lime);
    if (n === 17) {
      beacon(k, u, y - 0.2, v);
      const beam = kit();
      beam.box(0, 0, 0, 10, 0.55, 0.56, "#ffff99");
      instruments.set(n, beam.finish(scene, "beacon", u - 90, y + 11.8, v - 90));
      instruments.get(n)!.visible = false;
    } else if (n === 1 || n === 4 || n === 9 || n === 12) {
      lab(k, u, y - 0.2, v, n % 2 ? gold : coral, 7);
      for (let j = -3; j <= 3; j++)
        k.box(u + j, y + 2.34, v + 3.36, 1, 0.3, 2, j % 2 ? white : coral);
    } else if (n === 11) boat(k, u, v + 7);
    else if (n === 15 || n === 7 || n === 16) {
      for (let j = 0; j < 9; j++) {
        const h = 1 + (j % 3) * 0.6;
        k.box(
          u + ((j % 3) - 1) * 1.68,
          y + h / 2,
          v + Math.floor(j / 3) - 1,
          0.74,
          h,
          0.78,
          [coral, gold, glass][j % 3]!,
        );
      }
    } else {
      for (let j = 0; j < 3; j++)
        palm(k, u + j * 2 - 2, y - 0.2, v + (j % 2) * 2 - 1, 3 + ((j + n + 4) % 4));
      if (n === 6 || n === 13) bars(k, u, y - 0.2, v + 2.5, 0.68);
    }
    if (n === -1) lamp(k, b, y, c);
  }
  const port = zone(...gate);
  for (let i = -4; i <= 4; i++)
    for (let j = -4; j <= 4; j++) {
      if (Math.hypot(i, j) > 4.6) continue;
      port.box(
        89 + i * 1.7,
        -0.04,
        167 + j * 1.7,
        1.675,
        0.11,
        1.675,
        (i + j) % 3 ? "#decfc3" : "#cfbfb5",
      );
    }
  for (let i = 0; i < 17; i++) {
    const x = 12 + ((i * 31) % 166),
      z = 23 + ((i * 41) % 119);
    const k = zone(x, z);
    k.box(x, 13 + (i % 8), z, 9, 0.85, 3.2, white);
    k.box(x - 1, 13.82 + (i % 8), z, 4, 0.91, 2.62, white);
  }

  // Southern quay, harbour lab and moored survey vessel.
  ground(port, 81, 1, 147, 7.6, lime);
  lab(port, 81, 1, 146, blue, 11);
  bars(port, 81, 6.46, 146, 1.05);
  palm(port, 75, 1, 149, 5);
  palm(port, 87, 1, 149, 4);
  boat(port, 81, 156);
  ground(port, 110, 0.5, 136, 6, lime);
  beacon(port, 110, 0.5, 136);
  palm(port, 106, 0.5, 137, 5);
  for (const s of [-1, 1]) {
    const x = 89 + s * 6;
    mast(port, x, 0, 166);
    palm(port, x + s * 1.65, 0, 168, 4.6);
    port.box(x, 0.34, 165, 2.34, 0.68, 2.5, white);
    port.box(x, 0.76, 165, 2.3, 0.23, 2.46, lime);
    for (let j = -1; j <= 1; j++)
      port.box(x + j * 0.54, 1.14, 165, 0.41, 0.61, 0.42, j ? coral : gold);
    solid(x, 165, 1.2);
    lamp(port, s === 1 ? 91 : 84, 0, 161);
  }
  const batches = Array.from(zones, ([id, k]) => k.finish(scene, "bay-" + id, -90, 0, -90));
  const interactables: WorldData["interactables"] = dataSites.map(({ npc, name }, i) => ({
    id: String(i),
    x: stops[i + 1]![0] - 90,
    z: stops[i + 1]![1] - 90,
    range: 4,
    prompt: npc + " · " + name,
    action: { type: "guardian" },
  }));
  discoveries.forEach(([x, z], i) =>
    interactables.push({
      id: "coast-" + i,
      x: x - 90,
      z: z - 90,
      range: 4.85,
      prompt: notes[i]![2],
      action: { type: "message", text: notes[i]![3] },
    }),
  );
  let safe: XY = gate,
    lastY = 0,
    t = 0;
  const reduced =
    typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  return {
    spawn: { x: gate[0] - 90, z: gate[1] - 90, rotY: Math.PI },
    colliders,
    interactables,
    bound: Math.hypot(90, 90),
    coast: {
      land(p) {
        const point: XY = [p.x + 90, p.z + 90],
          floor = surface(point);
        if (floor) {
          if (floor.safe && p.grounded) safe = point;
          return (lastY = floor.y);
        }
        if (p.grounded) {
          Object.assign(p, { x: safe[0] - 90, z: safe[1] - 90, vx: 0, vz: 0, vy: 0, y: 0 });
          lastY = surface(safe)!.y;
        }
        return lastY;
      },
    },
    setNexus(stage) {
      shipment.visible = stage === 3;
    },
    setResearch(completed) {
      let i = 0;
      for (const markers of researchMarkers)
        for (const marker of markers) marker.visible = completed[i++] === true;
    },
    setQuality(q) {
      scene.fog = new T.Fog("#ade5ff", 31, q === "low" ? 76 : 103);
    },
    onInteract(id) {
      if (!id.startsWith("coast-")) return;
      readings.add(id);
      const i = Number(id.slice(6));
      flags[i]!.visible = false;
      const prop = instruments.get(i);
      if (prop) {
        prop.visible = true;
        prop.rotation.y += Math.PI / 3;
      }
    },
    update(dt, x, z) {
      if (!reduced) t += dt;
      sky.position.set(x, lastY, z);
      if (shipment.visible && !reduced) {
        const phase = t * 0.17;
        shipment.position.x = gate[0] - 71 + 8 * Math.cos(phase);
        shipment.position.y = Math.sin(t * 1.45) * 0.13;
        shipment.position.z = gate[1] - 82 + 3 * Math.sin(phase);
        shipment.rotation.y = Math.atan2(-3 * Math.cos(phase), -8 * Math.sin(phase));
      }
      for (const b of batches) {
        if (!b.geometry.boundingSphere) b.geometry.computeBoundingSphere();
        const s = b.geometry.boundingSphere!;
        b.visible =
          Math.hypot(x + 90 - s.center.x, z + 90 - s.center.z) <
          (scene.fog instanceof T.Fog ? scene.fog.far : 100) + s.radius;
      }
      for (const update of people) update(t, x, z);
      for (const f of flags) f.rotation.y = t;
      for (const [id, prop] of instruments) {
        if (!reduced && readings.has("coast-" + id) && (id === 10 || id === 17 || id === 18))
          prop.rotation.y += dt;
      }
    },
  };
}
