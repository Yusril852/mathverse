import { expect, it, vi } from "vitest";
import { defaults, gameAudio, parseMix } from "./audio";

it("membatasi volume dan mengabaikan pengaturan rusak", () => {
  expect(parseMix("{")).toEqual(defaults);
  expect(parseMix("null")).toEqual(defaults);
  expect(parseMix('{"music":-12,"ambience":140,"effects":"10","muted":true}')).toEqual({
    music: 0,
    ambience: 100,
    effects: defaults.effects,
    muted: true,
  });
});

it("menunggu gestur, membatalkan dunia lama dan berhenti di tab tersembunyi", async () => {
  const doc = Object.assign(new EventTarget(), { hidden: false });
  const param = {
    value: 0,
    setTargetAtTime: vi.fn(),
    cancelScheduledValues: vi.fn(),
    setValueAtTime: vi.fn().mockReturnThis(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
  };
  const node = () => ({
    gain: param,
    frequency: param,
    Q: param,
    connect: (target: unknown) => target,
    start: vi.fn(),
    stop: vi.fn(),
  });
  const suspend = vi.fn(async () => {}),
    resume = vi.fn(async () => {});
  class Context {
    state = "suspended";
    sampleRate = 8000;
    currentTime = 1;
    createGain = node;
    createOscillator = node;
    createBiquadFilter = node;
    createBufferSource = node;
    createBuffer = () => ({ getChannelData: () => new Float32Array(10) });
    suspend = suspend;
    resume = resume;
    close = async () => {};
  }
  const fetcher = vi
    .fn<(url: string, init: RequestInit) => Promise<{ ok: boolean }>>()
    .mockResolvedValue({ ok: false });
  vi.stubGlobal("document", doc);
  vi.stubGlobal("AudioContext", Context);
  vi.stubGlobal("fetch", fetcher);
  const stop = gameAudio.listen();
  try {
    gameAudio.travel("hub");
    expect(fetcher).not.toHaveBeenCalled();
    doc.dispatchEvent(new Event("pointerdown"));
    gameAudio.travel("sky");
    expect(fetcher.mock.calls.map((c) => c[0])).toEqual(["/audio/hub.mp3", "/audio/sky.mp3"]);
    expect(fetcher.mock.calls[0]?.[1].signal?.aborted).toBe(true);
    doc.hidden = true;
    doc.dispatchEvent(new Event("visibilitychange"));
    expect(suspend).toHaveBeenCalledOnce();
    doc.hidden = false;
    doc.dispatchEvent(new Event("visibilitychange"));
    expect(resume).toHaveBeenCalledTimes(2);
  } finally {
    stop();
    vi.unstubAllGlobals();
  }
});
