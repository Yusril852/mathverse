import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/app/authContext";
import { DEFAULT_AVATAR_CONFIG } from "@/auth/onboarding";
import { TouchControls } from "@/components/TouchControls";
import { TouchInput } from "@/game/controls/touch";
import { createGame, type Game, type GameStats } from "@/game/createGame";
import { parseQuality } from "@/game/engine/quality";
import { isWebGLAvailable } from "@/game/engine/support";
import { getPublicProfile } from "@/services/publicProfile";
import type { AvatarConfig } from "@/types";

const params = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
const QUALITY = parseQuality(params.get("q"));
const DEBUG = params.get("debug") === "1";

export function GameCanvas() {
  const { profile } = useAuth();
  const ref = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Game | null>(null);
  const avatarRef = useRef<AvatarConfig>(DEFAULT_AVATAR_CONFIG);
  const [supported] = useState(isWebGLAvailable);
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const [prompt, setPrompt] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [stats, setStats] = useState<GameStats | null>(null);
  const [touchInput] = useState(() => new TouchInput());
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [hideHint, setHideHint] = useState(false);
  const uid = profile?.uid;

  useEffect(() => {
    const el = ref.current;
    if (!el || !supported) return;
    let game: Game | null = null;
    let raf = 0;
    setStatus("loading");
    const start = () => {
      try {
        game = createGame(el, {
          quality: QUALITY,
          avatar: avatarRef.current,
          touch: touch ? touchInput : undefined,
          onPrompt: setPrompt,
          onMessage: (text) => setToast({ id: Date.now(), text }),
          onStats: DEBUG ? setStats : undefined,
        });
        gameRef.current = game;
        raf = requestAnimationFrame(() => setStatus("ready"));
      } catch (e) {
        console.error(e);
        setStatus("error");
      }
    };
    // Dua frame: layar muat sempat tergambar sebelum pembuatan dunia memblokir thread utama.
    raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(start);
    });
    return () => {
      cancelAnimationFrame(raf);
      game?.dispose();
      gameRef.current = null;
    };
  }, [supported, touch, touchInput]);

  useEffect(() => {
    if (!uid) return;
    getPublicProfile(uid)
      .then((p) => {
        if (!p) return;
        avatarRef.current = p.avatarConfig;
        gameRef.current?.setAvatar(p.avatarConfig);
      })
      .catch(() => undefined);
  }, [uid]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  if (!supported) {
    return (
      <p className="notice">
        Perangkat ini tidak mendukung WebGL. Mode 2D alternatif menyusul di Fase 5.
      </p>
    );
  }

  return (
    <>
      <div ref={ref} className="game-canvas" />
      {status === "loading" && (
        <div className="hub-state" role="status">
          <div className="hub-spinner" aria-hidden="true" />
          <p>Memuat dunia…</p>
        </div>
      )}
      {status === "error" && (
        <div className="hub-state" role="alert">
          <p>Dunia 3D gagal dimuat.</p>
          <button type="button" className="btn" onClick={() => window.location.reload()}>
            Muat ulang
          </button>
        </div>
      )}
      {touch && status === "ready" && (
        <TouchControls input={touchInput} canInteract={prompt !== null} />
      )}
      {touch && status === "ready" && !hideHint && (
        <div className="rotate-hint">
          <span>Putar HP ke posisi mendatar agar pandangan lebih luas.</span>
          <button type="button" onClick={() => setHideHint(true)}>
            Tutup
          </button>
        </div>
      )}
      <div className={touch ? "hud touch" : "hud"} aria-live="polite">
        {toast && <p className="hud-toast">{toast.text}</p>}
        {prompt && <p className="hud-prompt">{touch ? prompt : `Tekan E · ${prompt}`}</p>}
        {!touch && (
          <p className="hud-help">
            WASD / panah: gerak · Shift: lari · Spasi: lompat · E: interaksi · V: animasi kemenangan
            · seret mouse: putar kamera
          </p>
        )}
        {stats && (
          <p className="hud-stats">
            {stats.fps} FPS · {stats.calls} draw · {Math.round(stats.triangles / 1000)}k segitiga ·{" "}
            {QUALITY}
          </p>
        )}
      </div>
    </>
  );
}
