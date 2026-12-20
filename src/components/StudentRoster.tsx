import { useCallback, useEffect, useState } from "react";
import {
  createAccount,
  createStudentInvites,
  resetStudentPassword,
  setAccountActive,
} from "@/services/accounts";
import { listOpenInvites, listStudents } from "@/services/classes";
import { errorMessage } from "@/services/errors";
import { validatePassword } from "@/auth/credentials";
import type { InviteDoc, UserProfile } from "@/types";

/** Daftar siswa satu kelas, kode aktivasi, reset sandi, nonaktifkan, dan akun wali. */
export function StudentRoster({ schoolId, classId }: { schoolId: string; classId: string }) {
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [invites, setInvites] = useState<InviteDoc[]>([]);
  const [labels, setLabels] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [s, i] = await Promise.all([
        listStudents(schoolId, classId),
        listOpenInvites(schoolId, classId),
      ]);
      setStudents(s);
      setInvites(i);
    } catch (e) {
      setMsg(errorMessage(e));
    }
  }, [schoolId, classId]);
  useEffect(() => {
    void load();
  }, [load]);

  const run = async (fn: () => Promise<string | void>) => {
    setBusy(true);
    setMsg("");
    try {
      const out = await fn();
      if (out) setMsg(out);
      await load();
    } catch (e) {
      setMsg(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const makeInvites = () =>
    run(async () => {
      const list = labels
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      if (list.length === 0) throw new Error("Isi minimal satu baris (boleh nomor absen).");
      const { invites: made } = await createStudentInvites({ classId, labels: list });
      setLabels("");
      return (
        "Kode baru (bagikan ke siswa):\n" + made.map((m) => `${m.code}  ${m.label}`).join("\n")
      );
    });

  return (
    <section className="card">
      <h3>Siswa ({students.length})</h3>
      <table className="table">
        <tbody>
          {students.map((s) => (
            <tr key={s.uid}>
              <td>
                <b>{s.nickname}</b>
                <div className="muted">
                  {s.username} {s.rosterLabel ? `· ${s.rosterLabel}` : ""}{" "}
                  {s.isActive ? "" : "· nonaktif"}
                </div>
              </td>
              <td className="acts">
                <button
                  className="btn alt slim"
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      const pw = window.prompt("Kata sandi baru (min. 8 karakter):") ?? "";
                      if (!pw) return;
                      const bad = validatePassword(pw);
                      if (bad) throw new Error(bad);
                      await resetStudentPassword({ uid: s.uid, newPassword: pw });
                      return "Kata sandi diganti. Sampaikan ke siswa.";
                    })
                  }
                >
                  Reset sandi
                </button>
                <button
                  className="btn alt slim"
                  disabled={busy}
                  onClick={() =>
                    run(() =>
                      setAccountActive({ uid: s.uid, isActive: !s.isActive }).then(() => undefined),
                    )
                  }
                >
                  {s.isActive ? "Nonaktifkan" : "Aktifkan"}
                </button>
                <button
                  className="btn alt slim"
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      const email = window.prompt("Email orang tua/wali:") ?? "";
                      if (!email) return;
                      const name = window.prompt("Nama wali:") ?? "";
                      const r = await createAccount({
                        role: "guardian",
                        email,
                        displayName: name,
                        studentUid: s.uid,
                      });
                      return r.resetLink
                        ? `Akun wali dibuat. Tautan atur sandi:\n${r.resetLink}`
                        : "Wali ditautkan ke siswa.";
                    })
                  }
                >
                  Akun wali
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {students.length === 0 && <p className="muted">Belum ada siswa yang aktivasi.</p>}

      <h3>Kode aktivasi</h3>
      <p className="muted">Kode belum terpakai: {invites.length}. Berlaku 14 hari.</p>
      <textarea
        className="field"
        rows={4}
        placeholder={"Satu baris = satu siswa (nomor absen, mis. 01).\nJangan tulis nama lengkap."}
        value={labels}
        onChange={(e) => setLabels(e.target.value)}
      />
      <button className="btn" disabled={busy} onClick={() => void makeInvites()}>
        Buat kode
      </button>
      {msg && <pre className="out">{msg}</pre>}
    </section>
  );
}
