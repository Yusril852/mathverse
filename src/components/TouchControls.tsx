import { useEffect, useRef, useState, type PointerEvent } from "react";
import { TOUCH, type TouchButton, type TouchInput } from "@/game/controls/touch";

const STORE_KEY = "mv.touch.sensitivity";

function loadSensitivity(): number {
  try {
    const v = Number(window.localStorage.getItem(STORE_KEY));
    return (TOUCH.sensitivities as readonly number[]).includes(v) ? v : 1;
  } catch {
    return 1;
  }
}

type Zone = "stick" | "look";

/** Lapisan kontrol sentuh: joystick di kiri, swipe kamera di kanan, tombol aksi di kanan bawah. */
export function TouchControls({ input, canInteract }: { input: TouchInput; canInteract: boolean }) {
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const [sprint, setSprint] = useState(() => input.read().sprint);
  const [sensitivity, setSensitivity] = useState(loadSensitivity);

  useEffect(() => {
    input.sensitivity = sensitivity;
    try {
      window.localStorage.setItem(STORE_KEY, String(sensitivity));
    } catch {
      /* penyimpanan diblokir: pilihan hanya berlaku sesi ini */
    }
  }, [input, sensitivity]);

  // Joystick digambar langsung lewat DOM agar gerak jari tidak memicu render React.
  const drawStick = () => {
    const base = baseRef.current;
    const knob = knobRef.current;
    if (!base || !knob) return;
    const view = input.stickView();
    base.classList.toggle("active", view !== null);
    base.style.left = view ? `${view.origin.x}px` : "";
    base.style.top = view ? `${view.origin.y}px` : "";
    knob.style.transform = view ? `translate(${view.knob.x}px, ${view.knob.y}px)` : "";
  };

  useEffect(() => {
    const release = () => {
      input.releaseAll();
      drawStick();
    };
    window.addEventListener("blur", release);
    document.addEventListener("visibilitychange", release);
    return () => {
      window.removeEventListener("blur", release);
      document.removeEventListener("visibilitychange", release);
      release();
    };
    // drawStick hanya memakai ref dan input.
    // eslint-disable-next-line
  }, [input]);

  const local = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const capture = (e: PointerEvent<HTMLElement>) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* jari sudah terangkat */
    }
  };

  const end = (e: PointerEvent) => {
    input.end(e.pointerId);
    drawStick();
  };
  const release = { onPointerUp: end, onPointerCancel: end, onLostPointerCapture: end };

  const zone = (kind: Zone) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      capture(e);
      const p = local(e);
      if (kind === "stick") input.startStick(e.pointerId, p.x, p.y);
      else input.startLook(e.pointerId, p.x, p.y);
      drawStick();
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const p = local(e);
      input.move(e.pointerId, p.x, p.y);
      if (kind === "stick") drawStick();
    },
    ...release,
  });

  const button = (kind: TouchButton) => ({
    type: "button" as const,
    className: `touch-btn touch-${kind}`,
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      capture(e);
      input.press(e.pointerId, kind);
      if (kind === "sprint") setSprint(input.read().sprint);
    },
    ...release,
  });

  const nextSensitivity = () => {
    const list: readonly number[] = TOUCH.sensitivities;
    setSensitivity(list[(list.indexOf(sensitivity) + 1) % list.length] ?? 1);
  };

  return (
    <div className="touch-layer" onContextMenu={(e) => e.preventDefault()}>
      <div className="touch-zone stick" {...zone("stick")}>
        <div ref={baseRef} className="stick-base">
          <div ref={knobRef} className="stick-knob" />
        </div>
      </div>
      <div className="touch-zone look" {...zone("look")} />
      <button type="button" className="touch-sens" onClick={nextSensitivity}>
        Kamera {sensitivity}×
      </button>
      <button {...button("sprint")} aria-pressed={sprint}>
        Lari
      </button>
      {canInteract && <button {...button("interact")}>Aksi</button>}
      <button {...button("jump")}>Lompat</button>
    </div>
  );
}
