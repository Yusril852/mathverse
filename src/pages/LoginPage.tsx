import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/app/authContext";
import { toLoginEmail } from "@/auth/credentials";
import { GROUP_ROLES, roleHome, type LoginGroup } from "@/auth/permissions";
import { getRoleClaim, signInWithEmail, signOutUser } from "@/firebase/auth";
import { errorMessage } from "@/services/errors";

const TABS: { id: LoginGroup; label: string; idLabel: string }[] = [
  { id: "student", label: "Siswa", idLabel: "Username" },
  { id: "teacher", label: "Guru", idLabel: "Email" },
  { id: "admin", label: "Admin", idLabel: "Email" },
  { id: "guardian", label: "Orang tua", idLabel: "Email" },
];

export function LoginPage() {
  const nav = useNavigate();
  const { profile, loading, notice } = useAuth();
  const [group, setGroup] = useState<LoginGroup>("student");
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const tab = TABS.find((t) => t.id === group) ?? TABS[0]!;

  if (!busy && !loading && profile) return <Navigate to={roleHome(profile.role)} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const user = await signInWithEmail(toLoginEmail(id, group === "student"), pw);
      const role = await getRoleClaim(user);
      if (!role || !GROUP_ROLES[group].includes(role)) {
        await signOutUser();
        setErr(`Akun ini bukan akun ${tab.label}. Pilih tab yang sesuai.`);
        return;
      }
      nav(roleHome(role), { replace: true });
    } catch (ex) {
      setErr(errorMessage(ex));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page">
      <h1>Masuk</h1>
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={t.id === group}
            className={t.id === group ? "on" : ""}
            onClick={() => setGroup(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <form onSubmit={(e) => void submit(e)} className="card">
        <label>
          {tab.idLabel}
          <input
            className="field"
            value={id}
            onChange={(e) => setId(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            required
          />
        </label>
        <label>
          Kata sandi
          <input
            className="field"
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        {(err || notice) && <p className="err">{err || notice}</p>}
        <button className="btn" disabled={busy}>
          {busy ? "Memeriksa..." : "Masuk"}
        </button>
      </form>
      {group === "student" && (
        <Link className="btn alt" to="/activate">
          Punya kode aktivasi? Aktifkan akun
        </Link>
      )}
    </main>
  );
}
