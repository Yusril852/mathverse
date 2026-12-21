import { useState } from "react";
import { Link } from "react-router-dom";
import { isFirebaseConfigured, missingEnvKeys } from "@/config/env";
import { checkFirebase, type HealthReport } from "@/firebase/health";
import { useAuth } from "@/app/authContext";
import { Brand } from "@/components/Brand";

export function SystemStatusPage() {
  const { user, loading } = useAuth();
  const [report, setReport] = useState<HealthReport | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    setReport(await checkFirebase());
    setBusy(false);
  };

  return (
    <main className="page narrow">
      <Brand size={32} />
      <h1>Status sistem</h1>
      <ul>
        <li>
          Env Firebase: {isFirebaseConfigured ? "lengkap" : `kurang ${missingEnvKeys.join(", ")}`}
        </li>
        <li>
          Login: {loading ? "memeriksa..." : user ? `masuk sebagai ${user.uid}` : "belum masuk"}
        </li>
        <li>Firestore: {report ? `${report.firestore}. ${report.detail}` : "belum dites"}</li>
      </ul>
      <button className="btn" onClick={run} disabled={busy}>
        {busy ? "Menguji..." : "Tes koneksi Firebase"}
      </button>
      <Link className="btn alt" to="/">
        Kembali
      </Link>
    </main>
  );
}
