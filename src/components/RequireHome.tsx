import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/app/authContext";
import { resolveHome, type Home } from "@/auth/permissions";

/** Pagar sisi klien. Perlindungan sebenarnya ada di firestore.rules. */
export function RequireHome({ allow, children }: { allow: readonly Home[]; children: ReactNode }) {
  const { user, profile, isAdmin, loading } = useAuth();
  if (loading) return <p className="notice">Memuat...</p>;
  if (!user) return <Navigate to="/login" replace />;
  const home = resolveHome({ isAdmin, profile });
  if (!allow.includes(home)) return <Navigate to={home} replace />;
  return <>{children}</>;
}
