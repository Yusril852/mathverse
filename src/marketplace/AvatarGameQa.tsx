import { useEffect, useRef, useState } from "react";
import { DEFAULT_AVATAR_CONFIG } from "@/auth/onboarding";
import { createGame } from "@/game/createGame";
import { gates, type Gate } from "@/game/world/nexus/plan";
import type { Look } from "./catalog";

export function AvatarGameQa({
  look,
  close,
  revalidate,
}: {
  look: Look;
  close: () => void;
  revalidate: () => Promise<void>;
}) {
  const [world, enter] = useState<Gate>();
  const [portal, choose] = useState<Gate>();
  const [prompt, setPrompt] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const game = useRef<ReturnType<typeof createGame>>();
  const current = useRef(look);
  useEffect(() => {
    current.current = look;
    game.current?.setAvatar({ ...DEFAULT_AVATAR_CONFIG, look });
  }, [look]);
  useEffect(() => {
    if (!container.current) return;
    setError(false);
    setPrompt(null);
    try {
      const instance = createGame(container.current, {
        quality: "low",
        avatar: { ...DEFAULT_AVATAR_CONFIG, look: current.current },
        checkpoint: world ? null : { x: 0, z: -20, areaId: null },
        geometry: world?.id === "gate-geometri",
        statistics: world?.id === "gate-statistika",
        onStation: world ? () => {} : undefined,
        onPrompt: setPrompt,
        onTalk: (place) => choose(gates.find((gate) => gate.id === place)),
        onMessage: () => {},
        onGuardian: () => {},
        onQuestEvent: () => {},
        onHint: () => {},
      });
      game.current = instance;
      return () => {
        game.current = undefined;
        instance.dispose();
      };
    } catch {
      setError(true);
    }
  }, [world]);
  useEffect(() => game.current?.setPaused(Boolean(portal)), [portal]);

  return (
    <main className="fill algebra">
      <div ref={container} className="game-canvas" aria-label="Game 3D QA" />
      <nav className="overlay tools" aria-label="Navigasi game QA" style={{ zIndex: 6 }}>
        <button type="button" onClick={close}>
          Kembali ke Creator Shop
        </button>
        {world && (
          <button
            type="button"
            onClick={() => {
              void revalidate();
              enter(undefined);
            }}
          >
            Kembali ke Central Hub
          </button>
        )}
        {portal && (
          <>
            <button
              type="button"
              onClick={() => {
                void revalidate();
                enter(portal);
                choose(undefined);
              }}
            >
              Masuk Kerajaan {portal.name}
            </button>
            <button type="button" onClick={() => choose(undefined)}>
              Batal
            </button>
          </>
        )}
      </nav>
      <div className="hud" aria-live="polite">
        <p className="hud-toast">{world ? "Kerajaan " + world.name : "Central Hub"}</p>
        {prompt && <p className="hud-prompt">Tekan E · {prompt}</p>}
        {error && (
          <p className="hud-prompt" role="alert">
            Game 3D tidak tersedia di browser ini.
          </p>
        )}
        <p className="hud-help">WASD atau panah untuk bergerak. E untuk berinteraksi.</p>
      </div>
    </main>
  );
}
