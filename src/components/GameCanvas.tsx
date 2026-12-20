import { useEffect, useRef, useState } from "react";
import { createAvatar } from "@/game/avatar/createAvatar";
import { createEngine } from "@/game/engine/createEngine";
import type { QualityLevel } from "@/game/engine/quality";
import { isWebGLAvailable } from "@/game/engine/support";
import { buildHubWorld } from "@/game/world/hubWorld";

export function GameCanvas({ quality = "medium" }: { quality?: QualityLevel }) {
  const ref = useRef<HTMLDivElement>(null);
  const [supported] = useState(isWebGLAvailable);

  useEffect(() => {
    const el = ref.current;
    if (!el || !supported) return;
    const engine = createEngine(el, quality);
    buildHubWorld(engine.scene);
    const avatar = createAvatar("#22d3ee");
    engine.scene.add(avatar);
    let t = 0;
    const off = engine.onFrame((dt) => {
      t += dt;
      engine.camera.position.set(Math.sin(t * 0.2) * 14, 7, Math.cos(t * 0.2) * 14);
      engine.camera.lookAt(0, 1.5, 0);
      avatar.rotation.y = t;
    });
    return () => {
      off();
      engine.dispose();
    };
  }, [quality, supported]);

  if (!supported) {
    return (
      <p className="notice">
        Perangkat ini tidak mendukung WebGL. Mode ringan menyusul di Phase 2.
      </p>
    );
  }
  return <div ref={ref} className="game-canvas" />;
}
