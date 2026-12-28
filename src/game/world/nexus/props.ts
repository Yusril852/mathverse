import * as T from "three";
import type { Kit } from "../forge/kit";
import type { Collider } from "../../engine/collision";

export const stone = "#f2e2ca",
  stoneDark = "#b2a69d",
  gold = "#f9b932",
  night = "#25334c";

export function block(
  colliders: Collider[],
  x: number,
  z: number,
  w: number,
  d: number,
  top: number,
) {
  colliders.push({
    kind: "box",
    minX: x - w / 2,
    maxX: x + w / 2,
    minZ: z - d / 2,
    maxZ: z + d / 2,
    top,
  });
}

export function planter(
  k: Kit,
  x: number,
  z: number,
  w: number,
  depth: number,
  accent = "#77ad46",
) {
  k.box(x, 0.21, z, w, 0.42, depth, stoneDark);
  k.box(x, 0.43, z, w + 0.16, 0.21, depth + 0.12, stone);
  k.box(x, 0.55, z, w - 0.18, 0.17, depth - 0.18, "#688d43");
  for (let i = 0; i < Math.floor(w * 2); i++) {
    const xx = x - w / 2 + 0.3 + i * 0.5;
    k.box(
      xx,
      0.72 + 0.08 * (i % 3),
      z,
      0.46,
      0.34 + 0.14 * (i % 3),
      depth * 0.63,
      i % 2 ? "#568a38" : "#90ba4b",
    );
    if (i % 2 === 0) k.box(xx, 1.06, z + 0.18, 0.18, 0.19, 0.2, accent);
  }
}

export function lamp(k: Kit, x: number, z: number, y = 0) {
  k.box(x, y + 0.16, z, 0.72, 0.32, 0.72, stoneDark);
  k.box(x, y + 0.56, z, 0.49, 0.48, 0.49, stone);
  k.box(x, y + 1.2, z, 0.22, 1.32, 0.22, night);
  k.box(x, y + 1.85, z, 0.58, 0.18, 0.58, gold);
  k.box(x, y + 2.11, z, 0.4, 0.42, 0.4, "#fff49e");
  k.box(x, y + 2.38, z, 0.56, 0.16, 0.56, gold);
  k.box(x, y + 2.5, z, 0.22, 0.13, 0.22, night);
}

export function trees(
  scene: T.Scene,
  colliders: Collider[],
  sites: readonly (readonly [number, number, number, boolean?])[],
) {
  const parts = (variant: boolean) => {
    const k = new T.Group();
    k.name = variant ? "Pohon berbunga" : "Pohon taman";
    scene.add(k);
    return k;
  };
  for (const variant of [false, true]) {
    const group = parts(variant);
    const list = sites.filter((p) => !!p[3] === variant);
    if (!list.length) continue;
    const leafColors = variant
      ? ["#9053ac", "#bf72d6", "#e5a6ed"]
      : ["#477b31", "#79a642", "#a5c754"];
    const trunks = new T.InstancedMesh(
      new T.BoxGeometry(1, 1, 1),
      new T.MeshLambertMaterial({ color: "#816041" }),
      list.length * 3,
    );
    const leaves = new T.InstancedMesh(
      new T.BoxGeometry(1, 1, 1),
      new T.MeshLambertMaterial({ color: "#ffffff" }),
      list.length * 8,
    );
    const dummy = new T.Object3D(),
      c = new T.Color();
    list.forEach(([x, z, h], i) => {
      block(colliders, x, z, 0.7, 0.7, h);
      const trunkParts = [
        [0, 1.24, 0, 0.57, 2.48, 0.61],
        [-0.61, 1.93, 0, 1.1, 0.34, 0.42],
        [0.58, 2.15, 0.29, 1.16, 0.25, 0.39],
      ];
      const clusters = [
        [0, 2.71, 0, 2.45, 0.83, 2.34],
        [-0.96, 2.91, 0.42, 1.31, 0.76, 1.45],
        [0.86, 3.14, 0.56, 1.42, 0.94, 1.33],
        [0.58, 3.4, -0.86, 1.57, 0.83, 1.42],
        [-0.82, 3.57, -0.67, 1.41, 0.86, 1.32],
        [0.12, 3.94, 0.11, 1.63, 0.75, 1.58],
        [-1.39, 2.49, -0.14, 0.66, 0.39, 0.82],
        [0.71, 4.23, 0.35, 0.84, 0.39, 0.88],
      ];
      const place = (mesh: T.InstancedMesh, index: number, p: number[]) => {
        const [dx, y, dz, w, ht, d] = p as [number, number, number, number, number, number];
        const s = h / 4.43;
        dummy.position.set(x + dx * s, y * s, z + dz * s);
        dummy.scale.set(w * s, ht * s, d * s);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
      };
      trunkParts.forEach((p, j) => place(trunks, i * 3 + j, p));
      clusters.forEach((p, j) => {
        place(leaves, i * 8 + j, p);
        leaves.setColorAt(i * 8 + j, c.set(leafColors[j % 3]!));
      });
    });
    group.add(trunks, leaves);
  }
}

/** Surface dinding 3D memakai atlas kecil dari teks arah, dibuat sekali per nama. */
const labels = new Map<string, T.Texture>();
export function sign(
  scene: T.Object3D,
  label: string,
  x: number,
  y: number,
  z: number,
  width: number,
  color: string,
  rotationY = 0,
) {
  if (typeof document === "undefined") return;
  const key = label + color;
  let map = labels.get(key);
  if (!map) {
    const canvas = document.createElement("canvas");
    canvas.width = 384;
    canvas.height = 80;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#1b293f";
    ctx.fillRect(0, 0, 384, 80);
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 374, 70);
    ctx.fillStyle = "#fff7de";
    ctx.font = "bold 39px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 192, 40, 356);
    map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    labels.set(key, map);
  }
  const board = new T.Mesh(
    new T.PlaneGeometry(width, (width * 80) / 384),
    new T.MeshBasicMaterial({ map }),
  );
  board.position.set(x, y, z);
  board.rotation.y = rotationY;
  scene.add(board);
}
