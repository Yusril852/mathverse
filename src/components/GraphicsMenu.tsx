import { useState } from "react";
import { QUALITY_LABELS, QUALITY_LEVELS, type QualityLevel } from "@/config/quality";

export function GraphicsMenu({
  value,
  onChange,
  onUse2D,
}: {
  value: QualityLevel;
  onChange: (q: QualityLevel) => void;
  onUse2D: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="gfx">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Grafis: {QUALITY_LABELS[value]}
      </button>
      {open && (
        <div className="gfx-list" role="group" aria-label="Kualitas grafis">
          {QUALITY_LEVELS.map((q) => (
            <button
              key={q}
              type="button"
              aria-pressed={q === value}
              onClick={(e) => {
                // Lepas fokus agar Spasi kembali untuk lompat.
                e.currentTarget.blur();
                onChange(q);
                setOpen(false);
              }}
            >
              {QUALITY_LABELS[q]}
            </button>
          ))}
          <button type="button" onClick={onUse2D}>
            Mode 2D (ringan)
          </button>
        </div>
      )}
    </div>
  );
}
