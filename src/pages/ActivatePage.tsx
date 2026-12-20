import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  normalizeUsername,
  usernameToEmail,
  validateActivationCode,
  validateNickname,
  validatePassword,
  validateUsername,
} from "@/auth/credentials";
import { signInWithEmail } from "@/firebase/auth";
import { activateStudent } from "@/services/accounts";
import { errorMessage } from "@/services/errors";

export function ActivatePage() {
  const nav = useNavigate();
  const [f, setF] = useState({ code: "", username: "", nickname: "", pw: "", pw2: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) =>
    setF({ ...f, [k]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const bad =
      validateActivationCode(f.code) ??
      validateUsername(f.username) ??
      validateNickname(f.nickname) ??
      validatePassword(f.pw) ??
      (f.pw !== f.pw2 ? "Kata sandi tidak sama." : null);
    if (bad) return setErr(bad);
    setErr("");
    setBusy(true);
    try {
      const username = normalizeUsername(f.username);
      await activateStudent({
        code: f.code.trim().toUpperCase(),
        username,
        nickname: f.nickname.trim(),
        password: f.pw,
      });
      await signInWithEmail(usernameToEmail(username), f.pw);
      nav("/student", { replace: true });
    } catch (ex) {
      setErr(errorMessage(ex));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page">
      <h1>Aktivasi akun siswa</h1>
      <p className="muted">
        Minta kode aktivasi dari gurumu. Pakai nama panggilan, bukan nama lengkap.
      </p>
      <form onSubmit={(e) => void submit(e)} className="card">
        <label>
          Kode aktivasi
          <input
            className="field"
            value={f.code}
            onChange={set("code")}
            maxLength={8}
            autoCapitalize="characters"
          />
        </label>
        <label>
          Username (untuk masuk)
          <input
            className="field"
            value={f.username}
            onChange={set("username")}
            autoCapitalize="none"
            maxLength={16}
          />
        </label>
        <label>
          Nama panggilan
          <input className="field" value={f.nickname} onChange={set("nickname")} maxLength={12} />
        </label>
        <label>
          Kata sandi
          <input
            className="field"
            type="password"
            value={f.pw}
            onChange={set("pw")}
            autoComplete="new-password"
          />
        </label>
        <label>
          Ulangi kata sandi
          <input
            className="field"
            type="password"
            value={f.pw2}
            onChange={set("pw2")}
            autoComplete="new-password"
          />
        </label>
        {err && <p className="err">{err}</p>}
        <button className="btn" disabled={busy}>
          {busy ? "Memproses..." : "Aktifkan"}
        </button>
      </form>
      <Link className="btn alt" to="/login">
        Sudah punya akun? Masuk
      </Link>
    </main>
  );
}
