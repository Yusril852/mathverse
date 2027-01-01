import { useState } from "react";
import { PracticePanel } from "@/components/practice/PracticePanel";
import { Link } from "react-router-dom";
import { useAuth } from "@/app/authContext";
import { resolveHome } from "@/auth/permissions";
import { NexusMap } from "@/components/NexusMap";
import { Brand } from "@/components/Brand";

const KINGDOMS = [
  { name: "Kerajaan Aljabar", topic: "Bentuk aljabar", color: "var(--emerald)" },
  { name: "Kerajaan Geometri", topic: "Sudut dan kesebangunan", color: "var(--purple)" },
  { name: "Kerajaan Statistika", topic: "Data dan diagram", color: "var(--gold)" },
] as const;

const STEPS = [
  "Masuk dengan akun Google yang diundang sekolah.",
  "Isi sekolah, kelas, dan namamu satu kali. Kamu mendapat nama samaran.",
  "Buka Central Hub. Pilih mode 2D atau 3D dan temui Math Guardian.",
] as const;

export function LandingPage() {
  const { user, profile, isAdmin, loading } = useAuth();
  const [practice, open] = useState(false);
  const signedIn = !loading && user !== null;
  return (
    <>
      <header className="shell">
        <div className="shell-top">
          <Brand size={28} />
        </div>
      </header>
      <main className="page">
        <section className="hero">
          <h1>The Lost Nexus</h1>
          <p className="lead">Nyalakan kembali tiga Core lewat 12 misi matematika kelas VII.</p>
          <NexusMap />
          <Link className="btn" to={signedIn ? resolveHome({ isAdmin, profile }) : "/login"}>
            {signedIn ? "Lanjutkan" : "Masuk dengan Google"}
          </Link>
          <button className="btn alt" onClick={() => open(true)}>
            Latihan tanpa internet
          </button>
          <p className="muted small">
            Bisa digunakan setelah aplikasi tersimpan di perangkat. Tanpa login, XP, atau
            penyimpanan hasil.
          </p>
          {practice && <PracticePanel onClose={() => open(false)} />}
        </section>

        <section>
          <h2>Tiga kerajaan</h2>
          <ul className="kingdoms">
            {KINGDOMS.map((k) => (
              <li key={k.name} style={{ borderColor: k.color }}>
                <b>{k.name}</b>
                <span className="muted small">{k.topic}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Cara mulai</h2>
          <ol className="steps">
            {STEPS.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </section>

        <p className="muted small">
          Hanya nama samaranmu yang terlihat oleh pemain lain. Nama asli, sekolah, dan kelasmu tetap
          privat.
        </p>
      </main>
    </>
  );
}
