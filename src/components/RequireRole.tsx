import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/app/authContext";
import { hasRole, roleHome } from "@/auth/permissions";
import type { Role } from "@/types";

/** Pagar sisi klien. Perlindungan sebenarnya ada di Security Rules dan Cloud Functions. */
export function RequireRole({ roles, children }: { roles: readonly Role[]; children: ReactNode }) {
  const { profile, loading } = useAuth();
  if (loading) return <p className="notice">Memuat...</p>;
  if (!profile) return <Navigate to="/login" replace />;
  if (!hasRole(profile.role, roles)) return <Navigate to={roleHome(profile.role)} replace />;
  return <>{children}</>;
}
