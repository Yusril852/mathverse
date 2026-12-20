import { useEffect, useState } from "react";
import { useAuth } from "@/app/authContext";
import { AccountBar } from "@/components/AccountBar";
import { listChildren } from "@/services/classes";
import { errorMessage } from "@/services/errors";
import type { UserProfile } from "@/types";

export function GuardianPage() {
  const { profile } = useAuth();
  const [kids, setKids] = useState<UserProfile[] | null>(null);
  const [err, setErr] = useState("");
  const uid = profile?.uid;
  useEffect(() => {
    if (uid)
      listChildren(uid)
        .then(setKids)
        .catch((e) => setErr(errorMessage(e)));
  }, [uid]);

  return (
    <>
      <AccountBar />
      <main className="page">
        <h1>Anak saya</h1>
        {err && <p className="err">{err}</p>}
        {kids?.length === 0 && <p className="muted">Belum ada siswa yang ditautkan.</p>}
        {kids?.map((k) => (
          <section className="card" key={k.uid}>
            <b>{k.nickname}</b> <span className="muted">{k.username}</span>
            <p className="muted">
              Persetujuan pembelian dan laporan belajar menyusul di fase berikutnya.
            </p>
          </section>
        ))}
      </main>
    </>
  );
}
