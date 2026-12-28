import { useState } from "react";
import {
  acknowledgeConsoleCleanup,
  beginDeletion,
  previewDeletion,
  privacyEnabled,
  purgeStudent,
} from "@/services/privacy";
import type { UserProfile } from "@/types";

export function StudentPrivacy({ students }: { students: readonly UserProfile[] }) {
  const [uid, choose] = useState(""),
    [confirm, setConfirm] = useState("");
  const [preview, show] = useState<Awaited<ReturnType<typeof previewDeletion>>>();
  const [busy, lock] = useState(false),
    [message, tell] = useState("");
  const [checked, attest] = useState(false);
  async function run(action?: "lock" | "purge" | "close") {
    lock(true);
    tell("");
    try {
      if (action === "lock") await beginDeletion(uid, confirm);
      if (action === "purge") await purgeStudent(uid, confirm);
      if (action === "close" && checked) await acknowledgeConsoleCleanup(uid, confirm);
      show(await previewDeletion(uid));
    } catch {
      tell(
        action
          ? "Langkah terhenti. Muat kembali pratinjau UID ini dan lanjutkan dari status tersimpan."
          : "Pratinjau gagal. Belum ada hasil yang bisa diverifikasi.",
      );
    } finally {
      lock(false);
    }
  }
  const canAct = privacyEnabled && !busy && Boolean(uid) && uid === confirm;
  return (
    <section className="card">
      <h3>Privasi siswa</h3>
      <p>
        Penghapusan aktif pada proyek demo emulator. Pratinjau Firestore menunjukkan data yang bisa
        diperiksa dari dashboard.
      </p>
      <label>
        UID siswa
        <input
          className="field"
          list="privacy-students"
          disabled={busy}
          value={uid}
          onChange={(e) => {
            choose(e.target.value.trim());
            show(undefined);
            setConfirm("");
            attest(false);
            tell("");
          }}
        />
      </label>
      <datalist id="privacy-students">
        {students.map((s) => (
          <option key={s.uid} value={s.uid}>
            {s.fullName}
          </option>
        ))}
      </datalist>
      <button className="btn alt" disabled={busy || !uid} onClick={() => void run()}>
        Pratinjau data
      </button>
      <p role="status">{busy ? "Memeriksa…" : message}</p>
      {preview && (
        <>
          <p>
            {preview.status === "closed"
              ? "Ditutup berdasarkan konfirmasi operator"
              : preview.status === "firestore_done"
                ? "Firestore diperiksa dan kosong"
                : preview.status === "locked"
                  ? "Akun dikunci · dapat dilanjutkan"
                  : "Siap ditinjau"}
          </p>
          <ul>
            {Object.entries(preview.counts).map(([name, n]) => (
              <li key={name}>
                {name} · {n}
              </li>
            ))}
          </ul>
          <p>
            Periksa Auth, presence RTDB, koleksi migrasi, roster, ekspor dan cadangan secara
            terpisah. Jumlah di atas hanya mencakup dokumen Firestore yang tercantum.
          </p>
          {preview.status !== "closed" && (
            <label>
              Ketik lagi UID untuk mengonfirmasi
              <input
                className="field"
                disabled={busy}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </label>
          )}
          {!preview.status && (
            <button className="btn alt" disabled={!canAct} onClick={() => void run("lock")}>
              Kunci akun untuk penghapusan
            </button>
          )}
          {preview.status === "locked" && (
            <button className="btn" disabled={!canAct} onClick={() => void run("purge")}>
              Hapus data Firestore secara permanen
            </button>
          )}
          {preview.status === "firestore_done" && (
            <>
              <label>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => attest(e.target.checked)}
                />{" "}
                Saya sudah menangani Auth dan RTDB, memeriksa data warisan, dan mencatat sumber yang
                perlu retensi.
              </label>
              <button
                className="btn alt"
                disabled={!canAct || !checked}
                onClick={() => void run("close")}
              >
                Catat penyelesaian oleh operator
              </button>
            </>
          )}
        </>
      )}
    </section>
  );
}
