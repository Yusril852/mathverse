import * as THREE from "three";
import { getQualityPreset, type QualityLevel } from "@/config/quality";

export interface RenderStats {
  calls: number;
  triangles: number;
}

export interface Engine {
  scene: THREE.Scene;
  canvas: HTMLCanvasElement;
  renderStats: () => RenderStats;
  captureWorld: () => string | null;
  camera: THREE.PerspectiveCamera;
  setQuality: (level: QualityLevel) => void;
  onFrame: (cb: (dt: number) => void) => () => void;
  dispose: () => void;
}

/** Membuat renderer di dalam container. Pemanggil wajib memanggil dispose() saat selesai. */
export function createEngine(
  container: HTMLElement,
  quality: QualityLevel = "medium",
  forge = false,
  prism = false,
): Engine {
  const renderer = new THREE.WebGLRenderer({
    antialias: (forge || prism) && quality !== "low",
    powerPreference: "low-power",
  });
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%;touch-action:none";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#7ec8f5");
  const camera = new THREE.PerspectiveCamera(forge ? 52 : 60, 1, 0.1, 200);

  const setQuality = (level: QualityLevel) => {
    const p = getQualityPreset(level);
    renderer.setPixelRatio(p.pixelRatio);
    scene.fog = forge ? new THREE.Fog("#b8e4ff", 22, 59) : new THREE.Fog("#7ec8f5", 20, p.fogFar);
    resize();
  };

  const resize = () => {
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Pertahankan peti dan tangan Vara dalam bingkai ponsel potret.
    if (forge || prism)
      camera.fov = (prism ? 58 : 52) + 16 * THREE.MathUtils.smoothstep(h / w, 1.1, 2);
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);

  const callbacks = new Set<(dt: number) => void>();
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    callbacks.forEach((cb) => cb(dt));
    renderer.render(scene, camera);
  });

  setQuality(quality);

  return {
    scene,
    canvas: renderer.domElement,
    renderStats: () => ({
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
    }),
    captureWorld: () => {
      try {
        renderer.render(scene, camera);
        const capture = document.createElement("canvas");
        const scale = Math.min(1, 800 / renderer.domElement.width);
        capture.width = Math.max(1, Math.round(renderer.domElement.width * scale));
        capture.height = Math.max(1, Math.round(renderer.domElement.height * scale));
        const context = capture.getContext("2d");
        if (!context) return null;
        context.drawImage(renderer.domElement, 0, 0, capture.width, capture.height);
        return capture.toDataURL("image/jpeg", 0.72);
      } catch {
        return null;
      }
    },
    camera,
    setQuality,
    onFrame: (cb) => {
      callbacks.add(cb);
      return () => callbacks.delete(cb);
    },
    dispose: () => {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) obj.geometry.dispose();
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.Points ||
          obj instanceof THREE.Sprite
        ) {
          const m = obj.material as THREE.Material | THREE.Material[];
          (Array.isArray(m) ? m : [m]).forEach((x) => x.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
