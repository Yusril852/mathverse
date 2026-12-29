import { useMemo, useState } from "react";
import { CLASS_IDS, SMPN3, classLabel, isClassId } from "@/school/constants";
import { errorMessage } from "@/services/errors";
import { rerollPublicUsername, setStudentActive, updateStudentIdentity } from "@/services/users";
import type { SchoolType, UserProfile } from "@/types";

type Filter = "all" | (typeof CLASS_IDS)[number] | "other" | "check";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Semua" },
  ...CLASS_IDS.map((c) => ({ id: c, label: c })),
  { id: "other", label: "Sekolah Lain" },
  { id: "check", label: "Perlu Dicek" },
];

export function StudentMonitor({
  students,
  duplicates,
  onChanged,
}: {
  students: readonly UserProfile[];
  duplicates: Set<string>;
  onChanged: () => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({
    school: "",
    schoolType: "smpn3kaliwungu" as SchoolType,
    classId: "",
    fullName: "",
    verified: false,
  });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return students
      .filter((s) => {
        if (filter === "other") return !(s.schoolType === "smpn3kaliwungu" && isClassId(s.classId));
        if (filter === "check") return s.isUnlistedName || duplicates.has(s.uid);
        if (filter !== "all") return s.schoolType === "smpn3kaliwungu" && s.classId === filter;
        return true;
      })
      .filter(
        (s) =>
          !needle ||
          [s.fullName, s.publicUsername, s.email].some((x) => x.toLowerCase().includes(needle)),
      )
      .sort((a, b) => a.fullName.localeCompare(b.fullName, "id"));
  }, [students, filter, q, duplicates]);

  const run = async (fn: () => Promise<string | void>) => {
    setBusy(true);
    setMsg("");
    try {
      const out = await fn();
      if (out) setMsg(out);
      onChanged();
    } catch (e) {
      setMsg(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (s: UserProfile) => {
    setEditing(s.uid);
    setForm({
      school: s.school,
      schoolType: s.schoolType,
      classId: s.classId,
      fullName: s.fullName,
      verified: false,
    });
  };

  return (
    <section className="card">
      <h3>Monitoring siswa ({rows.length})</h3>
      {filter === "check" && (
        <p>
          Cocokkan siswa dengan catatan sekolah dan akun yang dipakai. Simpan koreksi pada akun yang
          dipertahankan, lalu nonaktifkan akun ganda yang sudah dikonfirmasi.
        </p>
      )}
      <div className="tabs">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            className={f.id === filter ? "on" : ""}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <input
        className="field"
        placeholder="Cari nama, username publik, atau email"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {msg && <p className="muted">{msg}</p>}

      {rows.map((s) => (
        <article className="item" key={s.uid}>
          <div>
            <b>{s.fullName}</b>
            {s.isUnlistedName && <span className="badge">Nama manual</span>}
            {duplicates.has(s.uid) && <span className="badge warnb">Duplikat nama</span>}
            <span className={`badge ${s.isActive ? "okb" : "offb"}`}>
              {s.isActive ? "Aktif" : "Nonaktif"}
            </span>
            <div className="muted small">
              {s.schoolType === "smpn3kaliwungu"
                ? classLabel(s.classId)
                : `${s.school} · ${s.classId}`}{" "}
              · {s.publicUsername}
            </div>
            <div className="muted small">{s.email}</div>
          </div>

          {editing === s.uid ? (
            <div className="editbox">
              <select
                className="field"
                value={form.schoolType}
                onChange={(e) => {
                  const t = e.target.value as SchoolType;
                  setForm({
                    ...form,
                    schoolType: t,
                    school: t === "smpn3kaliwungu" ? SMPN3.name : form.school,
                  });
                }}
              >
                <option value="smpn3kaliwungu">{SMPN3.name}</option>
                <option value="other">Sekolah Lainnya</option>
              </select>
              <input
                className="field"
                placeholder="Sekolah"
                value={form.school}
                onChange={(e) => setForm({ ...form, school: e.target.value })}
              />
              <input
                className="field"
                placeholder="Kelas"
                list="kelas-opsi"
                value={form.classId}
                onChange={(e) => setForm({ ...form, classId: e.target.value })}
              />
              <datalist id="kelas-opsi">
                {CLASS_IDS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              <input
                className="field"
                placeholder="Nama lengkap"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
              {s.isUnlistedName && (
                <label className="check">
                  <input
                    type="checkbox"
                    checked={form.verified}
                    onChange={(e) => setForm({ ...form, verified: e.target.checked })}
                  />
                  Sudah diverifikasi (hapus penanda nama manual)
                </label>
              )}
              <div className="acts">
                <button
                  className="btn slim"
                  disabled={busy}
                  onClick={() =>
                    void run(async () => {
                      await updateStudentIdentity(s.uid, {
                        school: form.school,
                        schoolType: form.schoolType,
                        classId: form.classId,
                        fullName: form.fullName,
                        isUnlistedName: form.verified ? false : s.isUnlistedName,
                      });
                      setEditing(null);
                    })
                  }
                >
                  Simpan
                </button>
                <button className="btn alt slim" onClick={() => setEditing(null)}>
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <div className="acts">
              <button className="btn alt slim" disabled={busy} onClick={() => startEdit(s)}>
                Edit identitas
              </button>
              <button
                className="btn alt slim"
                disabled={busy}
                onClick={() =>
                  void run(async () => `Username publik baru: ${await rerollPublicUsername(s.uid)}`)
                }
              >
                Acak username
              </button>
              <button
                className="btn alt slim"
                disabled={busy}
                onClick={() => void run(() => setStudentActive(s.uid, !s.isActive))}
              >
                {s.isActive ? "Nonaktifkan" : "Aktifkan"}
              </button>
            </div>
          )}
        </article>
      ))}
      {rows.length === 0 && <p className="muted">Tidak ada siswa untuk filter ini.</p>}
    </section>
  );
}
