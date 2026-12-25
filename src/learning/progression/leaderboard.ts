import { isPublicUsername } from "@/auth/publicUsername";
import { DEFAULT_AVATAR_CONFIG } from "@/auth/onboarding";

export const BOARD_SIZE = 10;
const color = (value: unknown, fallback: string) =>
  typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;

export function publicEntry(publicUsername: unknown, avatar: unknown, xp: unknown) {
  if (
    !isPublicUsername(publicUsername) ||
    typeof xp !== "number" ||
    !Number.isSafeInteger(xp) ||
    xp <= 0
  )
    return null;
  return { publicUsername, avatar: publicAvatar(avatar), xp };
}

export function publicAvatar(avatar: unknown) {
  const a = avatar as { skin?: unknown; shirt?: unknown } | null;
  return {
    preset: "explorer",
    skin: color(a?.skin, DEFAULT_AVATAR_CONFIG.skin),
    shirt: color(a?.shirt, DEFAULT_AVATAR_CONFIG.shirt),
  };
}
export type Entry = NonNullable<ReturnType<typeof publicEntry>>;
export function rankEntries(rows: Entry[]) {
  let rank = 0;
  return [...rows]
    .sort((a, b) => b.xp - a.xp || a.publicUsername.localeCompare(b.publicUsername))
    .slice(0, BOARD_SIZE)
    .map((row, i, list) => {
      if (row.xp !== list[i - 1]?.xp) rank = i + 1;
      return { ...row, rank };
    });
}
