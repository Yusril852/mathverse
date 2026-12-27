import { useEffect, useState, type RefObject } from "react";
import type { Game } from "@/game/createGame";
import { roads, stops, discoveries, directions, distance, type XY } from "@/game/world/forge/plan";
import { stations } from "@/learning/algebra/mission";
const names = ["Gerbang", ...stations.map((s) => s.npc)];
const colors = ["#fff2c4", "#ffab45", "#c5a9ff", "#69efdf"];
const bearings = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"];
export function ForgeMap({
  game,
  known,
  found,
  open,
  setOpen,
}: {
  game: RefObject<Game | null>;
  known: Set<number>;
  found: Set<string>;
  open: boolean;
  setOpen: (v: boolean) => void;
}) {
  const [target, setTarget] = useState(1);
  const [pos, setPos] = useState<XY>(stops[0]!);
  const [yaw, setYaw] = useState(0);
  const [small, setSmall] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => {
      const g = game.current;
      if (!g) return;
      const p = g.getPosition();
      const v: XY = [p.x + 90, p.z + 90];
      setPos((old) => (distance(old, v) > 0.08 ? v : old));
      setYaw(g.heading?.() ?? 0);
      stops.forEach((s, i) => {
        if (distance(s, v) <= 4) known.add(i);
      });
    }, 140);
    return () => clearInterval(timer);
  }, [game, known]);
  const { next, remaining } = directions(pos, stops[target]!);
  const bearing =
    ((Math.round(((Math.atan2(next[0] - pos[0], pos[1] - next[1]) + yaw) * 4) / Math.PI) % 8) + 8) %
    8;
  const map = (
    <svg viewBox="-2 -2 184 184" aria-label="Peta Equation Forge" role="img">
      <rect x="-2" y="-2" width="184" height="184" rx="9" fill="#102d3a" />
      {roads.map((r, i) => (
        <polyline
          key={i}
          points={r.map((p) => p.join(",")).join(" ")}
          fill="none"
          stroke="#28554f"
          strokeWidth={i < 4 ? 11 : 7}
          strokeLinejoin="round"
        />
      ))}
      {roads.map((r, i) => (
        <polyline
          key={i}
          points={r.map((p) => p.join(",")).join(" ")}
          fill="none"
          stroke={i < 4 ? "#ffedc9" : "#61e1ce"}
          strokeWidth={open ? 1.8 : 3}
          strokeDasharray={i < 4 ? undefined : "3 3"}
          strokeLinejoin="round"
        />
      ))}
      {open &&
        discoveries.map(([x, z], i) => (
          <circle
            key={i}
            cx={x}
            cy={z}
            r="2.5"
            fill={found.has("inspect-" + i) ? "#42ffc1" : "#ffae45"}
            stroke="#0a1929"
            strokeWidth="1"
          />
        ))}
      {open &&
        [
          [37, 17, "Gudang"],
          [136, 65, "Kanal"],
          [88, 104, "Reaktor"],
          [34, 153, "Pasar"],
          [146, 136, "Rel"],
        ].map(([x, y, name]) => (
          <text key={name} x={x} y={y} fill="#b7dce2" textAnchor="middle" fontSize="5">
            {name}
          </text>
        ))}
      {stops.map(([x, z], i) => (
        <g key={i}>
          <circle
            cx={x}
            cy={z}
            r={open ? 6 : 8}
            fill={colors[i]}
            stroke={i === target ? "white" : "#102338"}
            strokeWidth="1.5"
          />
          <text x={x} y={z + 2.25} fill="#0e2632" textAnchor="middle" fontWeight="900" fontSize="7">
            {names[i]![0]}
          </text>
        </g>
      ))}
      <path
        d="M-4 4L0 -6L4 4L0 2Z"
        transform={`translate(${pos[0]} ${pos[1]}) rotate(${(-yaw * 180) / Math.PI})`}
        fill="#ff5263"
        stroke="white"
        strokeWidth="1.2"
      />
    </svg>
  );
  if (!open)
    return (
      <div className="forge-mini">
        <button onClick={() => setOpen(true)} aria-label="Buka peta distrik">
          {!small && map}
          <span>
            {remaining < 5 ? "✓" : bearings[bearing]} {names[target]} · {remaining} u
          </span>
        </button>
        <button onClick={() => setSmall(!small)} aria-label="Lipat peta">
          {small ? "+" : "−"}
        </button>
      </div>
    );
  return (
    <div role="dialog" aria-label="Distrik Aljabar" className="forge-atlas">
      <div className="atlas-card">
        {map}
        <div>
          <small>ALJABAR  /  180 × 180</small>
          <h2>Equation Forge</h2>
          <p>
            Jalur inspeksi putus-putus · {found.size}/{discoveries.length} temuan
          </p>
          {names.map((name, i) => (
            <div key={name} className="atlas-row">
              <button
                style={{ borderLeft: "4px solid " + colors[i] }}
                onClick={() => {
                  setTarget(i);
                  setOpen(false);
                }}
              >
                {name}
                <small>{stations[i - 1]?.name ?? "Gerbang selatan"}</small>
              </button>
              <button
                disabled={!known.has(i)}
                onClick={() => {
                  game.current?.travel?.(i);
                  setTarget(i);
                  setOpen(false);
                }}
              >
                {known.has(i) ? "Pindah" : "Belum dikunjungi"}
              </button>
            </div>
          ))}
          <p>
            Pilih nama untuk petunjuk arah. Kunjungi pos sekali untuk membuka perjalanan cepat
            selama sesi ini.
          </p>
          <button onClick={() => setOpen(false)}>Tutup peta</button>
        </div>
      </div>
    </div>
  );
}
