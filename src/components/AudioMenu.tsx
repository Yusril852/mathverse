import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { gameAudio, type WorldSound } from "@/game/audio";
import { ROUTES } from "@/app/routes";

const tracks: Record<string, WorldSound> = {
  [ROUTES.hub]: "hub",
  [ROUTES.algebra]: "forge",
  [ROUTES.geometry]: "sky",
  [ROUTES.statistics]: "islands",
  [ROUTES.shop]: "hub",
  [ROUTES.student]: "hub",
};

export function WorldAudio() {
  const { pathname } = useLocation();
  useEffect(() => gameAudio.listen(), []);
  useEffect(() => gameAudio.travel(tracks[pathname]), [pathname]);
  return null;
}

const labels = { music: "Musik", ambience: "Suasana dunia", effects: "Efek suara" };
export function AudioMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [mix, setMix] = useState(gameAudio.settings);
  const change = (patch: Partial<typeof mix>) => {
    const next = { ...mix, ...patch };
    gameAudio.update(next);
    setMix(next);
  };
  return (
    <>
      <button
        className="sound-toggle"
        type="button"
        aria-label={mix.muted ? "Suara dinonaktifkan. Atur suara" : "Atur suara"}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 9h4l6-5v16l-6-5H3z" />
          <path d={mix.muted ? "M17 10l5 5m0-5-5 5" : "M17 8q4 4 0 8M20 5q6 7 0 14"} />
        </svg>
      </button>
      <dialog
        className="sound-panel"
        ref={dialog}
        aria-label="Suara dunia"
        onKeyDown={(e) => e.stopPropagation()}
      >
        <h2>Suara dunia</h2>
        {(["music", "ambience", "effects"] as const).map((k) => (
          <label key={k}>
            {labels[k]} <span>{mix[k]}%</span>
            <input
              type="range"
              min="0"
              max="100"
              value={mix[k]}
              aria-label={labels[k]}
              aria-valuetext={mix[k] + " persen"}
              onChange={(e) => change({ [k]: e.target.valueAsNumber })}
            />
          </label>
        ))}
        <label>
          <input
            type="checkbox"
            checked={mix.muted}
            onChange={(e) => change({ muted: e.target.checked })}
          />{" "}
          Heningkan semua
        </label>
        <button className="btn" type="button" onClick={() => dialog.current?.close()}>
          Selesai
        </button>
      </dialog>
    </>
  );
}
