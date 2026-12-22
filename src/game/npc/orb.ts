import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { QualityLevel } from "@/config/quality";
import { glowTexture, glyphTexture } from "@/game/world/textures";

export const ORB = {
  hover: 3.9,
  hoverNear: 2.9,
  nearDist: 5,
} as const;

export interface GuardianOrb {
  object: THREE.Group;
  update: (dt: number, t: number, px: number, pz: number) => void;
  setQuality: (q: QualityLevel) => void;
  /** Dipanggil saat pemain menyapa: ikon melayang meredup. */
  greet: () => void;
}

const angleDelta = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

/** Math Guardian: orb low-poly melayang dengan mata, dua cincin, pendar, dan lingkaran cahaya di lantai. */
export function buildGuardianOrb(x: number, z: number): GuardianOrb {
  const root = new THREE.Group();
  root.position.set(x, 0, z);
  const hover = new THREE.Group();
  hover.position.y = ORB.hover;
  root.add(hover);

  // Badan + mata digabung (satu draw call) lewat warna per titik.
  const color = new THREE.Color();
  const tint = (g: THREE.BufferGeometry, c: string) => {
    const n = g.getAttribute("position").count;
    const arr = new Float32Array(n * 3);
    color.set(c);
    for (let i = 0; i < n; i++) color.toArray(arr, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    return g;
  };
  const eye = (ex: number) =>
    tint(new THREE.BoxGeometry(0.17, 0.26, 0.08).translate(ex, 0.08, 0.78), "#0a1230");
  const bodyGeo = mergeGeometries([
    tint(new THREE.IcosahedronGeometry(0.8, 0).toNonIndexed(), "#22d3ee"),
    eye(-0.28).toNonIndexed(),
    eye(0.28).toNonIndexed(),
  ]) as THREE.BufferGeometry;
  const body = new THREE.Mesh(
    bodyGeo,
    new THREE.MeshLambertMaterial({ vertexColors: true, emissive: "#0b4a5a", flatShading: true }),
  );
  hover.add(body);

  // Dua cincin tipis bertilt berbeda, digabung agar berputar bersama.
  const ringGeo = mergeGeometries([
    new THREE.TorusGeometry(1.25, 0.035, 6, 32).rotateX(Math.PI / 2.4),
    new THREE.TorusGeometry(1.6, 0.03, 6, 36).rotateZ(Math.PI / 2.2).rotateX(0.5),
  ]) as THREE.BufferGeometry;
  const rings = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: "#fef3c7" }));
  hover.add(rings);

  // Pendar palsu (sprite additive), tanpa post-processing.
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color: "#22d3ee",
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
    }),
  );
  glow.scale.setScalar(4.4);
  hover.add(glow);

  const iconMat = new THREE.SpriteMaterial({
    map: glyphTexture("!", "#fde68a"),
    transparent: true,
    depthWrite: false,
  });
  const icon = new THREE.Sprite(iconMat);
  icon.scale.setScalar(0.9);
  hover.add(icon);

  // Lingkaran cahaya berdenyut di lantai.
  const floor = new THREE.Mesh(
    new THREE.RingGeometry(1.0, 1.4, 40).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: "#22d3ee",
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    }),
  );
  floor.position.y = 0.07;
  root.add(floor);

  // Kerucut cahaya hanya untuk medium dan high.
  const coneMat = new THREE.MeshBasicMaterial({
    color: "#22d3ee",
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    opacity: 0.09,
  });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.7, ORB.hover, 20, 1, true), coneMat);
  cone.position.y = ORB.hover / 2;
  root.add(cone);

  let greeted = false;
  let spin = 0.9;
  let hoverY: number = ORB.hover;
  let coneOpacity = 0.09;
  let iconOpacity = 1;

  return {
    object: root,
    setQuality: (q) => {
      cone.visible = q !== "low";
    },
    greet: () => {
      greeted = true;
    },
    update: (dt, t, px, pz) => {
      const dx = px - x;
      const dz = pz - z;
      const near = Math.hypot(dx, dz) < ORB.nearDist;
      const k = Math.min(1, dt * 3);
      hoverY += ((near ? ORB.hoverNear : ORB.hover) - hoverY) * k;
      hover.position.y = hoverY + Math.sin(t * 1.5) * 0.15;
      cone.position.y = hover.position.y / 2;
      cone.scale.y = hover.position.y / ORB.hover;

      spin += ((near ? 2.4 : 0.9) - spin) * k;
      rings.rotation.y += dt * spin;
      if (near) body.rotation.y += angleDelta(body.rotation.y, Math.atan2(dx, dz)) * k;
      else body.rotation.y += dt * 0.3;

      coneOpacity += ((near ? 0.03 : 0.09) - coneOpacity) * k;
      coneMat.opacity = coneOpacity;

      const pulse = Math.sin(t * 2.4);
      floor.scale.setScalar(1 + 0.15 * pulse);
      (floor.material as THREE.MeshBasicMaterial).opacity = 0.4 + 0.2 * pulse;

      icon.position.y = 1.45 + Math.sin(t * 2.2) * 0.12;
      iconOpacity += ((greeted ? 0.3 : 1) - iconOpacity) * k;
      iconMat.opacity = iconOpacity;
    },
  };
}
