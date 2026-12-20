import { useEffect, useState } from "react";
import { useAuth } from "@/app/authContext";
import { AccountBar } from "@/components/AccountBar";
import { StudentRoster } from "@/components/StudentRoster";
import { listClassesForTeacher } from "@/services/classes";
import { errorMessage } from "@/services/errors";
import type { ClassDoc } from "@/types";

export function TeacherPage() {
  const { profile } = useAuth();
  const [classes, setClasses] = useState<ClassDoc[] | null>(null);
  const [sel, setSel] = useState("");
  const [err, setErr] = useState("");
  const uid = profile?.uid;

  useEffect(() => {
    if (uid)
      listClassesForTeacher(uid)
        .then(setClasses)
        .catch((e) => setErr(errorMessage(e)));
  }, [uid]);

  if (!profile) return null;
  return (
    <>
      <AccountBar />
      <main className="page wide">
        <h1>Kelas saya</h1>
        {err && <p className="err">{err}</p>}
        {classes?.length === 0 && (
          <p className="muted">Belum ada kelas yang kamu ampu. Minta admin sekolah menugaskan.</p>
        )}
        <div className="tabs">
          {classes?.map((c) => (
            <button key={c.id} className={c.id === sel ? "on" : ""} onClick={() => setSel(c.id)}>
              {c.name}
            </button>
          ))}
        </div>
        {sel && <StudentRoster schoolId={profile.schoolId} classId={sel} />}
      </main>
    </>
  );
}
