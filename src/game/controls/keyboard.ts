const FORWARD = ["KeyW", "ArrowUp"];
const BACK = ["KeyS", "ArrowDown"];
const LEFT = ["KeyA", "ArrowLeft"];
const RIGHT = ["KeyD", "ArrowRight"];
const SPRINT = ["ShiftLeft", "ShiftRight"];
const GAME_KEYS = new Set([
  ...FORWARD,
  ...BACK,
  ...LEFT,
  ...RIGHT,
  ...SPRINT,
  "Space",
  "KeyE",
  "KeyV",
]);

export interface MoveInput {
  moveX: number;
  moveZ: number;
  sprint: boolean;
}

/** Kontrol keyboard desktop. Aksi sekali tekan (lompat, interaksi, kemenangan) dibaca lewat consume*(). */
export class KeyboardInput {
  private readonly down = new Set<string>();
  private jumpQ = false;
  private interactQ = false;
  private victoryQ = false;
  private readonly onDown = (e: Event) => this.handleDown(e as KeyboardEvent);
  private readonly onUp = (e: Event) => this.down.delete((e as KeyboardEvent).code);
  private readonly onBlur = () => this.down.clear();

  constructor(private readonly target: EventTarget) {
    target.addEventListener("keydown", this.onDown);
    target.addEventListener("keyup", this.onUp);
    target.addEventListener("blur", this.onBlur);
  }

  private handleDown(e: KeyboardEvent): void {
    const code = e.code;
    if (!code) return;
    // Mengetik jawaban tidak boleh dianggap perintah gerak.
    const tag = (e.target as { tagName?: string } | null)?.tagName;
    if (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      (code === "Space" && (tag === "BUTTON" || tag === "SUMMARY"))
    )
      return;
    if (GAME_KEYS.has(code)) e.preventDefault();
    this.down.add(code);
    if (e.repeat) return;
    if (code === "Space") this.jumpQ = true;
    else if (code === "KeyE") this.interactQ = true;
    else if (code === "KeyV") this.victoryQ = true;
  }

  private any(codes: string[]): number {
    return codes.some((c) => this.down.has(c)) ? 1 : 0;
  }

  read(): MoveInput {
    return {
      moveX: this.any(RIGHT) - this.any(LEFT),
      moveZ: this.any(FORWARD) - this.any(BACK),
      sprint: this.any(SPRINT) === 1,
    };
  }

  private take(flag: "jumpQ" | "interactQ" | "victoryQ"): boolean {
    const v = this[flag];
    this[flag] = false;
    return v;
  }
  consumeJump = () => this.take("jumpQ");
  consumeInteract = () => this.take("interactQ");
  consumeVictory = () => this.take("victoryQ");

  dispose(): void {
    this.target.removeEventListener("keydown", this.onDown);
    this.target.removeEventListener("keyup", this.onUp);
    this.target.removeEventListener("blur", this.onBlur);
    this.down.clear();
  }
}
