import * as THREE from "three";

function block(w: number, h: number, d: number, color: string, x: number, y: number, z: number) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshLambertMaterial({ color }),
  );
  m.position.set(x, y, z);
  return m;
}

const PORTALS = [
  { x: 0, z: -20, color: "#10b981" }, // Algebra
  { x: -17, z: 10, color: "#8b5cf6" }, // Geometri
  { x: 17, z: 10, color: "#fbbf24" }, // Statistika
] as const;

/** Central Hub dasar: tanah, plaza, dan tiga portal kerajaan. */
export function buildHubWorld(scene: THREE.Scene): void {
  scene.add(new THREE.HemisphereLight("#ffffff", "#4a6a3a", 0.85));
  const sun = new THREE.DirectionalLight("#fff3d0", 0.7);
  sun.position.set(10, 20, 8);
  scene.add(sun);

  scene.add(block(70, 1, 70, "#5fbf5f", 0, -0.5, 0));
  scene.add(block(16, 0.12, 16, "#2a4aa0", 0, 0.02, 0));
  scene.add(block(10, 0.14, 10, "#22d3ee", 0, 0.04, 0));

  for (const p of PORTALS) {
    const g = new THREE.Group();
    g.position.set(p.x, 0, p.z);
    g.lookAt(0, 0, 0);
    g.add(block(0.8, 6, 0.8, "#3a4570", -2.4, 3, 0));
    g.add(block(0.8, 6, 0.8, "#3a4570", 2.4, 3, 0));
    g.add(block(5.6, 0.8, 0.8, "#3a4570", 0, 6.2, 0));
    const gate = new THREE.Mesh(
      new THREE.PlaneGeometry(4, 5.8),
      new THREE.MeshBasicMaterial({
        color: p.color,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      }),
    );
    gate.position.y = 3;
    g.add(gate);
    scene.add(g);
  }
}
