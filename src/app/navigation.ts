import { FEATURE_FLAGS, type FeatureFlag, type Flags } from "./featureFlags";
import { ROUTES } from "./routes";
import type { Role } from "@/types";

export interface NavItem {
  id: string;
  label: string;
  to: string;
  audience: Role | "both";
  /** Item tersembunyi bila flag mati. */
  flag?: FeatureFlag;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: "student-home", label: "Beranda", to: ROUTES.student, audience: "student" },
  { id: "admin-home", label: "Dasbor Admin", to: ROUTES.admin, audience: "admin" },
  { id: "hub", label: "Central Hub", to: ROUTES.hub, audience: "both", flag: "hub" },
  { id: "quests", label: "Quest", to: "/quests", audience: "student", flag: "questJournal" },
  {
    id: "achievements",
    label: "Prestasi",
    to: ROUTES.achievements,
    audience: "student",
    flag: "achievements",
  },
  {
    id: "leaderboard",
    label: "Papan Peringkat",
    to: ROUTES.leaderboard,
    audience: "both",
    flag: "leaderboard",
  },
  { id: "shop", label: "Creator Shop", to: ROUTES.shop, audience: "student", flag: "creatorShop" },
  {
    id: "status",
    label: "Status sistem",
    to: ROUTES.status,
    audience: "admin",
    flag: "systemStatus",
  },
];

export function visibleNav(
  role: Role,
  flags: Flags = FEATURE_FLAGS,
  items: readonly NavItem[] = NAV_ITEMS,
): NavItem[] {
  return items.filter(
    (i) => (i.audience === "both" || i.audience === role) && (!i.flag || flags[i.flag]),
  );
}
