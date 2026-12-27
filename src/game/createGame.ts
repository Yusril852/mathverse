import type { PrismControls } from "@/game/world/prism/skylands";
import type { ForgeControls } from "./world/variableFactory";
import { workwear } from "./world/forge/outfit";
import { factory } from "./world/factory";
import * as THREE from "three";
import type { QualityLevel } from "@/config/quality";
import { AnimationController } from "./avatar/animation";
import { createAvatarRig, type AvatarAppearance } from "./avatar/createAvatar";
import { ThirdPersonCamera } from "./camera/thirdPersonCamera";
import { KeyboardInput } from "./controls/keyboard";
import { combineMove, type TouchInput } from "./controls/touch";
import { CRYSTAL_KIND } from "@/content/quests";
import { supportHeight } from "./engine/collision";
import { createEngine } from "./engine/createEngine";
import { clamp } from "./engine/mathUtils";
import { createPlayer, horizontalSpeed, updatePlayer } from "./engine/player";
import { findInteractable, type Interactable } from "./interaction";
import { AreaTracker } from "./quests/tracker";
import { startPoint, type Point } from "./quests/checkpoint";
import type { Checkpoint, GameEvent } from "./quests/types";
import type { CrystalState } from "./quests/view";
import { createCrystalField } from "./world/crystals";
import { RemoteCrowd, type RemoteProfile } from "./net/crowd";
import { PresencePublisher } from "./net/publisher";
import type { TeacherPlaceId } from "./npc/teacherData";
import type { PresenceState } from "./net/presence";
import { addLighting } from "./world/lighting";
import { buildHubWorld } from "./world/hubWorld";

export interface GameStats {
  fps: number;
  calls: number;
  triangles: number;
}

export interface GameOptions {
  statistics?: boolean;
  geometry?: boolean;
  onStation?: (index: number) => void;
  quality: QualityLevel;
  avatar: AvatarAppearance;
  /** Titik mulai tersimpan; diabaikan bila tidak aman. */
  checkpoint?: Checkpoint | null;
  /** Sumber input sentuh tambahan; keyboard tetap aktif. */
  touch?: TouchInput;
  onPrompt: (text: string | null) => void;
  onMessage: (text: string) => void;
  /** Penerima posisi sendiri untuk multiplayer. Dibaca tiap frame; null berarti kehadiran mati. */
  getPresence?: () => { send: (s: PresenceState) => void } | null;
  /** Dipanggil sekali per pemain lain saat pertama kali terlihat, agar profil publiknya dimuat. */
  onRemoteNeedsProfile?: (uid: string) => void;
  /** Dipanggil saat pemain mengajak bicara guru di sebuah tempat. */
  onTalk: (place: TeacherPlaceId) => void;
  /** Dipanggil saat pemain menyapa Math Guardian. */
  onGuardian: () => void;
  /** Kejadian dunia untuk mesin misi (talk, visit, interact, collect). */
  onQuestEvent: (event: GameEvent) => void;
  /** Petunjuk tanpa aksi (mis. kristal yang misinya belum diambil). */
  onHint: (text: string | null) => void;
  /** Hanya dipanggil bila diberikan (mode debug). */
  onStats?: (s: GameStats) => void;
}

export interface Game {
  prism?: PrismControls;
  forge?: ForgeControls;
  setAvatar: (a: AvatarAppearance) => void;
  setQuality: (q: QualityLevel) => void;
  celebrate: () => void;
  getPosition: () => Point;
  setCrystals: (state: CrystalState) => void;
  /** Kirim ulang `visit` untuk area yang sedang diinjak (dipanggil setelah misi diambil). */
  resendAreas: () => void;
  /** Kirim ulang posisi pada frame berikutnya (koneksi pulih atau tab kembali aktif). */
  resetPresence: () => void;
  /** Pemain lain dari RTDB. */
  remoteUpsert: (uid: string, state: PresenceState) => void;
  remoteRemove: (uid: string) => void;
  remoteClear: () => void;
  setRemoteProfile: (uid: string, profile: RemoteProfile) => void;
  /** Saat dijeda (mis. dialog terbuka), pemain diam dan input diabaikan. */
  setPaused: (paused: boolean) => void;
  dispose: () => void;
}

/** Merakit engine, dunia, avatar, kontrol keyboard dan sentuh, kamera, dan animasi menjadi satu sesi permainan. */
export function createGame(container: HTMLElement, opts: GameOptions): Game {
  const isForge = !!opts.onStation && !opts.geometry && !opts.statistics;
  const engine = createEngine(container, opts.quality, isForge, opts.geometry);
  addLighting(engine.scene, isForge);
  const world = opts.onStation
    ? factory(engine.scene, opts.geometry, opts.statistics)
    : buildHubWorld(engine.scene);
  world.setQuality(opts.quality);
  const crystals = createCrystalField();
  if (opts.onStation) crystals.setState({ mode: "done", found: [] });
  engine.scene.add(crystals.object);
  const areas = new AreaTracker();
  let hint: number | null = null;
  const rig = createAvatarRig(opts.avatar);
  engine.scene.add(rig.object);
  const wear = isForge || world.prism ? workwear(rig, opts.avatar) : undefined;

  // Bayangan bulat murah (tanpa shadow map); mengecil saat pemain melompat.
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.9, 16),
    new THREE.MeshBasicMaterial({
      color: "#000000",
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  engine.scene.add(shadow);

  const start = startPoint(opts.checkpoint ?? null, world);
  const player = createPlayer(start.x, start.z, world.spawn.rotY);
  const input = new KeyboardInput(window);
  const cam = new ThirdPersonCamera(engine.camera);
  if (world.prism) {
    cam.pitch = 0.148;
    cam.focusHeight = 3.64;
  }
  if (isForge) {
    cam.pitch = 0.144;
    cam.focusHeight = 3.21;
    cam.yaw = engine.camera.aspect < 0.85 ? 0.28 : 0.03;
  }
  cam.snapTo(player.x, player.y, player.z);
  const anim = new AnimationController();

  // Putar kamera dengan menyeret mouse (sentuhan ditangani TouchInput).
  const el = engine.canvas;
  let dragging = false;
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    dragging = true;
    el.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (dragging) cam.rotate(e.movementX, e.movementY);
  };
  const onUp = () => {
    dragging = false;
  };
  const onMenu = (e: Event) => e.preventDefault();
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onUp);
  el.addEventListener("contextmenu", onMenu);

  let nearId: string | null = null;
  let frames = 0;
  let acc = 0;

  let paused = false;
  let elapsed = 0;
  const publisher = new PresencePublisher();
  const crowd = new RemoteCrowd((uid) => opts.onRemoteNeedsProfile?.(uid));
  crowd.setQuality(opts.quality);
  engine.scene.add(crowd.object);
  const act = (it: Interactable) => {
    if (it.action.type === "teacher" || it.action.type === "info") {
      anim.play("interact");
      opts.onQuestEvent({
        type: it.action.type === "teacher" ? "talk" : "interact",
        target: it.id,
      });
      opts.onTalk(it.action.place);
      return;
    }
    if (it.action.type === "guardian") {
      world.onInteract(it.id);
      anim.play("interact");
      if (opts.onStation) opts.onStation(Number(it.id));
      else opts.onGuardian();
      return;
    }
    world.onInteract(it.id);
    opts.onMessage(it.action.text);
    anim.play(it.action.type === "celebrate" ? "victory" : "interact");
  };

  const off = engine.onFrame((dt) => {
    const touch = opts.touch;
    const rawMove = touch ? combineMove(input.read(), touch.read()) : input.read();
    const move = paused ? { moveX: 0, moveZ: 0, sprint: false } : rawMove;
    // Kedua sumber selalu dikonsumsi agar tidak ada aksi tertunda.
    const keyJump = input.consumeJump();
    const touchJump = touch?.consumeJump() ?? false;
    const look = touch?.consumeLook();
    if (look && !paused) cam.rotate(look.x, look.y);
    updatePlayer(
      player,
      { ...move, jump: !paused && (keyJump || touchJump) },
      cam.yaw,
      world.colliders,
      dt,
      world.bound,
    );

    world.prism?.land(player);
    rig.object.position.set(player.x, player.y, player.z);
    rig.object.rotation.y = player.rotY;
    const sink = opts.getPresence?.();
    if (sink) {
      const out = publisher.tick({ ...player, anim: anim.state }, Date.now());
      if (out) sink.send(out);
    }
    const speed = horizontalSpeed(player);

    const near = findInteractable(player.x, player.z, world.interactables);
    const id = near?.id ?? null;
    if (id !== nearId) {
      nearId = id;
      opts.onPrompt(near ? near.prompt : null);
    }
    const keyAct = input.consumeInteract();
    const touchAct = touch?.consumeInteract() ?? false;
    if (!paused && (keyAct || touchAct) && near) act(near);
    if (input.consumeVictory()) anim.play("victory");

    anim.update(dt, { grounded: player.grounded, speed });
    rig.applyPose(anim.pose);

    const ground = supportHeight(
      { x: player.x, y: player.y, z: player.z, r: 0.5 },
      world.colliders,
    );
    shadow.position.set(player.x, ground + 0.03, player.z);
    shadow.scale.setScalar(1 - clamp((player.y - ground) / 6, 0, 0.5));

    world.update(paused && (isForge || world.prism) ? 0 : dt, player.x, player.z);

    for (const target of areas.update(player.x, player.z)) {
      opts.onQuestEvent({ type: "visit", target });
    }
    const got = paused ? null : crystals.pickup(player.x, player.z);
    if (got) opts.onQuestEvent({ type: "collect", target: CRYSTAL_KIND, id: got });
    const nextHint = crystals.hintAt(player.x, player.z);
    if (nextHint !== hint) {
      hint = nextHint;
      opts.onHint(
        hint === null ? null : `Kristal Angka ${hint}: terbuka lewat misi dari Math Guardian`,
      );
    }
    elapsed += dt;
    crystals.update(elapsed, engine.camera.position);
    crowd.update(dt, performance.now(), player.x, player.z);
    cam.update(dt, player.x, player.y, player.z);

    if (opts.onStats) {
      frames++;
      acc += dt;
      if (acc >= 0.5) {
        opts.onStats({ fps: Math.round(frames / acc), ...engine.renderStats() });
        frames = 0;
        acc = 0;
      }
    }
  });

  return {
    prism: world.prism,
    forge: world.forge,
    setAvatar: (a) => {
      rig.setAppearance(a);
      wear?.(a);
    },
    setQuality: (q) => {
      engine.setQuality(q);
      world.setQuality(q);
      crowd.setQuality(q);
    },
    celebrate: () => anim.play("victory"),
    getPosition: () => ({ x: player.x, z: player.z }),
    setCrystals: (state) => crystals.setState(state),
    resendAreas: () => areas.reset(),
    resetPresence: () => publisher.reset(),
    remoteUpsert: (uid, state) => crowd.upsert(uid, state, performance.now()),
    remoteRemove: (uid) => crowd.remove(uid),
    remoteClear: () => crowd.clear(),
    setRemoteProfile: (uid, profile) => crowd.setProfile(uid, profile),
    setPaused: (p) => {
      paused = p;
    },
    dispose: () => {
      off();
      input.dispose();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("contextmenu", onMenu);
      crowd.dispose();
      rig.dispose();
      engine.dispose();
    },
  };
}
