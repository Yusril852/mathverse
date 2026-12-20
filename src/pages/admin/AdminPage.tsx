import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AccountBar } from "@/components/AccountBar";
import { ClassSummary } from "@/components/admin/ClassSummary";
import { RosterImport } from "@/components/admin/RosterImport";
import { StudentMonitor } from "@/components/admin/StudentMonitor";
import { findDuplicateUids } from "@/school/analytics";
import { errorMessage } from "@/services/errors";
import { getRoster } from "@/services/roster";
import { listStudents } from "@/services/users";
import type { RosterDoc, UserProfile } from "@/types";

export function AdminPage() {
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [roster, setRoster] = useState<RosterDoc | null>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setErr("");
    try {
      const [s, r] = await Promise.all([listStudents(), getRoster()]);
      setStudents(s);
      setRoster(r);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const duplicates = useMemo(() => findDuplicateUids(students), [students]);
  const unlisted = students.filter((s) => s.isUnlistedName).length;

  return (
    <>
      <AccountBar />
      <main className="page wide">
        <h1>Master admin</h1>
        <div className="row">
          <button className="btn alt slim" onClick={() => void load()} disabled={loading}>
            {loading ? "Memuat..." : "Muat ulang"}
          </button>
          <Link className="btn alt slim" to="/hub">
            Coba gameplay (Hub)
          </Link>
        </div>
        {err && <p className="err">{err}</p>}
        <ClassSummary
          students={students}
          roster={roster}
          unlisted={unlisted}
          duplicates={duplicates.size}
        />
        <RosterImport saved={roster} onSaved={() => void load()} />
        <StudentMonitor students={students} duplicates={duplicates} onChanged={() => void load()} />
      </main>
    </>
  );
}
