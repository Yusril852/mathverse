import { gameAudio } from "@/game/audio";
import { AudioMenu } from "@/components/AudioMenu";
import { useNexusStage } from "@/game/story/useNexusStory";
import { chapters, missionCount } from "@/game/story/chapters";
import { avatarStyle } from "@/game/avatar/style";
import { QAControls } from "@/components/QAControls";
import { closestArea, qaBuild, useQaTester } from "@/game/qa/report";
import { stops as forgeStops } from "@/game/world/forge/plan";
import { stops as prismStops } from "@/game/world/prism/plan";
import { stops as coastStops } from "@/game/world/coast/plan";
import { tracker } from "@/game/quests/view";
import { sanitizeProgress } from "@/game/quests/sanitize";
import { ForgeMap } from "@/components/ForgeMap";
import type { Shape } from "@/game/world/prism/skylands";
import { wardrobe } from "@/marketplace/store";
import { dataSites, statisticsBank } from "@/learning/statistics/bank";
import { StatisticsLab } from "@/components/StatisticsLab";
import { sites, geometryBank } from "@/learning/geometry/bank";
import { GeometryLab } from "@/components/GeometryLab";
type Station = AlgebraStation | (typeof sites)[number] | (typeof dataSites)[number];
const tasks = (s: Station) =>
  s.code === "angle" || s.code === "scale" || s.code === "triangle"
    ? geometryBank.filter((q) => q.subtopic === s.topic && q.difficulty === 1).slice(0, 5)
    : s.code === "unsur" || s.code === "operasi" || s.code === "model"
      ? algebraTasks(s)
      : statisticsBank.filter((q) => q.subtopic === s.topic && q.difficulty === 1).slice(0, 5);
import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { doc, onSnapshot } from "firebase/firestore";
import { useAuth } from "@/app/authContext";
import { ROUTES } from "@/app/routes";
import { requireFirebase } from "@/firebase/app";
import { TouchInput } from "@/game/controls/touch";
import { TouchControls } from "@/components/TouchControls";
import { DEFAULT_AVATAR_CONFIG } from "@/auth/onboarding";
import { createGame, type Game } from "@/game/createGame";
import {
  repair,
  stations as algebraSites,
  tasks as algebraTasks,
  type Station as AlgebraStation,
} from "@/learning/algebra/mission";
import { practiceSaver } from "@/services/submissionStore";
import { PracticePanel } from "@/components/practice/PracticePanel";
import "./algebra.css";
import "@/components/nexus.css";

type Experiment = "unsur" | "operasi" | "model" | null;
function Workshop({
  station,
  onTest,
}: {
  station: Station;
  onTest: (experiment: Experiment) => void;
}) {
  const [parts, setParts] = useState<string[]>([]);
  const [n, setN] = useState(0);
  const [bars, setBars] = useState(0);
  const tokens = ["4", "x", "+", "7"];
  const right = tokens.join("") === parts.join("");
  useEffect(() => {
    if (station.code === "unsur") onTest(right ? "unsur" : null);
    if (station.code === "operasi") onTest(n === 8 ? "operasi" : null);
    if (station.code === "model") onTest(bars === 5 ? "model" : null);
  }, [right, n, bars, station.code, onTest]);
  if (station.code === "unsur")
    return (
      <>
        <p>Susun 4 kali x ditambah 7. Seret atau ketuk keping ke slot.</p>
        <div className="pieces">
          {["7", "+", "x", "4"].map((t) => (
            <button
              key={t}
              disabled={parts.includes(t)}
              draggable
              onDragStart={(e) => e.dataTransfer.setData("text/plain", t)}
              onClick={() => setParts([...parts, t])}
            >
              {t}
            </button>
          ))}
        </div>
        <div
          className="tray"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const t = e.dataTransfer.getData("text/plain");
            if (tokens.includes(t) && !parts.includes(t)) setParts([...parts, t]);
          }}
        >
          {parts.join(" ") || "□ □ □ □"}
        </div>
        <p role="status">
          {right
            ? "Tepat! x variabel, 4 koefisien, 7 konstanta."
            : parts.length === 4
              ? "Coba tulis pengali di depan x."
              : ""}
        </p>
        <button className="btn alt" onClick={() => setParts([])}>
          Susun ulang
        </button>
      </>
    );
  if (station.code === "operasi")
    return (
      <>
        <p>Seimbangkan reaktor. Berapa blok x agar kedua sisi sama untuk semua x?</p>
        <div className="tray">3x + 5x = {n}x</div>
        <input
          aria-label="Jumlah blok x"
          style={{ width: "100%" }}
          type="range"
          min="0"
          max="12"
          value={n}
          onChange={(e) => setN(Number(e.target.value))}
        />
        <p role="status">
          {n === 8
            ? "Seimbang! Jumlahkan koefisien 3 dan 5."
            : n < 8
              ? "Tambahkan blok."
              : "Kurangi blok."}
        </p>
      </>
    );
  return (
    <>
      <p>
        Jembatan panjangnya 17 m. Ada 2 m lantai tetap dan beberapa panel sepanjang 3 m. Bangun
        diagramnya.
      </p>
      <svg viewBox="0 0 240 36" role="img" aria-label="Diagram panjang jembatan">
        <rect width="20" height="32" fill="#fbbf24" />
        {Array.from({ length: bars }, (_, i) => (
          <rect key={i} x={21 + i * 30} width="28" height="32" fill="#22d3ee" />
        ))}
        <path d="M170 0V36" stroke="white" strokeWidth="2" />
      </svg>
      <div className="pieces">
        <button disabled={!bars} onClick={() => setBars(bars - 1)}>
          − Panel
        </button>
        <button disabled={bars === 7} onClick={() => setBars(bars + 1)}>
          + Panel
        </button>
      </div>
      <p role="status">
        3 × {bars} + 2 = {bars * 3 + 2} m.{" "}
        {bars === 5
          ? "Tepat! Modelnya 3x + 2 = 17."
          : bars > 5
            ? "Terlalu panjang."
            : "Belum sampai."}
      </p>
    </>
  );
}

export function AlgebraPage({
  geometry = false,
  statistics = false,
}: {
  geometry?: boolean;
  statistics?: boolean;
}) {
  const chapter = chapters[statistics ? 2 : geometry ? 1 : 0];
  const [missionTopic, setMissionTopic] = useState("");
  const stations: readonly Station[] = statistics ? dataSites : geometry ? sites : algebraSites;
  const { user, isAdmin } = useAuth();
  const uid = user?.uid;
  const { stage: restoration } = useNexusStage(isAdmin ? undefined : uid);
  const qaTester = useQaTester();
  const [qaOpen, setQaOpen] = useState(false);
  const qaFps = useRef<number | null>(null);
  const [mode, setMode] = useState<"map" | "3d">("map");
  const [station, setStation] = useState<Station>();
  const [quiz, setQuiz] = useState<"mission" | "free">();
  const [summary, setSummary] = useState<{ uid: string; ids: string[]; quest: string | null }>();
  const ids = summary?.uid === uid && !isAdmin ? summary?.ids : undefined;
  const knownQuestions = new Set(ids);
  const completedMissions = chapter.missions.filter(
    (m) => missionCount(knownQuestions, m) === m.questions.length,
  ).length;
  const lastCount = useRef<number>();
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    if (uid) {
      lastCount.current = undefined;
      setRestored(false);
    }
  }, [uid]);
  useEffect(() => {
    if (!ids) return;
    if (lastCount.current !== undefined && completedMissions > lastCount.current) {
      const done = completedMissions === chapter.missions.length;
      gameAudio.play(done ? "core" : "quest");
      if (done) setRestored(true);
      game.current?.celebrate();
    }
    lastCount.current = completedMissions;
  }, [ids, completedMissions, chapter]);
  const stationMissions = chapter.missions.filter((m) => m.code === station?.code);
  const selectedMission = stationMissions.find((m) => m.topic === missionTopic);
  const projection = useRef<Shape | null>(null);
  const queued = useRef<Experiment>(null);
  const [error, setError] = useState("");
  const [atlas, setAtlas] = useState(false);
  const [notice, setNotice] = useState("");
  const known = useRef(new Set([0]));
  const found = useRef(new Set<string>());
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(""), 4800);
    return () => clearTimeout(id);
  }, [notice]);
  const [prompt, setPrompt] = useState<string | null>(null);
  const [input] = useState(() => new TouchInput());
  const touch = matchMedia("(pointer:coarse)").matches;
  const ref = useRef<HTMLDivElement>(null);
  const game = useRef<Game | null>(null);
  const queueTest = useCallback((experiment: Experiment) => {
    if (game.current?.forge) queued.current = experiment;
  }, []);
  const areas = stations.map((s) =>
    chapter.missions.filter((m) => m.code === s.code).flatMap((m) => m.questions),
  );
  const counts = areas.map((questions) => questions.filter((q) => knownQuestions.has(q.id)).length);
  const progress = { counts, done: completedMissions === chapter.missions.length };
  useEffect(() => {
    if (!uid || isAdmin) return;
    return onSnapshot(
      doc(requireFirebase().db, "progressSummaries", uid),
      { includeMetadataChanges: true },
      (snap) => {
        if (!snap.metadata.hasPendingWrites)
          setSummary({
            uid,
            ids: snap.data()?.mastered ?? [],
            quest: qaTester ? (tracker(sanitizeProgress(snap.get("quests")))?.name ?? null) : null,
          });
      },
      () => setError("Progres belum bisa dimuat."),
    );
  }, [uid, isAdmin, qaTester]);
  useEffect(() => {
    if (mode !== "3d" || !ref.current) return;
    try {
      qaFps.current = null;
      const g = createGame(ref.current, {
        geometry,
        statistics,
        quality: !touch ? "medium" : "low",
        avatar: { ...DEFAULT_AVATAR_CONFIG, style: avatarStyle(uid) },
        touch: touch ? input : undefined,
        onPrompt: setPrompt,
        onStats: qaTester
          ? ({ fps }) => {
              qaFps.current = fps;
            }
          : undefined,
        onStation: (i) => setStation(stations[i]),
        onMessage: setNotice,
        onInspection: (id) => found.current.add(id),
        onHint: () => {},
        onGuardian: () => {},
        onTalk: () => {},
        onQuestEvent: () => {},
      });
      g.setCrystals({ mode: "done", found: [] });
      if (statistics) for (const id of found.current) g.restoreSurvey?.(id);
      game.current = g;
      if (uid)
        wardrobe(uid)
          .then(({ avatar, look }) => {
            if (game.current === g) g.setAvatar({ ...avatar, look, style: avatarStyle(uid) });
          })
          .catch(() => undefined);
      return () => {
        projection.current = null;
        queued.current = null;
        g.dispose();
        game.current = null;
        input.releaseAll();
      };
    } catch {
      setMode("map");
      setError("Mode 3D tidak tersedia. Gunakan peta 2D.");
    }
  }, [mode, input, touch, geometry, statistics, stations, uid, isAdmin, qaTester]);
  useEffect(() => {
    game.current?.setNexus(restoration, []);
  }, [mode, restoration, uid, statistics, geometry]);
  useEffect(() => {
    if (statistics)
      game.current?.setResearch(
        chapters[2].missions.map((m) => m.questions.every((q) => ids?.includes(q.id))),
      );
    if (geometry)
      game.current?.prism?.setMastery(sites.map((s) => tasks(s).every((q) => ids?.includes(q.id))));
    if (mode === "3d" && !geometry && !statistics)
      game.current?.forge?.setProgress(ids ? repair(ids).counts : null);
  }, [mode, ids, geometry, statistics, uid, isAdmin]);
  useEffect(() => {
    game.current?.setPaused(!!station || atlas || qaOpen);
    if (!station && projection.current) {
      game.current?.prism?.project(projection.current);
      projection.current = null;
    }
    if (!station && queued.current) {
      game.current?.forge?.testRun(queued.current);
      queued.current = null;
    }
    input.releaseAll();
  }, [station, input, atlas, qaOpen]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !qaOpen) {
        setAtlas(false);
        if (quiz) setQuiz(undefined);
        else setStation(undefined);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [quiz, qaOpen]);
  return (
    <main className={`fill algebra${mode === "map" ? " qa-map" : ""}`}>
      {restored && !station && !atlas && (
        <button className="core-banner" onClick={() => setRestored(false)}>
          ✦ Core of {chapter.core} pulih! · Tutup
        </button>
      )}
      {mode === "3d" ? (
        <>
          <div ref={ref} className="game-canvas" />
          {statistics && <div aria-hidden="true" className="tide-entry" />}
          {geometry && (
            <div className="prism-entry" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
          )}
          {!geometry && !statistics && <div aria-hidden="true" className="forge-doors" />}
          {!station && (
            <ForgeMap
              statistics={statistics}
              geometry={geometry}
              game={game}
              known={known.current}
              found={found.current}
              open={atlas}
              setOpen={setAtlas}
            />
          )}
          {notice && !station && (
            <div role="status" className="forge-note">
              {notice}
            </div>
          )}
          {touch && !station && !atlas && <TouchControls input={input} canInteract={!!prompt} />}
          <div className={geometry || statistics ? "factory-nav" : "factory-nav forge-nav"}>
            <button onClick={() => setMode("map")}>Peta 2D</button>
            <AudioMenu />
            <span>
              {prompt
                ? touch
                  ? prompt
                  : "E · " + prompt
                : statistics
                  ? found.current.size
                    ? "Lihat hasil survei di peta"
                    : "Temui Bayu di dermaga pasar"
                  : geometry
                    ? "Ikuti prisma ke Simpang Lembah"
                    : "Ikuti panah atau pilih tujuan di peta"}
            </span>
          </div>
        </>
      ) : (
        <div className="page">
          <AudioMenu />
          <Link to={ROUTES.hub}>← Central Hub</Link>
          <h1>Kerajaan {statistics ? "Statistika" : geometry ? "Geometri" : "Aljabar"}</h1>
          <section className="card">
            <h2>{chapter.title}</h2>
            <div
              className={`nexus-landscape ${statistics ? "coast" : geometry ? "islands" : "factory"}`}
              role="img"
              aria-label={`Peta pemulihan ${chapter.title}: ${completedMissions} dari ${chapter.missions.length}`}
            >
              {chapter.missions.map((mission, i) => (
                <span
                  key={mission.topic}
                  className={
                    missionCount(knownQuestions, mission) === mission.questions.length
                      ? "powered"
                      : undefined
                  }
                  title={mission.episode[0]}
                  style={
                    { "--system-color": mission.color, "--system-index": i } as React.CSSProperties
                  }
                >
                  <i />
                  <b />
                </span>
              ))}
            </div>

            <p>
              {completedMissions === chapter.missions.length
                ? `Core of ${chapter.core} pulih. Bawa hasilmu ke Monumen Nexus.`
                : `Pemulihan kerajaan · ${completedMissions}/${chapter.missions.length} misi cerita`}
            </p>
            <h3>
              {statistics
                ? "Investigasi Kota Data"
                : geometry
                  ? "Pulihkan Kota Geometri"
                  : "Repair the Algebra Machine"}
            </h3>
            <p>
              {progress.done
                ? statistics
                  ? "Investigasi Kota Data selesai!"
                  : geometry
                    ? "Kota Geometri pulih!"
                    : "Mesin kembali menyala! Medali Teknisi Aljabar diraih."
                : "Selesaikan semua misi. Jawab lima soal dengan benar di setiap misi. Jawaban benar tetap dihitung saat mengulang."}
            </p>
            <progress
              aria-label={"Jawaban benar di " + chapter.title}
              max={chapter.missions.length * 5}
              value={progress.counts.reduce((a, b) => a + b, 0)}
            />
            {isAdmin && <p>Pratinjau admin tanpa penyimpanan.</p>}
            {error && <p role="alert">{error}</p>}
          </section>
          <button className="btn" onClick={() => setMode("3d")}>
            Jelajahi {geometry || statistics ? "kota" : "pabrik"} 3D
          </button>
          <p className="small muted">
            Gunakan joystick atau WASD. Dekati {geometry || statistics ? "pemandu" : "robot"} dan
            tekan Interaksi atau E. Untuk mode 2D pilih area di bawah.
          </p>
          {stations.map((s, i) => (
            <button
              className="area"
              key={s.code}
              style={{ borderLeftColor: s.color }}
              onClick={() => {
                gameAudio.play("npc");
                setStation(s);
              }}
            >
              <strong>
                {i + 1}. {s.name}
              </strong>
              <b>
                {progress.counts[i]}/{areas[i]?.length}
              </b>
              <small>
                {s.npc} ·{" "}
                {chapter.missions
                  .filter((m) => m.code === s.code)
                  .map((m) =>
                    missionCount(knownQuestions, m) === m.questions.length
                      ? m.episode[2]
                      : m.episode[0],
                  )
                  .join(" · ")}
              </small>
            </button>
          ))}
          <Link className="btn alt" to={isAdmin ? ROUTES.admin : ROUTES.achievements}>
            {isAdmin ? "Dasbor" : "Lihat prestasi"}
          </Link>
        </div>
      )}
      {qaTester && (
        <QAControls
          onDialog={setQaOpen}
          captureScreenshot={() =>
            mode === "3d" ? (game.current?.captureQaScreenshot() ?? null) : null
          }
          readSnapshot={() => {
            const coordinates = mode === "3d" ? (game.current?.getWorldPosition() ?? null) : null;
            const stops = statistics ? coastStops : geometry ? prismStops : forgeStops;
            const areas = stops.map(([x, z], index) => ({
              x: x - 90,
              z: z - 90,
              r: 17,
              name: stations[index - 1]?.name ?? "Gerbang masuk",
            }));
            return {
              world: statistics ? "Statistika" : geometry ? "Geometri" : "Aljabar",
              area:
                station?.name ??
                (coordinates
                  ? closestArea(coordinates, areas, "Jalur eksplorasi")
                  : "Peta kerajaan"),
              mode: mode === "3d" ? "3D" : "2D",
              coordinates,
              quality: coordinates ? (touch ? "low" : "medium") : null,
              fps: coordinates ? qaFps.current : null,
              build: qaBuild,
              quest:
                quiz === "mission" && station
                  ? "Misi " + station.name
                  : summary?.uid === uid
                    ? (summary?.quest ?? null)
                    : null,
            };
          }}
        />
      )}
      {station &&
        (quiz ? (
          <PracticePanel
            key={station.code + quiz + missionTopic}
            initialTopic={
              quiz === "mission" && selectedMission ? selectedMission.topic : station.topic
            }
            mission={
              quiz === "mission" ? (selectedMission?.questions ?? tasks(station)) : undefined
            }
            onClose={() => setQuiz(undefined)}
            onSave={uid && !isAdmin ? practiceSaver(uid) : undefined}
          />
        ) : (
          <div className="journal-backdrop">
            <section className="journal" role="dialog" aria-label={station.name}>
              <div className="journal-title">
                <h2>{station.name}</h2>
                <button className="btn slim alt" onClick={() => setStation(undefined)}>
                  Tutup
                </button>
              </div>
              <div className="dialog-body">
                <p>
                  <strong>{station.npc}</strong> · {station.hint}
                </p>
                <section className="card">
                  <h3>Eksperimen</h3>
                  {statistics ? (
                    <StatisticsLab code={station.code} />
                  ) : geometry ? (
                    <GeometryLab
                      code={station.code}
                      onResult={(ok) => {
                        const c = station.code;
                        projection.current =
                          ok && (c === "angle" || c === "scale" || c === "triangle") ? c : null;
                      }}
                    />
                  ) : (
                    <Workshop key={station.code} station={station} onTest={queueTest} />
                  )}
                </section>
                {stationMissions.map((mission) => {
                  const count = missionCount(knownQuestions, mission);
                  return (
                    <section className="card" key={mission.topic}>
                      <h3>{mission.episode[0]}</h3>
                      <p>
                        <strong>{mission.npc}</strong> ·{" "}
                        {count === mission.questions.length
                          ? mission.episode[2]
                          : mission.episode[1]}
                      </p>
                      <progress
                        value={count}
                        max={mission.questions.length}
                        aria-label={mission.episode[0]}
                      />
                      <button
                        className="btn"
                        onClick={() => {
                          setMissionTopic(mission.topic);
                          setQuiz("mission");
                        }}
                      >
                        {count === mission.questions.length ? "Ulangi misi" : "Kerjakan misi"} ·{" "}
                        {count}/{mission.questions.length}
                      </button>
                    </section>
                  );
                })}
                <button className="btn alt" onClick={() => setQuiz("free")}>
                  Latihan tiga tingkat
                </button>
                <p role="status">{progress.done ? "Semua misi selesai!" : error}</p>
              </div>
            </section>
          </div>
        ))}
    </main>
  );
}
