import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/app/authContext";
import { resolveHome } from "@/auth/permissions";
import { signInWithGoogle } from "@/firebase/auth";
import { errorMessage, isSilentAuthError } from "@/services/errors";

export function LoginPage() {
  const { user, profile, isAdmin, loading, notice } = useAuth();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  if (!busy && !loading && user) return <Navigate to={resolveHome({ isAdmin, profile })} replace />;

  const login = async () => {
    setErr("");
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (e) {
      if (!isSilentAuthError(e)) setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page center">
      <h1>MATHVERSE VII</h1>
      <p className="muted">Masuk dengan akun Google untuk mulai menjelajah.</p>
      <section className="card">
        <button className="btn" disabled={busy || loading} onClick={() => void login()}>
          {busy ? "Membuka Google..." : "Masuk dengan Google"}
        </button>
        {(err || notice) && <p className="err">{err || notice}</p>}
        <p className="muted small">
          Jika gagal masuk dari browser WhatsApp, ketuk menu titik tiga lalu pilih Buka di Chrome.
        </p>
      </section>
    </main>
  );
}
