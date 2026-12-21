import type { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/app/authContext";
import { FEATURE_FLAGS } from "@/app/featureFlags";
import { visibleNav } from "@/app/navigation";
import { resolveHome } from "@/auth/permissions";
import { Brand } from "@/components/Brand";
import { signOutUser } from "@/firebase/auth";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";

/** Kerangka halaman setelah login: merek, navigasi berbasis flag dan peran, akun, keluar. */
export function AppShell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  const { user, profile, isAdmin } = useAuth();
  const nav = useNavigate();
  const { canInstall, install } = useInstallPrompt();
  if (!user) return null;
  const items = visibleNav(isAdmin ? "admin" : "student");
  const label = isAdmin ? "Master admin" : (profile?.publicUsername ?? "Siswa");
  return (
    <>
      <header className="shell">
        <div className="shell-top">
          <Brand to={resolveHome({ isAdmin, profile })} size={28} />
          <div className="shell-user">
            <span className="who" title={label}>
              {label}
            </span>
            {FEATURE_FLAGS.installPrompt && canInstall && (
              <button className="btn alt slim" onClick={() => void install()}>
                Pasang
              </button>
            )}
            <button
              className="btn alt slim"
              onClick={() => void signOutUser().then(() => nav("/login", { replace: true }))}
            >
              Keluar
            </button>
          </div>
        </div>
        <nav className="shell-nav" aria-label="Navigasi utama">
          {items.map((i) => (
            <NavLink key={i.id} to={i.to} className={({ isActive }) => (isActive ? "on" : "")}>
              {i.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className={wide ? "page wide" : "page"}>{children}</main>
    </>
  );
}
