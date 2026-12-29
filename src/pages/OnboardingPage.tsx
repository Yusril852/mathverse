import { useState, type FormEvent } from "react";
import { FirebaseError } from "firebase/app";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "@/app/authContext";
import { Brand } from "@/components/Brand";
import { validateOnboarding, type OnboardingInput } from "@/auth/onboarding";
import { resolveHome } from "@/auth/permissions";
import { CLASS_IDS, SMPN3, classLabel } from "@/school/constants";
import { errorMessage } from "@/services/errors";
import { completeOnboarding } from "@/services/users";
import type { SchoolType } from "@/types";

export function OnboardingPage() {
  const { user, profile, isAdmin, loading } = useAuth();
  const nav = useNavigate();
  const [schoolType, setSchoolType] = useState<SchoolType | "">("");
  const [otherSchool, setOtherSchool] = useState("");
  const [classId, setClassId] = useState("");
  const [fullName, setFullName] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [doneName, setDoneName] = useState<string | null>(null);

  if (loading) return <p className="notice">Memuat...</p>;
  if (!user) return <Navigate to="/login" replace />;
  const home = resolveHome({ isAdmin, profile });
  if (!doneName && home !== "/onboarding") return <Navigate to={home} replace />;

  if (doneName) {
    return (
      <main className="page narrow center">
        <Brand size={40} />
        <h1>Selamat datang!</h1>
        <section className="card">
          <p className="muted">Nama samaranmu di dunia MathVerse:</p>
          <p className="big">{doneName}</p>
          <p className="muted small">
            Hanya nama samaran ini yang tampil ke pemain lain. Nama asli, sekolah, dan kelasmu tidak
            ditampilkan.
          </p>
        </section>
        <button className="btn" onClick={() => nav("/student", { replace: true })}>
          Masuk ke MathVerse
        </button>
      </main>
    );
  }

  const isSmpn3 = schoolType === "smpn3kaliwungu";

  const input = (): OnboardingInput => ({
    schoolType: schoolType || "other",
    schoolName: otherSchool,
    classId,
    fullName,
    isUnlistedName: true,
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!schoolType) return setErr("Pilih sekolah dulu.");
    const bad = validateOnboarding(input());
    if (bad) return setErr(bad);
    setErr("");
    setBusy(true);
    try {
      setDoneName(await completeOnboarding(user, input()));
    } catch (ex) {
      setErr(
        ex instanceof FirebaseError && ex.code === "permission-denied"
          ? "Undangan tidak dapat diklaim. Pastikan email sesuai atau hubungi admin sekolah."
          : errorMessage(ex),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page narrow">
      <Brand size={40} />
      <h1>Kenalan dulu</h1>
      <p className="muted">
        Gunakan akun dengan email terverifikasi yang sudah disetujui admin. Isi identitas sesuai
        catatan sekolah agar admin dapat memeriksanya.
      </p>
      <form className="card" onSubmit={(e) => void submit(e)}>
        <label>
          Sekolah
          <select
            className="field"
            value={schoolType}
            onChange={(e) => {
              setSchoolType(e.target.value as SchoolType | "");
              setClassId("");
              setFullName("");
            }}
          >
            <option value="">Pilih sekolah</option>
            <option value="smpn3kaliwungu">{SMPN3.name}</option>
            <option value="other">Sekolah Lainnya</option>
          </select>
        </label>

        {isSmpn3 && (
          <>
            <label>
              Kelas
              <select
                className="field"
                value={classId}
                onChange={(e) => {
                  setClassId(e.target.value);
                  setFullName("");
                }}
              >
                <option value="">Pilih kelas</option>
                {CLASS_IDS.map((c) => (
                  <option key={c} value={c}>
                    {classLabel(c)}
                  </option>
                ))}
              </select>
            </label>
            {classId && (
              <label>
                Nama lengkap (ketik)
                <input
                  className="field"
                  value={fullName}
                  maxLength={80}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </label>
            )}
          </>
        )}

        {schoolType === "other" && (
          <>
            <label>
              Nama sekolah
              <input
                className="field"
                value={otherSchool}
                maxLength={80}
                onChange={(e) => setOtherSchool(e.target.value)}
              />
            </label>
            <label>
              Kelas
              <input
                className="field"
                value={classId}
                maxLength={20}
                placeholder="Contoh: 7B"
                onChange={(e) => setClassId(e.target.value)}
              />
            </label>
            <label>
              Nama lengkap
              <input
                className="field"
                value={fullName}
                maxLength={80}
                onChange={(e) => setFullName(e.target.value)}
              />
            </label>
          </>
        )}

        {err && (
          <p className="err" role="alert">
            {err}
          </p>
        )}
        <button className="btn" disabled={busy || !schoolType}>
          {busy ? "Menyimpan..." : "Simpan & Mulai"}
        </button>
      </form>
    </main>
  );
}
