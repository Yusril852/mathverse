import * as T from "three";
import type { Collider } from "../../engine/collision";
import { type Kit, gold, iron, ink, ivory, steel } from "./kit";

// Bagian air dipisahkan oleh dua penyeberangan datar.
const pools = [
  [-4, 0],
  [4, 12],
  [15, 20],
] as const;
const west = -5,
  east = -1.5,
  mid = (west + east) / 2;
// Proyeksikan siluet statis pada tekstur sekali, tanpa shadow pass per frame.
function paintShade(ctx: CanvasRenderingContext2D, geometry: T.BufferGeometry) {
  const points = geometry.getAttribute("position");
  const index = geometry.index!;
  const projected = new Float32Array(points.count * 2);
  for (let i = 0; i < points.count; i++) {
    projected[i * 2] = points.getX(i) - points.getY(i) * 0.54;
    projected[i * 2 + 1] = points.getZ(i) + points.getY(i) * 0.37;
  }
  ctx.beginPath();
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i) * 2,
      b = index.getX(i + 1) * 2,
      c = index.getX(i + 2) * 2;
    const x = projected[a]!,
      z = projected[a + 1]!;
    if (points.getY(a / 2) < 0 || points.getY(a / 2) > 14 || Math.abs(x) > 26 || Math.abs(z) > 26)
      continue;
    const bx = projected[b]!,
      bz = projected[b + 1]!,
      cx = projected[c]!,
      cz = projected[c + 1]!;
    if ((bx - x) * (cz - z) - (bz - z) * (cx - x) <= 0) continue;
    ctx.moveTo(x, z);
    ctx.lineTo(bx, bz);
    ctx.lineTo(cx, cz);
    ctx.closePath();
  }
  ctx.fillStyle = "#33294c50";
  ctx.fill();
}
function paving(geometry: T.BufferGeometry) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1536;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(32, 32);
  ctx.translate(24, 24);
  ctx.fillStyle = "#bba597";
  ctx.fillRect(-24, -24, 48, 48);
  const tones = ["#f5dabc", "#e9ceb6", "#ebd3ba", "#f3d9c1", "#ebcaae", "#f6ddc6"];
  for (let i = -16; i < 16; i++)
    for (let j = -16; j < 16; j++) {
      const x = i * 1.5,
        z = j * 1.5;
      ctx.fillStyle = tones[Math.abs(i * 73 + j * 29 + i * j * 7) % tones.length]!;
      ctx.fillRect(x + 0.018, z + 0.018, 1.464, 1.464);
      ctx.fillStyle = "#ffffff55";
      ctx.fillRect(x + 0.03, z + 0.025, 1.44, 0.034);
    }
  // Bayangan kanopi dan kaki peralatan menyatu dengan tekstur lantai.
  ctx.fillStyle = "#57425b38";
  ctx.beginPath();
  ctx.moveTo(-22, -10);
  ctx.lineTo(-10, -10);
  ctx.lineTo(-11, -0.45);
  ctx.lineTo(-22, -0.45);
  ctx.fill();
  for (const [x, z, w, d] of [
    [-19, -2.6, 5.6, 1.75],
    [-19, -7, 10, 4],
    [-11.3, -2.4, 2.4, 1.7],
    [-19, -0.4, 10, 0.42],
    [-5.55, -4, 0.58, 24],
    [-5.5, -4.45, 4, 0.45],
    [-20, 5, 4, 2],
  ] as const) {
    ctx.fillRect(x, z, w, d);
  }
  for (const z of [2, 13.5]) {
    const width = z === 2 ? 4 : 3;
    ctx.fillStyle = "#536074";
    ctx.fillRect(west - 0.1, z - width / 2, 3.7, width);
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 2 ? "#a38b7c" : "#c19874";
      ctx.fillRect(west + i * 0.39, z - width / 2, 0.36, width);
    }
  }
  ctx.fillStyle = "#fbb237";
  ctx.fillRect(-12, -0.5, 0.14, 8);
  for (let i = 0; i < 16; i++) ctx.fillRect(-12.44, i * 0.5 - 0.5, 0.36, 0.24);
  paintShade(ctx, geometry);
  for (const [a, b] of pools) ctx.clearRect(west, a, east - west, b - a);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function quay(scene: T.Scene, k: Kit, walls: Collider[]) {
  const { box } = k;
  const water = new T.Mesh(
    new T.PlaneGeometry(3.65, 24.2).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 } },
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;uniform float time;
 void main(){
 vec2 cell=floor(v*vec2(8.,295.));
 float t=sin(time*1.8+cell.y*83.+cell.x*9.)*.5+.5;
 float s=smoothstep(.0,.18,min(v.x,1.-v.x));
 float glint=smoothstep(.93,1.,t)*(.4+.6*sin(cell.y*39.));
 vec3 col=mix(vec3(.006,.21,.24),vec3(.02,.68,.68),s*(.78+.22*t));
 gl_FragColor=vec4(col+glint*.64*vec3(.55,.42,.27),1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  water.position.set(mid, -0.6, 8);
  scene.add(water);
  for (const [a, b] of pools) {
    const length = b - a;
    walls.push({
      kind: "box",
      minX: west - 0.12,
      maxX: east + 0.12,
      minZ: a - 0.1,
      maxZ: b + 0.1,
      top: 6,
    });
    for (const x of [west, east]) {
      box(x, -0.35, (a + b) / 2, 0.35, 1, length, steel);
      box(x, 0.15, (a + b) / 2, 0.38, 0.12, length, ivory);
      box(x, 0.84, (a + b) / 2, 0.105, 0.11, length, gold);
      box(x, 0.46, (a + b) / 2, 0.08, 0.09, length, iron);
      for (let z: number = a; z <= b; z += 2) {
        box(x, 0.53, z, 0.18, 1.06, 0.18, ink);
        if (z === a || z === b || z % 4 === 0) {
          box(x, 1.14, z, 0.28, 0.36, 0.28, "#fff7ab");
          box(x, 1.36, z, 0.36, 0.1, 0.36, gold);
          box(x, 0.94, z, 0.36, 0.1, 0.36, gold);
        }
      }
    }
    for (const z of [a, b]) {
      box(mid, -0.1, z, 3.5, 0.26, 0.2, iron);
      for (const s of [-1, 1]) {
        box(mid + s * 1.25, -0.45, z, 1, 0.64, 0.24, steel);
        box(mid + s * 0.9, -0.31, z, 0.94, 0.19, 0.27, ivory, -s * 0.34);
      }
      box(mid, -0.145, z, 0.96, 0.14, 0.25, ivory);
      box(mid, 0.82, z, 3.5, 0.12, 0.12, gold);
      for (const dx of [-1, 0, 1]) box(mid + dx, 0.42, z, 0.09, 0.85, 0.09, ink);
    }
  }
  const geometry = k.finish(scene, "forge-district").geometry;
  const map = paving(geometry);
  const floor = new T.Mesh(
    new T.PlaneGeometry(48, 48).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map, alphaTest: 0.5 }),
  );
  floor.material.addEventListener("dispose", () => map?.dispose());
  scene.add(floor);
  return (t: number) => {
    water.material.uniforms.time!.value = t;
  };
}
