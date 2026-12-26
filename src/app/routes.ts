/** Satu-satunya daftar rute. Navigasi hanya boleh menautkan ke rute yang ada di sini. */
export const ROUTES = {
  landing: "/",
  login: "/login",
  onboarding: "/onboarding",
  inactive: "/inactive",
  shop: "/shop",
  student: "/student",
  achievements: "/achievements",
  leaderboard: "/leaderboard",
  admin: "/admin",
  hub: "/hub",
  statistics: "/statistics",
  geometry: "/geometry",
  algebra: "/algebra",
  status: "/status",
} as const;

export const IMPLEMENTED_PATHS: readonly string[] = Object.values(ROUTES);
