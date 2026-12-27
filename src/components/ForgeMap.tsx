import * as coast from "@/game/world/coast/plan";
import { dataSites } from "@/learning/statistics/bank";
import { useEffect, useState, type RefObject } from "react";
import type { Game } from "@/game/createGame";
import * as islands from "@/game/world/prism/plan";
import { sites } from "@/learning/geometry/bank";
import * as forge from "@/game/world/forge/plan";
import { directions, distance, type XY } from "@/game/world/forge/plan";
import { stations as algebra } from "@/learning/algebra/mission";
const network = islands.spans.map(({ a, b, trail }) => ({ a, b, i: trail }));
const shortcutRoad = [islands.shortcut.a, islands.shortcut.b];
const connected = [...network, { a: islands.shortcut.a, b: islands.shortcut.b, i: 1 }];
const colors = ["#fff2c4", "#ffab45", "#c5a9ff", "#69efdf", "#ff92ad"];
const bearings = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"];
export function ForgeMap({
  statistics,
  geometry,
  game,
  known,
  found,
  open,
  setOpen,
}: {
  statistics: boolean;
  geometry: boolean;
  game: RefObject<Game | null>;
  known: Set<number>;
  found: Set<string>;
  open: boolean;
  setOpen: (v: boolean) => void;
}) {
  const [linked, setLinked] = useState(false);
  const { stops, roads: routes, discoveries } = statistics ? coast : geometry ? islands : forge;
  const roads = geometry && linked ? [...routes, shortcutRoad] : routes;
  const stations = statistics ? dataSites : geometry ? sites : algebra;
  const names = ["Gerbang", ...stations.map((s) => s.npc)];
  const [target, setTarget] = useState(1);
  const [pos, setPos] = useState<XY>(stops[0]!);
  const [yaw, setYaw] = useState(0);
  const [small, setSmall] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => {
      const g = game.current;
      if (!g) return;
      setLinked(g.prism?.shortcutOpen ?? false);
      const p = g.getPosition();
      const v: XY = [p.x + 90, p.z + 90];
      setPos((old) => (distance(old, v) > 0.08 ? v : old));
      setYaw(g.heading?.() ?? 0);
      stops.forEach((s, i) => {
        if (distance(s, v) <= 4) known.add(i);
      });
    }, 140);
    return () => clearInterval(timer);
  }, [game, known, stops]);
  const { next, remaining } = directions(
    pos,
    stops[target]!,
    statistics ? coast.spans : geometry ? (linked ? connected : network) : undefined,
  );
  const bearing =
    ((Math.round(((Math.atan2(next[0] - pos[0], pos[1] - next[1]) + yaw) * 4) / Math.PI) % 8) + 8) %
    8;
  const mainCount = statistics ? 5 : 4;
  const totals = coast.tally(found);
  const samples = totals.reduce((a, b) => a + b, 0);
  const map = (
    <svg
      viewBox="-2 -2 184 184"
      aria-label={
        statistics
          ? "Peta Data Discovery Islands"
          : geometry
            ? "Peta Prism Skylands"
            : "Peta Equation Forge"
      }
      role="img"
    >
      <rect
        x="-2"
        y="-2"
        width="184"
        height="184"
        rx="9"
        fill={statistics ? "#0a435e" : geometry ? "#251e49" : "#102d3a"}
      />
      {roads.map((r, i) => (
        <polyline
          key={i}
          points={r.map((p) => p.join(",")).join(" ")}
          fill="none"
          stroke={statistics ? "#19788a" : geometry ? "#514a82" : "#28554f"}
          strokeWidth={i < mainCount ? 11 : 7}
          strokeLinejoin="round"
        />
      ))}
      {roads.map((r, i) => (
        <polyline
          key={i}
          points={r.map((p) => p.join(",")).join(" ")}
          fill="none"
          stroke={geometry && i === 6 ? "#ffa9eb" : i < mainCount ? "#ffedc9" : "#61e1ce"}
          strokeWidth={open ? 1.8 : 3}
          strokeDasharray={i < mainCount ? undefined : "3 3"}
          strokeLinejoin="round"
        />
      ))}
      {statistics &&
        Array.from(coast.heights.keys(), ([x, z], i) => (
          <circle key={i} cx={x} cy={z} r={i === 4 ? 6 : 3.8} fill="#51bba4" />
        ))}
      {open &&
        discoveries.map(([x, z], i) => (
          <circle
            key={i}
            cx={x}
            cy={z}
            r="2.5"
            fill={
              found.has((statistics ? "coast-" : geometry ? "view-" : "inspect-") + i)
                ? "#42ffc1"
                : "#ffae45"
            }
            stroke="#0a1929"
            strokeWidth="1"
          />
        ))}
      {geometry && (
        <>
          {roads
            .flat()
            .filter((p) => !discoveries.includes(p))
            .map(([x, z], i) => (
              <circle key={i} cx={x} cy={z} r={open ? 2.2 : 2.5} fill="#d3abff" />
            ))}
          <circle cx="88" cy="94" r="4" fill="#7af1ff" />
        </>
      )}
      {open &&
        (statistics
          ? [
              [90, 82, "Dermaga"],
              [48, 108, "Desa"],
              [32, 55, "Hutan"],
              [135, 32, "Museum"],
              [150, 67, "Terumbu"],
              [144, 151, "Mercusuar"],
              [70, 137, "Pasar"],
              [67, 102, "Arsip"],
            ]
          : geometry
            ? [
                [89, 88, "Simpang"],
                [42, 36, "Reruntuhan"],
                [86, 153, "Taman"],
                [144, 75, "Balkon"],
                [40, 150, "Gua Gema"],
              ]
            : [
                [37, 17, "Gudang"],
                [136, 65, "Kanal"],
                [88, 104, "Reaktor"],
                [34, 153, "Pasar"],
                [146, 136, "Rel"],
              ]
        ).map(([x, y, name]) => (
          <text
            key={name}
            x={x}
            y={y}
            fill="#b7dce2"
            textAnchor="middle"
            fontSize="5"
            stroke={statistics ? "#0a435e" : geometry ? "#251e49" : "none"}
            strokeWidth="1.5"
            paintOrder="stroke"
          >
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
            {remaining < 5 ? (
              "✓"
            ) : statistics ? (
              <b style={{ display: "inline-block", transform: "rotate(" + bearing * 45 + "deg)" }}>
                ↑
              </b>
            ) : (
              bearings[bearing]
            )}{" "}
            {names[target]} · {remaining} u
          </span>
        </button>
        <button onClick={() => setSmall(!small)} aria-label="Lipat peta">
          {small ? "+" : "−"}
        </button>
      </div>
    );
  return (
    <div
      role="dialog"
      aria-label={
        statistics ? "Peta ekspedisi" : geometry ? "Kepulauan Geometri" : "Distrik Aljabar"
      }
      className="forge-atlas"
    >
      <div className={statistics ? "atlas-card sea-atlas" : "atlas-card"}>
        {map}
        <div>
          <small>{statistics ? "STATISTIKA" : geometry ? "GEOMETRI" : "ALJABAR"} / 180 × 180</small>
          <h2>
            {statistics ? "Data Discovery Islands" : geometry ? "Prism Skylands" : "Equation Forge"}
          </h2>
          <p>
            {statistics
              ? "Jalur survei putus-putus"
              : geometry
                ? "Panorama (sian) · Parkour opsional (merah muda)"
                : "Jalur inspeksi putus-putus"}{" "}
            {geometry ? <br /> : "· "}
            {found.size}/{discoveries.length} temuan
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
          {statistics && (
            <section className="survey">
              <strong>Survei wisata · {samples}/10 suara fiktif</strong>
              {totals.map((v, i) => (
                <div key={i}>
                  {coast.categories[i]}
                  <span>
                    <i
                      style={{
                        width: v * 10 + "%",
                        background: ["#ffba24", "#7ed53e", "#248ff4"][i],
                      }}
                    />
                  </span>
                  {v}
                </div>
              ))}
              {samples === 10 && <small>Karang unggul dengan separuh suara.</small>}
            </section>
          )}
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
