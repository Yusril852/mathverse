import type { Role, UserProfile } from "@/types";

export const isRole = (v: unknown): v is Role => v === "admin" || v === "student";

export type Home = "/admin" | "/onboarding" | "/inactive" | "/student";

interface HomeInput {
  isAdmin: boolean;
  profile: Pick<UserProfile, "isActive" | "onboardingCompleted"> | null;
}

/** Satu-satunya tempat yang menentukan ke mana pengguna yang sudah login diarahkan. */
export function resolveHome({ isAdmin, profile }: HomeInput): Home {
  if (isAdmin) return "/admin";
  if (!profile) return "/onboarding";
  if (profile.isActive === false) return "/inactive";
  if (profile.onboardingCompleted !== true) return "/onboarding";
  return "/student";
}
