import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { kit, type Kit, ink, iron, steel, copper, gold, amber, ivory, mint, dark } from "./kit";

function skyline(scene: T.Scene, k: Kit) {
  const { box, beam } = k;
  scene.background = new T.Color("#8edcff");
  scene.fog = new T.Fog("#b8e4ff", 22, 59);
  const sky = new T.Mesh(
    new T.SphereGeometry(105, 16, 10),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying float up;void main(){up=position.y/105.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying float up;void main(){
 gl_FragColor=vec4(mix(vec3(.75,.94,1.),vec3(.095,.46,1.),smoothstep(-.13,.44,up)),1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  sky.renderOrder = -5;
  scene.add(sky);
  for (let i = 0; i < 26; i++) {
    const a = (i * Math.PI) / 13,
      x = Math.sin(a) * 34,
      z = Math.cos(a) * 34,
      h = 4 + ((i * 7) % 8);
    box(x, h / 2 - 2, z, 10, h + 4, 10, "#7599a4");
    box(x, h, z, 10.2, 0.78, 10.2, "#84b749");
    if (i % 2) {
      box(x, h + 1.4, z, 0.73, 3, 0.73, "#85553b");
      box(x, h + 3, z, 3.8, 2.2, 3.6, "#76b53b");
      box(x + 1, h + 4, z, 2.6, 1.6, 2.7, "#a4d83c");
      box(x, 16 + (i % 4), z, 8, 0.85, 2, ivory);
      box(x - 1, 17 + (i % 4), z, 4, 1.4, 2.1, ivory);
    }
  }
  // Gudang dengan gigi atap dan jendela tinggi.
  for (const x of [-18, -12, 6, 12, 18]) {
    const h = x === -12 ? 6 : 8;
    for (let j = 0; j < 4; j++)
      box(x, h + 0.16 + j * 0.32, -17, 5.1 - j * 1.28, 0.34, 4.95, "#ab684d");
    box(x, h / 2, -17, 5.98, h, 5, "#ae7963");
    for (const side of [-1, 1]) {
      box(x + side * 1.5, h + 0.7, -17, 3.55, 0.32, 5.45, "#b64628", -side * 0.46);
      box(x + side * 1.48, h - 1.55, -14.46, 2.5, 1.8, 0.12, "#76b9c5");
      box(x + side * 1.48, h - 1.55, -14.36, 0.14, 1.8, 0.13, iron);
    }
    box(x, h - 1.6, -14.29, 6, 0.13, 0.13, iron);
    box(x, 1.95, -14.4, 4, 3.9, 0.22, iron);
    for (let j = 0; j < 5; j++) box(x, j * 0.72 + 0.32, -14.27, 3.9, 0.11, 0.08, steel);
  }
  // Derek jauh, beban ditahan di luar jalur pemain.
  for (const x of [-11, -10]) box(x, 5, -20, 0.22, 10, 0.3, amber);
  for (let j = 0; j < 7; j++) beam(-11, j * 1.4, -10, j * 1.4 + 1.4, -20, 0.15, gold);
  box(-9, 10.3, -20, 8, 0.38, 0.52, amber);
  box(-10.5, 10.94, -20, 1.5, 1.2, 1.25, iron);
  beam(-10.5, 12.35, -5, 10.42, -20, 0.085, ink);
  box(-10.5, 11.35, -20, 0.14, 2, 0.14, gold);
  box(-6, 9.16, -20, 0.062, 2, 0.08, ink);
  box(-6, 7.9, -20, 1.18, 0.86, 0.96, gold);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const x = side * 24,
        z = j * 6 - 18;
      box(x, 1, z, 3, 2, 6, "#658454");
      box(x, 3, z, 0.75, 3, 0.75, "#795137");
      box(x, 5, z, 4, 2.9, 4, "#5da03a");
      box(x + 0.6, 6.7, z, 3, 1.4, 3, "#87c344");
    }
  }
  for (let i = -3; i <= 3; i++) box(6 * i, 1, 24, 6, 2, 4, "#65a247");
}

export function district(scene: T.Scene, k: Kit) {
  skyline(scene, k);
  const { box, disc, ring, beam } = k;
  const x = -5.46,
    z = -12.38,
    y = 9.1;
  // Siluet bertingkat, plint dan saluran tembaga.
  for (let i = 0; i < 4; i++) {
    const w = 11.4 - i * 2.34,
      h = 5.1 + i * 2.55;
    box(x, h / 2, z - 3 + i * 0.24, w, h, 4, i % 2 ? ink : iron);
    box(x, h, z - 3 + i * 0.24, w + 0.12, 0.33, 4.1, steel);
  }
  for (const s of [-1, 1]) {
    const u = x + s * 4.95;
    box(u, 3.1, z, 0.98, 6.2, 1.1, ink);
    box(u, 3.2, z + 0.6, 0.48, 5, 0.15, "#21cd92");
    box(u, 6.08, z, 1.25, 0.39, 1.28, copper);
    box(u, 7.35, z, 0.44, 2.4, 0.46, copper);
    beam(u, 8.55, u - s * 0.63, 9.18, z, 0.46, copper);
    box(u - s * 1.3, 9.18, z, 1.46, 0.46, 0.46, copper);
    for (const h of [1.1, 5.23, 7.85])
      box(u, h, z, h < 6 ? 1.12 : 0.63, 0.18, h < 6 ? 1.34 : 0.63, gold);
    box(x + s * 2.6, 2, z, 0.85, 4, 0.96, steel);
    box(x + s * 2.6, 2, z + 0.5, 0.23, 3.7, 0.18, mint);
  }
  box(x, 2, z, 3.8, 4.2, 1, ink);
  box(x, 2, z + 0.55, 2.75, 3.66, 0.2, "#137369");
  for (let j = -1; j <= 1; j++) box(x + j * 0.72, 2, z + 0.7, 0.21, 3.18, 0.14, dark);
  disc(x, y, z, 3.97, 0.6, dark, 32);
  disc(x, y, z + 0.35, 3.01, 0.25, "#125957", 32);
  ring(x, y, z + 0.52, 2.72, 0.09, "#22bb97");
  box(x, 12.83, z, 0.48, 1.64, 0.32, mint);
  const gear = kit();
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6;
    gear.box(Math.sin(a) * 3.76, Math.cos(a) * 3.76, 0, 0.8, 0.99, 0.64, gold, -a);
  }
  gear.ring(0, 0, 0.31, 3.68, 0.88, copper);
  gear.ring(0, 0, 0.34, 3.6, 0.79, gold);
  gear.ring(0, 0, 0.35, 3.59, 0.095, "#ffe592");
  const wheel = gear.finish(scene, "forge-wheel", x, y, z + 0.45);
  const core = kit();
  for (const s of [-1, 1]) {
    core.beam(0, 2, 1.73 * s, 1, 0, 0.14, mint);
    core.beam(0, 0, 1.73 * s, 1, 0, 0.14, mint);
    core.beam(0, -2, 1.73 * s, -1, 0, 0.14, mint);
    core.box(1.73 * s, 0, 0, 0.14, 2, 0.14, mint);
  }
  core.box(0, -1, 0, 0.14, 2, 0.14, mint);
  const cube = core.finish(scene, "forge-core", x, y, z + 1);
  // Pendar lembut di inti dan lampu tanpa post-processing.
  const planes = [
    new T.PlaneGeometry(6.2, 6.2).translate(x, y, z + 1.15),
    ...[-11, -14, -17].map((px) => new T.PlaneGeometry(3.6, 2.2).translate(px, 4.57, -1.47)),
  ];
  const halo = new T.Mesh(
    mergeGeometries(planes),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { power: { value: 1 } },
      vertexShader: `varying vec2 p;varying float core;
    void main(){p=uv*2.-1.;core=step(6.,position.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 p;varying float core;uniform float power;
    void main(){float strength=pow(max(0.,1.-length(p)),2.);
    gl_FragColor=vec4(mix(vec3(1.,.56,.09),vec3(.0,1.,.56)*power,core),.42*strength);}`,
    }),
  );
  scene.add(halo);
  planes.forEach((g) => g.dispose());
  // Tiga jalur daya terpisah. Lampu bergerak hanya untuk pos tuntas.
  const lines = [-1, 0, 1].map((i) => {
    const wire = kit();
    wire.box(0, 0, 0, 0.11, 0.11, 5, mint);
    const strip = wire.finish(scene, "power-line", x + i * 0.72, 1.97, z + 0.8);
    strip.rotation.x = Math.PI / 2;
    return strip;
  });
  return (t: number, counts: readonly number[] | null) => {
    const online = counts?.length === 3 && counts.every((n) => n === 5);
    wheel.rotation.z = online ? t * 0.19 : 0;
    halo.material.uniforms.power!.value = online ? 2.5 : 1;
    cube.material.color.setScalar(online ? 3 : 1.62);
    lines.forEach((line, i) => {
      line.visible = counts?.[i] === 5;
      line.scale.z = 0.68 + 0.04 * Math.sin(t * 4);
    });
  };
}
