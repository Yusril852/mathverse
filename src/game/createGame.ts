import { gameAudio } from "@/game/audio";
import * as coast from "./world/coast/plan";
import { stops as islands, heights } from "./world/prism/plan";
import { heightAt, stops } from "./world/forge/plan";
import { onRoad } from "./world/forge/city";
import type { PrismControls } from "@/game/world/prism/skylands";
import type { ForgeControls } from "./world/variableFactory";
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
  onInspection?: (id: string) => void;
  onStation?: (index: number) => void;
  onNexus?: () => void;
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
  restoreSurvey?: (id: string) => void;
  prism?: PrismControls;
  forge?: ForgeControls;
  setAvatar: (a: AvatarAppearance) => void;
  setQuality: (q: QualityLevel) => void;
  celebrate: () => void;
  getPosition: () => Point;
  getWorldPosition: () => { x: number; y: number; z: number };
  captureQaScreenshot: () => string | null;
  heading?: () => number;
  travel?: (index: number) => void;
  setResearch: (completed: readonly boolean[]) => void;
  setNexus: (stage: number, cores: readonly boolean[]) => void;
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
  const engine = createEngine(container, opts.quality, isForge, opts.geometry || opts.statistics);
  addLighting(engine.scene, isForge, opts.geometry, opts.statistics);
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
  const pin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.072, 0.029, 6).rotateX(Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: "#ffcc62", emissive: "#775316" }),
  );
  pin.position.set(-0.36, 0.25, 0.37);
  rig.slots.body.add(pin);
  pin.visible = false;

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
  if (!opts.onStation) {
    cam.pitch = 0.19;
    cam.focusHeight = 3.05;
  }
  if (world.prism || world.coast) {
    cam.pitch = 0.148;
    cam.focusHeight = 3.64;
  }
  if (isForge) {
    cam.pitch = 0.144;
    cam.focusHeight = 3.21;
    cam.yaw = 0;
  }
  cam.snapTo(player.x, player.y, player.z);
  function travel(index: number) {
    const dest = (world.coast ? coast.stops : world.prism ? islands : stops)[index];
    if ((!world.coast && !world.forge && !world.prism) || !dest) return;
    Object.assign(player, createPlayer(dest[0] - 90, dest[1] - 90 + (index ? 2 : 0)));
    cam.yaw = 0;
    cam.pitch = 0.144;
    cam.snapTo(
      player.x,
      world.coast
        ? coast.heights.get(dest)!
        : world.prism
          ? heights.get(dest)!
          : heightAt(player.x + 90, player.z + 90),
      player.z,
    );
    opts.touch?.releaseAll();
  }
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
  let stride = 0;

  let paused = false;
  let elapsed = 0;
  const publisher = new PresencePublisher();
  const crowd = new RemoteCrowd((uid) => opts.onRemoteNeedsProfile?.(uid));
  crowd.setQuality(opts.quality);
  engine.scene.add(crowd.object);
  const act = (it: Interactable) => {
    gameAudio.play("npc");
    if (it.action.type === "nexus") {
      anim.play("interact");
      opts.onNexus?.();
      return;
    }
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
    if (world.forge || world.prism || world.coast) opts.onInspection?.(it.id);
    opts.onMessage(it.action.text);
    anim.play(it.action.type === "celebrate" ? "victory" : "interact");
  };

  let statsStarted = performance.now();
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

    const elevation = world.prism?.land(player) ?? world.coast?.land(player) ?? 0;
    if (world.forge && !onRoad(player.x + 90, player.z + 90)) travel(0);
    const groundY = world.forge ? heightAt(player.x + 90, player.z + 90) : elevation;
    rig.object.position.set(player.x, player.y + groundY, player.z);
    rig.object.rotation.y = player.rotY;
    const sink = opts.getPresence?.();
    if (sink) {
      const out = publisher.tick({ ...player, anim: anim.state }, Date.now());
      if (out) sink.send(out);
    }
    const speed = horizontalSpeed(player);
    if (!paused && player.grounded && speed > 0.3) {
      stride += dt * speed;
      if (stride > 1.9) {
        gameAudio.play("step");
        stride = 0;
      }
    }

    const near = findInteractable(player.x, player.z, world.interactables);
    const id = near?.id ?? null;
    if (id !== nearId) {
      nearId = id;
      opts.onPrompt(near ? near.prompt : null);
    }
    const keyAct = input.consumeInteract();
    const touchAct = touch?.consumeInteract() ?? false;
    if (!paused && (keyAct || touchAct) && near) act(near);
    if (input.consumeVictory() && !paused) anim.play("victory");

    anim.update(dt, { grounded: player.grounded, speed });
    rig.applyPose(anim.pose);

    const ground = supportHeight(
      { x: player.x, y: player.y, z: player.z, r: 0.5 },
      world.colliders,
    );
    shadow.position.set(player.x, groundY + ground + 0.03, player.z);
    shadow.scale.setScalar(1 - clamp((player.y - ground) / 6, 0, 0.5));

    world.update(paused && (isForge || world.prism || world.coast) ? 0 : dt, player.x, player.z);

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
    cam.update(dt, player.x, player.y + groundY, player.z);
    if (world.forge || world.prism || world.coast) {
      const eye = engine.camera.position;
      const dx = eye.x - player.x,
        dz = eye.z - player.z;
      for (const c of world.colliders) {
        if (c.kind !== "box" || c.top < 3 || c.maxX - c.minX < 0.3 || c.maxZ - c.minZ < 0.3)
          continue;
        if (
          c.maxX < player.x - 10 ||
          c.minX > player.x + 10 ||
          c.maxZ < player.z - 10 ||
          c.minZ > player.z + 10
        )
          continue;
        for (let f = 0.25; f <= 1; f += 0.05) {
          const x = player.x + dx * f,
            z = player.z + dz * f;
          if (x < c.minX - 0.22 || x > c.maxX + 0.22 || z < c.minZ - 0.22 || z > c.maxZ + 0.22)
            continue;
          if (Math.hypot(eye.x - player.x, eye.z - player.z) > Math.hypot(dx, dz) * f) {
            eye.x = player.x + dx * (f - 0.05);
            eye.z = player.z + dz * (f - 0.05);
            engine.camera.lookAt(player.x, player.y + groundY + 2, player.z);
          }
          break;
        }
      }
    }

    if (opts.onStats) {
      frames++;
      const now = performance.now();
      const acc = (now - statsStarted) / 1000;
      if (acc >= 0.5) {
        opts.onStats({ fps: Math.round(frames / acc), ...engine.renderStats() });
        frames = 0;
        statsStarted = now;
      }
    }
  });

  return {
    restoreSurvey: world.coast ? world.onInteract : undefined,
    prism: world.prism,
    forge: world.forge,
    setAvatar: (a) => {
      rig.setAppearance(a);
    },
    setQuality: (q) => {
      engine.setQuality(q);
      world.setQuality(q);
      crowd.setQuality(q);
    },
    celebrate: () => anim.play("victory"),
    travel: world.forge || world.prism || world.coast ? travel : undefined,
    heading: () => cam.yaw,
    getPosition: () => ({ x: player.x, z: player.z }),
    getWorldPosition: () => {
      const { x, y, z } = rig.object.position;
      return { x, y, z };
    },
    captureQaScreenshot: () => {
      // Nama dan avatar pemain lain hanya berada di grup multiplayer ini.
      const visible = crowd.object.visible;
      crowd.object.visible = false;
      try {
        return engine.captureWorld();
      } finally {
        crowd.object.visible = visible;
      }
    },
    setResearch: (completed) => world.setResearch?.(completed),
    setNexus: (stage, cores) => {
      pin.visible = stage === 3;
      world.setNexus?.(stage, cores);
    },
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
      pin.geometry.dispose();
      pin.material.dispose();
      rig.dispose();
      engine.dispose();
    },
  };
}
