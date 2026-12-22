/** Mode tampilan Hub: 3D (WebGL) atau 2D ringan. Prioritas: ?mode= di URL, lalu pilihan tersimpan. */
export type HubMode = "3d" | "2d";

export const MODE_STORE_KEY = "mv.mode";

function parseMode(v: string | null | undefined): HubMode | null {
  return v === "3d" || v === "2d" ? v : null;
}

/** Tanpa WebGL, mode selalu 2D. Tanpa pilihan, Hub memakai 3D. */
export function resolveMode(url: string | null, stored: string | null, webgl: boolean): HubMode {
  if (!webgl) return "2d";
  return parseMode(url) ?? parseMode(stored) ?? "3d";
}

type Store = Pick<Storage, "getItem" | "setItem">;

// getStore berupa fungsi karena akses window.localStorage sendiri bisa melempar error.
export function readStoredMode(getStore: () => Store): string | null {
  try {
    return getStore().getItem(MODE_STORE_KEY);
  } catch {
    return null;
  }
}

export function saveMode(getStore: () => Store, mode: HubMode): void {
  try {
    getStore().setItem(MODE_STORE_KEY, mode);
  } catch {
    /* penyimpanan diblokir: pilihan hanya berlaku sesi ini */
  }
}
