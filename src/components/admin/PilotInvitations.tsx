import { useState, type FormEvent } from "react";
import { errorMessage } from "@/services/errors";
import { issuePilotInvitation, normalizePilotEmail } from "@/services/pilotInvitations";
import type { UserProfile } from "@/types";

export function PilotInvitations({ students }: { students: readonly UserProfile[] }) {
  const [studentKey, setStudentKey] = useState("");
  const [email, setEmail] = useState("");
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [message, setMessage] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!checked || busy) return;
    setErr("");
    setMessage("");
    if (
      students.some((student) => normalizePilotEmail(student.email) === normalizePilotEmail(email))
    ) {
      setErr("Email sudah memiliki profil siswa. Periksa akun tersebut di tab Siswa.");
      return;
    }
    setBusy(true);
    try {
      await issuePilotInvitation(studentKey, email);
      setMessage("Undangan terbit. Minta siswa masuk dengan email yang telah disetujui.");
      setStudentKey("");
      setEmail("");
      setChecked(false);
    } catch (error) {
      setErr(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card" onSubmit={(event) => void submit(event)}>
      <h3>Terbitkan undangan pilot</h3>
      <p>Periksa identitas dan akun lama di tab Siswa. Cocokkan ID dengan catatan sekolah.</p>
      <label>
        ID siswa dari catatan sekolah
        <input
          className="field"
          required
          maxLength={64}
          value={studentKey}
          disabled={busy}
          onChange={(event) => {
            setStudentKey(event.target.value);
            setChecked(false);
          }}
        />
      </label>
      <label>
        Email akun Google yang disetujui
        <input
          className="field"
          type="email"
          required
          maxLength={254}
          value={email}
          disabled={busy}
          onChange={(event) => {
            setEmail(event.target.value);
            setChecked(false);
          }}
        />
      </label>
      <label className="check">
        <input
          type="checkbox"
          checked={checked}
          disabled={busy}
          onChange={(event) => setChecked(event.target.checked)}
        />
        Saya sudah memeriksa identitas, email, dan kemungkinan akun lama.
      </label>
      {err && (
        <p className="err" role="alert">
          {err}
        </p>
      )}
      {message && <p role="status">{message}</p>}
      <button className="btn" disabled={!checked || busy}>
        {busy ? "Menerbitkan..." : "Terbitkan undangan"}
      </button>
    </form>
  );
}
