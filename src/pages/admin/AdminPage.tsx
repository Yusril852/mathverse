import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/app/authContext";
import { AccountBar } from "@/components/AccountBar";
import { StudentRoster } from "@/components/StudentRoster";
import { createAccount } from "@/services/accounts";
import {
  createClass,
  listClassesForSchool,
  listTeachers,
  setClassTeachers,
} from "@/services/classes";
import { errorMessage } from "@/services/errors";
import type { ClassDoc, UserProfile } from "@/types";

export function AdminPage() {
  const { profile } = useAuth();
  const [classes, setClasses] = useState<ClassDoc[]>([]);
  const [teachers, setTeachers] = useState<UserProfile[]>([]);
  const [sel, setSel] = useState("");
  const [name, setName] = useState("");
  const [year, setYear] = useState("2026/2027");
  const [acc, setAcc] = useState({
    role: "teacher" as "teacher" | "schoolAdmin",
    email: "",
    displayName: "",
  });
  const [msg, setMsg] = useState("");
  const schoolId = profile?.schoolId ?? "";

  const load = useCallback(async () => {
    if (!schoolId) return;
    try {
      const [c, t] = await Promise.all([listClassesForSchool(schoolId), listTeachers(schoolId)]);
      setClasses(c);
      setTeachers(t);
    } catch (e) {
      setMsg(errorMessage(e));
    }
  }, [schoolId]);
  useEffect(() => {
    void load();
  }, [load]);

  const act = async (fn: () => Promise<string | void>) => {
    setMsg("");
    try {
      const out = await fn();
      if (out) setMsg(out);
      await load();
    } catch (e) {
      setMsg(errorMessage(e));
    }
  };

  if (!profile) return null;
  const current = classes.find((c) => c.id === sel);
  const toggle = (c: ClassDoc, tid: string) =>
    act(() =>
      setClassTeachers(
        c.id,
        c.teacherIds.includes(tid) ? c.teacherIds.filter((x) => x !== tid) : [...c.teacherIds, tid],
      ),
    );

  return (
    <>
      <AccountBar />
      <main className="page wide">
        <h1>Admin sekolah</h1>
        {msg && <pre className="out">{msg}</pre>}

        <section className="card">
          <h3>Kelas</h3>
          <div className="row">
            <input
              className="field"
              placeholder="Nama kelas, mis. 7A"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
            />
            <input className="field" value={year} onChange={(e) => setYear(e.target.value)} />
            <button
              className="btn slim"
              onClick={() =>
                void act(async () => {
                  await createClass({ schoolId, name, academicYear: year });
                  setName("");
                })
              }
            >
              Tambah
            </button>
          </div>
          <div className="tabs">
            {classes.map((c) => (
              <button key={c.id} className={c.id === sel ? "on" : ""} onClick={() => setSel(c.id)}>
                {c.name}
              </button>
            ))}
          </div>
          {current && (
            <>
              <h3>Guru pengampu {current.name}</h3>
              {teachers.length === 0 && (
                <p className="muted">Buat akun guru dulu (bagian bawah).</p>
              )}
              {teachers.map((t) => (
                <label key={t.uid} className="check">
                  <input
                    type="checkbox"
                    checked={current.teacherIds.includes(t.uid)}
                    onChange={() => void toggle(current, t.uid)}
                  />
                  {t.nickname} <span className="muted">{t.email}</span>
                </label>
              ))}
            </>
          )}
        </section>

        {current && <StudentRoster schoolId={schoolId} classId={current.id} />}

        <section className="card">
          <h3>Buat akun staf</h3>
          <select
            className="field"
            value={acc.role}
            onChange={(e) => setAcc({ ...acc, role: e.target.value as "teacher" | "schoolAdmin" })}
          >
            <option value="teacher">Guru</option>
            <option value="schoolAdmin">Admin sekolah</option>
          </select>
          <input
            className="field"
            placeholder="Email"
            value={acc.email}
            onChange={(e) => setAcc({ ...acc, email: e.target.value })}
          />
          <input
            className="field"
            placeholder="Nama"
            value={acc.displayName}
            onChange={(e) => setAcc({ ...acc, displayName: e.target.value })}
          />
          <button
            className="btn"
            onClick={() =>
              void act(async () => {
                const r = await createAccount(acc);
                setAcc({ ...acc, email: "", displayName: "" });
                return `Akun dibuat. Kirim tautan atur kata sandi ke pemilik:\n${r.resetLink ?? ""}`;
              })
            }
          >
            Buat akun
          </button>
        </section>
      </main>
    </>
  );
}
