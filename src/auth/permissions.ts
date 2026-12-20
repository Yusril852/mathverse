import type { Role } from "@/types";

export type LoginGroup = "student" | "teacher" | "admin" | "guardian";

export const GROUP_ROLES: Record<LoginGroup, readonly Role[]> = {
  student: ["student"],
  teacher: ["teacher"],
  admin: ["schoolAdmin", "superAdmin"],
  guardian: ["guardian"],
};

const HOME: Record<Role, string> = {
  student: "/student",
  teacher: "/teacher",
  schoolAdmin: "/admin",
  superAdmin: "/admin",
  guardian: "/guardian",
};

export const roleHome = (role: Role): string => HOME[role];
export const isRole = (v: unknown): v is Role => typeof v === "string" && Object.hasOwn(HOME, v);
export const hasRole = (role: Role | undefined, allowed: readonly Role[]): boolean =>
  role !== undefined && allowed.includes(role);
