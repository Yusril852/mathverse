import { ADMIN_EMAIL } from "@/school/constants";

/** Admin = email Google terverifikasi yang sama (huruf kecil) dengan ADMIN_EMAIL. */
export function isAdminIdentity(
  email: string | null | undefined,
  verified: boolean | undefined,
): boolean {
  return (
    verified === true && typeof email === "string" && email.trim().toLowerCase() === ADMIN_EMAIL
  );
}
