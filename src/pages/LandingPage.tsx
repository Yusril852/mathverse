import { Link } from "react-router-dom";

export function LandingPage() {
  return (
    <main className="page center">
      <h1>MATHVERSE VII</h1>
      <p className="muted">Explore, Solve, Build! Matematika SMP kelas VII.</p>
      <nav className="stack">
        <Link className="btn" to="/login">
          Masuk
        </Link>
        <Link className="btn alt" to="/activate">
          Aktivasi akun siswa
        </Link>
        <Link className="btn alt" to="/status">
          Status sistem
        </Link>
      </nav>
    </main>
  );
}
