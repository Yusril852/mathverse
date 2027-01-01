export type WorldSound = "hub" | "forge" | "sky" | "islands";
export const defaults = { music: 36, ambience: 24, effects: 56, muted: false };
type Mix = typeof defaults;
const key = "mv.audio.v1";
const channels = ["music", "ambience", "effects"] as const;

export function parseMix(raw: string | null): Mix {
  const mix = { ...defaults };
  try {
    const value = JSON.parse(raw ?? "{}");
    for (const k of channels) {
      if (Number.isFinite(value[k])) mix[k] = Math.min(100, Math.max(0, value[k]));
    }
    mix.muted = value.muted === true;
  } catch {
    /* Preferensi rusak tidak boleh menghalangi permainan. */
  }
  return mix;
}

const profiles = {
  hub: [650, 0.7, 0.23],
  forge: [155, 3, 1.55],
  sky: [1250, 1.7, 0.14],
  islands: [415, 0.45, 0.09],
} as const;
const cues = {
  step: [110, 48, 0.075],
  npc: [460, 610, 0.13],
  portal: [180, 920, 0.57],
  correct: [660, 990, 0.22],
  incorrect: [295, 196, 0.21],
  equip: [1120, 560, 0.12],
  quest: [392, 784, 0.38],
  level: [523, 1568, 0.55],
  core: [330, 1320, 0.8],
} as const;

function createBus(ctx: AudioContext) {
  const gain = ctx.createGain();
  gain.gain.value = 0;
  gain.connect(ctx.destination);
  return gain;
}

function createMixer() {
  const ctx = new AudioContext({ latencyHint: "interactive", sampleRate: 32000 });
  return { ctx, music: createBus(ctx), ambience: createBus(ctx), effects: createBus(ctx) };
}
type Mixer = ReturnType<typeof createMixer>;

// Angin, uap, dan ombak memakai derau tersaring dengan modulasi lambat.
function atmosphere(m: Mixer, world: WorldSound) {
  const { ctx } = m;
  const [frequency, resonance, rate] = profiles[world];
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = frequency;
  filter.Q.value = resonance;
  const wave = ctx.createOscillator();
  wave.frequency.value = rate;
  const depth = ctx.createGain();
  depth.gain.value = 0.04;
  const air = ctx.createGain();
  air.gain.value = 0.08;
  wave.connect(depth).connect(air.gain);
  source.connect(filter).connect(air).connect(m.ambience);
  source.start();
  wave.start();
  return () => {
    air.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    depth.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    source.stop(ctx.currentTime + 0.5);
    wave.stop(ctx.currentTime + 0.5);
  };
}

class AudioManager {
  private mixer?: Mixer;
  private world?: WorldSound;
  private request?: AbortController;
  private fade?: () => void;
  private wind?: () => void;
  private mix = { ...defaults };

  constructor() {
    try {
      this.mix = parseMix(localStorage.getItem(key));
    } catch {
      /* sesi privat */
    }
  }
  settings = () => this.mix;
  update(mix: Mix) {
    this.mix = mix;
    try {
      localStorage.setItem(key, JSON.stringify(mix));
    } catch {
      /* memori saja */
    }
    this.unlock();
    this.apply();
  }
  private apply() {
    try {
      this.sync();
    } catch {
      /* Audio tidak wajib untuk bermain. */
    }
  }
  private sync() {
    const m = this.mixer;
    if (!m) return;
    for (const k of channels)
      m[k].gain.setTargetAtTime(this.mix.muted ? 0 : this.mix[k] / 100, m.ctx.currentTime, 0.025);
    if (!this.world || this.mix.muted) return;
    if (this.mix.ambience && !this.wind) this.wind = atmosphere(m, this.world);
    if (this.mix.music && !this.request) void this.load(m, this.world);
  }
  private async load(m: Mixer, world: WorldSound) {
    const req = new AbortController();
    this.request = req;
    try {
      const res = await fetch("/audio/" + world + ".mp3", { signal: req.signal });
      if (!res.ok) throw new Error("audio");
      const buffer = await m.ctx.decodeAudioData(await res.arrayBuffer());
      if (req.signal.aborted) return;
      const source = m.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const gain = m.ctx.createGain();
      const now = m.ctx.currentTime;
      gain.gain.setValueAtTime(0, now).linearRampToValueAtTime(1, now + 1.3);
      source.connect(gain).connect(m.music);
      source.start();
      this.fade?.();
      this.fade = () => {
        const time = m.ctx.currentTime;
        const current = gain.gain.value;
        gain.gain.cancelScheduledValues(time);
        gain.gain.setValueAtTime(current, time);
        gain.gain.setTargetAtTime(0, time, 0.43);
        source.stop(time + 2);
      };
    } catch {
      if (!req.signal.aborted) {
        req.abort();
        this.fade?.();
        this.fade = undefined;
      }
    }
  }
  private unlock = () => {
    if (document.hidden || !this.world || this.mix.muted) return;
    try {
      if (!this.mixer) {
        this.mixer = createMixer();
        this.apply();
      }
      if (this.mixer.ctx.state !== "running") void this.mixer.ctx.resume().catch(() => undefined);
    } catch {
      /* Web Audio opsional */
    }
  };
  private visibility = () => {
    if (document.hidden) void this.mixer?.ctx.suspend().catch(() => undefined);
    else if (this.mixer) this.unlock();
  };
  private retry = () => {
    if (this.request && !this.fade && this.request.signal.aborted) {
      this.request = undefined;
      this.apply();
    }
  };
  listen() {
    document.addEventListener("pointerdown", this.unlock, true);
    document.addEventListener("keydown", this.unlock, true);
    document.addEventListener("click", this.unlock, true);
    document.addEventListener("visibilitychange", this.visibility);
    globalThis.addEventListener?.("online", this.retry);
    return () => {
      document.removeEventListener("pointerdown", this.unlock, true);
      document.removeEventListener("keydown", this.unlock, true);
      document.removeEventListener("click", this.unlock, true);
      document.removeEventListener("visibilitychange", this.visibility);
      globalThis.removeEventListener?.("online", this.retry);
      this.travel();
      void this.mixer?.ctx.close().catch(() => undefined);
      this.mixer = undefined;
    };
  }
  travel(world?: WorldSound) {
    if (world === this.world) return;
    this.request?.abort();
    this.request = undefined;
    this.wind?.();
    this.wind = undefined;
    const previous = this.world;
    this.world = world;
    if (!world || this.mix.muted || !this.mix.music) {
      this.fade?.();
      this.fade = undefined;
    }
    if (previous && world) this.play("portal");
    this.apply();
  }
  play(cue: keyof typeof cues, stage?: number) {
    const m = this.mixer;
    if (!m || document.hidden || this.mix.muted || !this.mix.effects || m.ctx.state !== "running")
      return;
    try {
      const [from, to, duration] = cues[cue];
      const pitch = stage === undefined ? undefined : [392, 494, 587][stage];
      const t = m.ctx.currentTime;
      const voice = m.ctx.createOscillator();
      voice.type = cue === "step" || cue === "equip" ? "triangle" : "sine";
      const volume = m.ctx.createGain();
      voice.frequency.setValueAtTime(pitch ?? from, t);
      voice.frequency.exponentialRampToValueAtTime(pitch ?? to, t + duration * 0.65);
      volume.gain
        .setValueAtTime(0, t)
        .linearRampToValueAtTime(cue === "step" ? 0.045 : 0.1, t + 0.008);
      volume.gain.exponentialRampToValueAtTime(0.0001, t + (pitch ? 0.24 : duration));
      voice.connect(volume).connect(m.effects);
      voice.start(t);
      voice.stop(t + (pitch ? 0.25 : duration + 0.01));
    } catch {
      /* Suara tak boleh memblokir aksi. */
    }
  }
}

export const gameAudio = new AudioManager();
