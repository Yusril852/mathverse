import { gameAudio } from "@/game/audio";
import { AudioMenu } from "@/components/AudioMenu";
import { NexusStory } from "@/components/NexusStory";
import { useNexusStory } from "@/game/story/useNexusStory";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { QAControls } from "@/components/QAControls";
import { closestArea, qaBuild, useQaTester } from "@/game/qa/report";
import { AREAS } from "@/content/quests/areas";
import { gates as hubGates } from "@/game/world/nexus/plan";
import { useAuth } from "@/app/authContext";
import { DEFAULT_AVATAR_CONFIG } from "@/auth/onboarding";
import { Hub2D } from "@/components/Hub2D";
import { PracticePanel } from "@/components/practice/PracticePanel";
import { practiceSaver } from "@/services/submissionStore";
import { GraphicsMenu } from "@/components/GraphicsMenu";
import { TeacherDialog } from "@/components/TeacherDialog";
import { GuardianDialog } from "@/components/GuardianDialog";
import { QuestJournal } from "@/components/QuestJournal";
import { QuestTracker } from "@/components/QuestTracker";
import { TouchControls } from "@/components/TouchControls";
import {
  readStoredQuality,
  resolveQuality,
  saveQuality,
  type QualityLevel,
} from "@/config/quality";
import { readStoredMode, resolveMode, saveMode, type HubMode } from "@/config/mode";
import { TouchInput } from "@/game/controls/touch";
import { createGame, type Game, type GameStats } from "@/game/createGame";
import type { TeacherPlaceId } from "@/game/npc/teacherData";
import {
  crystalState,
  describeEvents,
  journal,
  questNote,
  spawnGreeting,
  tracker,
} from "@/game/quests/view";
import { isWebGLAvailable } from "@/game/engine/support";
import { connectPresence, type PresenceSink } from "@/services/presence";
import { wardrobe } from "@/marketplace/store";
import { getQuestSession } from "@/services/questSession";
import { loadRemoteProfile } from "@/services/remoteProfiles";
import { avatarStyle, saveAvatarStyle } from "@/game/avatar/style";
import type { AvatarAppearance } from "@/game/avatar/createAvatar";

const params = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search);
const DEBUG = params.get("debug") === "1";

const initialQuality = () =>
  resolveQuality(
    params.get("q"),
    readStoredQuality(() => window.localStorage),
    (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
  );

export function GameCanvas() {
  const { profile } = useAuth();
  const qaTester = useQaTester();
  const [qaOpen, setQaOpen] = useState(false);
  const qaFps = useRef<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Game | null>(null);
  const presenceRef = useRef<PresenceSink | null>(null);
  const avatarRef = useRef<AvatarAppearance>(DEFAULT_AVATAR_CONFIG);
  const [supported] = useState(isWebGLAvailable);
  const [mode, setMode] = useState<HubMode>(() =>
    resolveMode(
      params.get("mode"),
      readStoredMode(() => window.localStorage),
      supported,
    ),
  );
  const [failed, setFailed] = useState(false);
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const [prompt, setPrompt] = useState<string | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [talk, setTalk] = useState<TeacherPlaceId | null>(null);
  const [stats, setStats] = useState<GameStats | null>(null);
  const [touchInput] = useState(() => new TouchInput());
  const [status, setStatus] = useState<"loading" | "ready">("loading");
  const [hideHint, setHideHint] = useState(false);
  const [quality, setQuality] = useState(initialQuality);
  const qualityRef = useRef(quality);
  const uid = profile?.uid;
  const [avatarChoice, setAvatarChoice] = useState<"male" | "female">(() =>
    avatarStyle(profile?.uid),
  );
  useEffect(() => setAvatarChoice(avatarStyle(uid)), [uid]);
  const savePractice = useMemo(() => (uid ? practiceSaver(uid) : undefined), [uid]);
  const [session] = useState(() => getQuestSession(uid ?? ""));
  const progress = useSyncExternalStore(session.subscribe, session.get);
  const sync = useSyncExternalStore(session.subscribe, session.status);
  /** Dunia baru dibuat setelah progres selesai dimuat (atau gagal), agar checkpoint terpakai. */
  const [loaded, setLoaded] = useState(false);
  const story = useNexusStory(uid);
  const { stage, cores } = story;
  const coreCode = cores.reduce((mask, lit, index) => (lit ? mask | (1 << index) : mask), 0);
  const [storyOpen, setStoryOpen] = useState(false);
  useEffect(() => {
    gameRef.current?.setNexus(
      stage,
      [1, 2, 4].map((bit) => !!(coreCode & bit)),
    );
  }, [stage, coreCode, status]);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && storyOpen) setStoryOpen(false);
    };
    if (storyOpen) window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [storyOpen]);
  const storyJournal = <NexusStory uid={uid} progress={progress} story={story} />;
  const closeStory = useCallback(() => setStoryOpen(false), []);
  const storyDialog = storyOpen && (
    <div className="journal-backdrop" onClick={closeStory}>
      <section
        className="journal"
        role="dialog"
        aria-label="Monumen Nexus"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="journal-title">
          <h2>Monumen Nexus</h2>
          <button className="btn alt slim" onClick={closeStory}>
            Tutup
          </button>
        </div>
        <div className="dialog-body">{storyJournal}</div>
      </section>
    </div>
  );
  const [guardian, setGuardian] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [practiceOpen, setPracticeOpen] = useState(false);
  const closePractice = useCallback(() => setPracticeOpen(false), []);
  const showToast = (text: string | null) => {
    if (text) setToast({ id: Date.now(), text });
  };

  useEffect(() => {
    const el = ref.current;
    if (!el || mode === "2d" || !loaded) return;
    let game: Game | null = null;
    let raf = 0;
    setStatus("loading");
    const start = () => {
      try {
        game = createGame(el, {
          quality: qualityRef.current,
          onNexus: () => setStoryOpen(true),
          avatar: avatarRef.current,
          checkpoint: session.get().checkpoint,
          touch: touch ? touchInput : undefined,
          onPrompt: setPrompt,
          onMessage: (text) => setToast({ id: Date.now(), text }),
          onTalk: setTalk,
          onGuardian: () => setGuardian(true),
          onQuestEvent: (event) => showToast(describeEvents(session.emit(event).events)),
          onHint: setHint,
          getPresence: () => presenceRef.current,
          onRemoteNeedsProfile: (uid) => {
            void loadRemoteProfile(uid).then((p) => gameRef.current?.setRemoteProfile(uid, p));
          },
          onStats:
            DEBUG || qaTester
              ? (value) => {
                  qaFps.current = value.fps;
                  if (DEBUG) setStats(value);
                }
              : undefined,
        });
        gameRef.current = game;
        session.setLocator(() => gameRef.current?.getPosition() ?? null);
        raf = requestAnimationFrame(() => setStatus("ready"));
      } catch (e) {
        console.error(e);
        setFailed(true);
        setMode("2d");
      }
    };
    // Dua frame: layar muat sempat tergambar sebelum pembuatan dunia memblokir thread utama.
    raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(start);
    });
    return () => {
      cancelAnimationFrame(raf);
      session.setLocator(null);
      game?.dispose();
      gameRef.current = null;
    };
  }, [mode, touch, touchInput, session, loaded, qaTester]);

  // Progres dipakai bersama oleh Hub 3D dan Mode 2D.
  useEffect(() => {
    let cancelled = false;
    void session.load().then(() => {
      if (!cancelled) setLoaded(true);
    });
    const flush = () => void session.flush();
    const onHidden = () => {
      if (document.hidden) flush();
    };
    window.addEventListener("online", flush);
    document.addEventListener("visibilitychange", onHidden);
    return () => {
      cancelled = true;
      window.removeEventListener("online", flush);
      document.removeEventListener("visibilitychange", onHidden);
      flush();
    };
  }, [session]);

  // Progres yang baru tiba belakangan: area yang sedang diinjak dikirim lagi.
  useEffect(() => {
    if (sync === "saved") gameRef.current?.resendAreas();
  }, [sync]);

  useEffect(() => {
    if (sync === "save-failed") {
      setToast({ id: Date.now(), text: "Progres belum tersimpan. Akan dicoba lagi otomatis." });
    }
  }, [sync]);

  useEffect(() => {
    if (status === "ready") gameRef.current?.setCrystals(crystalState(progress));
  }, [progress, status]);

  useEffect(() => {
    if (!uid) return;
    let active = true;
    wardrobe(uid)
      .then(({ avatar, look }) => {
        if (active) {
          avatarRef.current = { ...avatar, look, style: avatarStyle(uid) };
          gameRef.current?.setAvatar(avatarRef.current);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [uid]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Kehadiran multiplayer: kirim posisi sendiri dan terima pemain lain selama Hub 3D terbuka dan tab
  // terlihat. Saat tab tersembunyi, node sendiri dihapus dan langganan dihentikan (hemat kuota unduhan).
  const [presence, setPresence] = useState<PresenceSink | null>(null);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (!uid || mode === "2d") return;
    const controller = new AbortController();
    let sink: PresenceSink | null = null;
    void connectPresence(uid, controller.signal).then((s) => {
      if (controller.signal.aborted || !s) return s?.dispose();
      sink = s;
      s.onReconnect(() => gameRef.current?.resetPresence());
      setPresence(s);
    });
    return () => {
      controller.abort();
      setPresence(null);
      sink?.dispose();
    };
  }, [uid, mode]);

  useEffect(() => {
    if (!presence || !tabVisible) {
      if (presence) presence.leave();
      presenceRef.current = null;
      gameRef.current?.remoteClear();
      return;
    }
    gameRef.current?.resetPresence();
    presenceRef.current = presence;
    if (status !== "ready") return;
    const stop = presence.subscribe({
      onUpsert: (id, state) => gameRef.current?.remoteUpsert(id, state),
      onRemove: (id) => gameRef.current?.remoteRemove(id),
    });
    return () => {
      stop();
      presenceRef.current = null;
      gameRef.current?.remoteClear();
    };
  }, [presence, tabVisible, status]);

  useEffect(() => {
    const open = talk !== null || guardian || journalOpen || practiceOpen || qaOpen || storyOpen;
    gameRef.current?.setPaused(open);
    if (open) touchInput.releaseAll();
  }, [talk, guardian, journalOpen, practiceOpen, touchInput, qaOpen, storyOpen]);

  const dialogOpen = talk !== null || guardian || storyOpen;

  // J membuka dan menutup Jurnal Misi (desktop).
  useEffect(() => {
    if (mode === "2d" || status !== "ready" || dialogOpen || practiceOpen || qaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "KeyJ" && !e.repeat && !(e.target instanceof HTMLInputElement))
        setJournalOpen((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, status, dialogOpen, practiceOpen, qaOpen]);

  const acceptQuest = (id: string) => {
    const result = session.accept(id);
    if (!result.ok) return;
    // Area yang sedang diinjak dikirim lagi pada frame berikutnya.
    gameRef.current?.resendAreas();
    showToast(describeEvents(result.events));
  };

  const changeQuality = (q: QualityLevel) => {
    qualityRef.current = q;
    setQuality(q);
    saveQuality(() => window.localStorage, q);
    gameRef.current?.setQuality(q);
  };

  const choose = (m: HubMode) => {
    setFailed(false);
    setMode(m);
    saveMode(() => window.localStorage, m);
  };

  const qaControls = qaTester && (
    <QAControls
      onDialog={setQaOpen}
      captureScreenshot={() =>
        mode === "3d" ? (gameRef.current?.captureQaScreenshot() ?? null) : null
      }
      readSnapshot={() => {
        const coordinates = mode === "3d" ? (gameRef.current?.getWorldPosition() ?? null) : null;
        const areas = [
          ...AREAS,
          ...hubGates.map((gate) => ({
            x: gate.action[0],
            z: gate.action[1],
            r: 5,
            name: "Gerbang " + gate.name,
          })),
        ];
        return {
          world: "Central Hub",
          area: coordinates ? closestArea(coordinates, areas, "Jalur Central Hub") : "Peta Hub",
          mode: mode === "3d" ? "3D" : "2D",
          coordinates,
          quality: coordinates ? quality : null,
          fps: coordinates ? qaFps.current : null,
          build: qaBuild,
          quest: tracker(progress)?.name ?? null,
        };
      }}
    />
  );

  if (mode === "2d") {
    const reason = !supported ? "unsupported" : failed ? "error" : "chosen";
    return (
      <>
        <Hub2D
          cores={cores}
          reason={reason}
          onUse3D={supported ? () => choose("3d") : undefined}
          session={session}
          progress={progress}
          sync={sync}
          loaded={loaded}
          onSavePractice={savePractice}
          storyJournal={storyJournal}
          onOpenNexus={() => setStoryOpen(true)}
        />
        {storyDialog}
        {qaControls}
      </>
    );
  }

  return (
    <>
      <AudioMenu />
      <div ref={ref} className={touch ? "game-canvas" : "game-canvas desktop"} />
      {status === "loading" && (
        <div className="hub-state" role="status">
          <div className="hub-spinner" aria-hidden="true" />
          <p>Memuat dunia…</p>
        </div>
      )}
      {touch && status === "ready" && (
        <TouchControls input={touchInput} canInteract={prompt !== null} />
      )}
      {status === "ready" && (
        <GraphicsMenu value={quality} onChange={changeQuality} onUse2D={() => choose("2d")} />
      )}
      {touch && status === "ready" && !hideHint && (
        <div className="rotate-hint">
          <span>Putar HP ke posisi mendatar agar pandangan lebih luas.</span>
          <button type="button" onClick={() => setHideHint(true)}>
            Tutup
          </button>
        </div>
      )}
      {talk && (
        <TeacherDialog
          place={talk}
          note={questNote(progress)}
          greeting={talk === "spawn" ? spawnGreeting(progress) : undefined}
          onClose={() => setTalk(null)}
        />
      )}
      {status === "ready" && !dialogOpen && !journalOpen && !practiceOpen && (
        <button type="button" className="practice-open" onClick={() => setPracticeOpen(true)}>
          Latihan soal
        </button>
      )}
      {practiceOpen && <PracticePanel onClose={closePractice} onSave={savePractice} />}
      {status === "ready" && !dialogOpen && !journalOpen && !practiceOpen && (
        <QuestTracker tracker={tracker(progress)} onOpen={() => setJournalOpen(true)} />
      )}
      {storyDialog}
      {journalOpen && (
        <QuestJournal
          story={storyJournal}
          journal={journal(progress)}
          progress={progress}
          sync={sync}
          onClose={() => setJournalOpen(false)}
        />
      )}
      {guardian && (
        <GuardianDialog
          progress={progress}
          sync={sync}
          onAccept={acceptQuest}
          onTurnIn={(id) => {
            const result = session.turnIn(id);
            if (result.ok) gameAudio.play("quest");
            showToast(describeEvents(result.events));
          }}
          onClose={() => setGuardian(false)}
        />
      )}
      {qaControls}
      {uid && (
        <button
          type="button"
          className="avatar-toggle"
          onClick={() => {
            const next = avatarRef.current.style === "female" ? "male" : "female";
            saveAvatarStyle(uid, next);
            gameAudio.play("equip");
            setAvatarChoice(next);
            avatarRef.current = { ...avatarRef.current, style: next };
            gameRef.current?.setAvatar(avatarRef.current);
            setToast({
              id: Date.now(),
              text: next === "female" ? "Avatar perempuan" : "Avatar laki-laki",
            });
          }}
        >
          Avatar {avatarChoice === "female" ? "perempuan" : "laki-laki"}
        </button>
      )}
      <div className={`hud${touch ? " touch" : ""}${stats ? " debug" : ""}`} aria-live="polite">
        {toast && <p className="hud-toast">{toast.text}</p>}
        {prompt && <p className="hud-prompt">{touch ? prompt : `Tekan E · ${prompt}`}</p>}
        {!prompt && hint && <p className="hud-prompt">{hint}</p>}
        {!touch && (
          <p className="hud-help">
            WASD / panah: gerak · Shift: lari · Spasi: lompat · E: interaksi · J: jurnal · V:
            animasi kemenangan · seret mouse: putar kamera
          </p>
        )}
        {stats && (
          <p className="hud-stats">
            {stats.fps} FPS · {stats.calls} draw · {Math.round(stats.triangles / 1000)}k segitiga ·{" "}
            {quality}
          </p>
        )}
      </div>
    </>
  );
}
