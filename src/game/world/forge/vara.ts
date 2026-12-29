import * as T from "three";
import { kit, ink, iron, dark, steel, ivory, amber, gold, mint, copper } from "./kit";

export function technician(scene: T.Scene) {
  const root = new T.Group();
  root.name = "Vara";
  root.position.set(-13, 0, 1);
  scene.add(root);
  const body = kit(),
    head = kit(),
    arm = kit(),
    eyes = kit();
  const shade = kit();
  shade.part(
    new T.CircleGeometry(1, 16).rotateX(-Math.PI / 2).scale(0.98, 1, 0.56),
    "#957865",
    -0.15,
    0.026,
    0,
  );
  shade.finish(root, "vara-contact");
  for (const s of [-1, 1]) {
    body.box(s * 0.32, 0.37, 0, 0.29, 0.51, 0.32, iron);
    body.box(s * 0.32, 0.15, 0.05, 0.49, 0.29, 0.65, ivory);
    body.box(s * 0.32, 0.074, 0.05, 0.5, 0.13, 0.67, ink);
    body.box(s * 0.32, 0.4, 0.18, 0.25, 0.16, 0.1, gold);
    body.box(s * 0.41, 0.82, 0, 0.18, 0.22, 0.66, amber);
    body.box(s * 0.41, 0.85, 0.35, 0.11, 0.18, 0.09, gold);
    body.box(s * 0.61, 1.16, 0, 0.28, 0.31, 0.44, ivory);
    body.disc(s * 0.61, 1.16, 0.25, 0.17, 0.08, copper, 8);
    body.box(s * 0.32, 0.51, 0.2, 0.3, 0.12, 0.1, steel);
    head.box(s * 0.64, 0, 0, 0.14, 0.41, 0.44, amber);
    head.box(s * 0.71, 0, 0, 0.07, 0.27, 0.29, ink);
    head.box(s * 0.45, 0.41, 0, 0.18, 0.18, 0.78, gold);
    eyes.box(s * 0.245, 0, 0, 0.115, 0.164, 0.04, mint);
    head.box(s * 0.16, -0.096, 0.49, 0.06, 0.067, 0.04, mint);
  }
  body.box(0, 0.93, 0, 0.85, 0.81, 0.59, ivory);
  body.box(0, 0.72, 0, 0.94, 0.19, 0.63, ink);
  body.box(0, 0.72, 0.35, 0.27, 0.19, 0.12, gold);
  body.box(0, 1.13, 0.32, 0.32, 0.15, 0.08, iron);
  body.box(0, 1.13, 0.37, 0.23, 0.08, 0.05, mint);
  body.box(-0.67, 0.94, 0.03, 0.23, 0.39, 0.27, steel, -0.21);
  body.box(-0.69, 0.73, 0.13, 0.27, 0.32, 0.29, ink);
  body.box(0, 1.37, 0, 0.52, 0.26, 0.49, steel);
  body.box(0, 0.97, -0.32, 0.62, 0.39, 0.15, iron);
  for (const x of [-0.17, 0, 0.17]) body.box(x, 0.99, -0.407, 0.077, 0.19, 0.035, amber);
  body.finish(root, "vara-suit");
  head.box(0, 0, 0, 1.21, 0.87, 0.84, ivory);
  head.box(0, 0, 0.43, 1.05, 0.62, 0.09, dark);
  head.box(0, -0.14, 0.49, 0.29, 0.06, 0.05, mint);
  head.box(0, 0.37, 0.04, 1.42, 0.14, 1.13, amber);
  head.box(0, 0.52, -0.02, 0.92, 0.24, 0.8, gold);
  head.box(0, 0.58, 0, 0.21, 0.2, 0.86, amber);
  head.box(0, 0.48, 0.49, 0.34, 0.27, 0.18, iron);
  head.box(0, 0.48, 0.6, 0.23, 0.16, 0.07, "#fffbd5");
  const helmet = head.finish(root, "vara-helmet", 0, 1.85, 0);
  const blink = eyes.finish(helmet, "vara-eyes", 0, 0.022, 0.49);
  arm.box(0.16, -0.16, 0.06, 0.24, 0.51, 0.29, ivory, 0.72);
  arm.box(0.32, -0.28, 0.18, 0.33, 0.31, 0.32, ink);
  arm.box(0.36, -0.06, 0.26, 0.11, 0.87, 0.14, steel, -0.17);
  arm.box(0.46, 0.41, 0.26, 0.34, 0.14, 0.15, steel, -0.17);
  for (const s of [-1, 1]) arm.box(0.49 + 0.16 * s, 0.54, 0.26, 0.115, 0.24, 0.15, steel, -0.17);
  const hand = arm.finish(root, "vara-spanner", 0.59, 1.15, 0);
  const mark = kit();
  mark.box(0, 0.1, 0, 0.18, 0.44, 0.14, "#ffda30");
  mark.box(0, -0.27, 0, 0.18, 0.17, 0.14, gold);
  const alert = mark.finish(root, "vara-alert", 0.04, 3.18, 0.07);
  root.rotation.y = 0.43;
  return (dt: number, t: number, px: number, pz: number, success: boolean) => {
    const near = Math.hypot(px + 13, pz - 1) < 5.3;
    const target = near ? Math.atan2(px + 13, pz - 1) : 0.42;
    const delta = target - root.rotation.y;
    root.rotation.y += Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, dt * 5);
    const idle = Math.sin(t * Math.PI * 0.5);
    blink.scale.y = t % 4 > 3.84 ? 0.13 : success ? 0.49 : 1;
    helmet.rotation.z = success ? -0.14 : idle * 0.085;
    helmet.position.y = 1.85 + 0.022 * idle;
    hand.rotation.z = success ? 1.03 + 0.24 * idle : near ? 0.46 + 0.1 * idle : 0.18 + 0.28 * idle;
    alert.position.y = 3.18 + 0.075 * idle;
    alert.visible = !success;
  };
}
