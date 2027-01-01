import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { createAvatarRig, type AvatarAppearance } from "@/game/avatar/createAvatar";
import type { Look } from "./catalog";
import { AvatarPreview } from "@/components/AvatarPreview";

export function Preview({ avatar, look }: { avatar: AvatarAppearance; look: Look }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);
  const [angle, turn] = useState(-22);
  const draw = useRef<(a: AvatarAppearance, r: number) => void>();
  useEffect(() => {
    if (!canvas.current) return;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas.current, antialias: true, alpha: true });
    } catch {
      setFallback(true);
      return;
    }
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-2.38, 2.38, 2.38, -2.38, 0.1, 30);
    const light = new T.DirectionalLight(0xffffff, 2);
    light.position.set(4, 6, 5);
    camera.position.set(0, 3.1, 8);
    camera.lookAt(0, 1.66, 0);
    let frame = 0;
    const redraw = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => renderer.render(scene, camera));
    };
    const rig = createAvatarRig(avatar, "daily-uniform", redraw);
    scene.add(rig.object, light, new T.HemisphereLight(0xffffff, 0xcad8ff, 1.9));
    let previous = "";
    draw.current = (a, r) => {
      const key = JSON.stringify(a);
      if (previous !== key) {
        rig.setAppearance(a);
        previous = key;
      }
      rig.object.rotation.y = (r * Math.PI) / 180;
      redraw();
    };
    return () => {
      cancelAnimationFrame(frame);
      draw.current = undefined;
      rig.dispose();
      renderer.dispose();
    };
  }, [avatar]);
  useEffect(() => {
    draw.current?.({ ...avatar, look }, angle);
  }, [avatar, look, angle]);
  return fallback ? (
    <>
      <AvatarPreview config={avatar} />
      <p>3D tidak tersedia. Hanya avatar dasar terlihat.</p>
    </>
  ) : (
    <>
      <canvas ref={canvas} width="520" height="520" aria-label="Pratinjau avatar 3D" />
      <label>
        Putar avatar{" "}
        <input
          type="range"
          min="-180"
          max="180"
          value={angle}
          onChange={(e) => turn(Number(e.target.value))}
        />
      </label>
    </>
  );
}
