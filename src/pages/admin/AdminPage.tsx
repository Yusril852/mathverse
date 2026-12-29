import { PilotInvitations } from "@/components/admin/PilotInvitations";
import { AssignmentsAdmin } from "@/components/SchoolTasks";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import { ClassSummary } from "@/components/admin/ClassSummary";
import { PracticeResults } from "@/components/admin/PracticeResults";
import { RosterImport } from "@/components/admin/RosterImport";
import { StudentMonitor } from "@/components/admin/StudentMonitor";
import { findDuplicateUids } from "@/school/analytics";
import { errorMessage } from "@/services/errors";
import { getRoster } from "@/services/roster";
import { listStudents } from "@/services/users";
import type { RosterDoc, UserProfile } from "@/types";

type Tab = "undangan" | "tugas" | "ringkasan" | "roster" | "siswa" | "latihan";

export function AdminPage() {
  const [tab, setTab] = useState<Tab>("ringkasan");
  // Hasil latihan baru dibaca saat tabnya pertama kali dibuka, lalu tetap terpasang agar tidak dibaca ulang.
  const [resultsOpened, setResultsOpened] = useState(false);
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

  const checkCount = students.filter((x) => x.isUnlistedName || duplicates.has(x.uid)).length;
  return (
    <AppShell wide>
      <h1>Dasbor Admin</h1>
      <div className="row">
        <button className="btn alt slim" onClick={() => void load()} disabled={loading}>
          {loading ? "Memuat..." : "Muat ulang"}
        </button>
        <Link className="btn alt slim" to="/hub">
          Coba gameplay (Hub)
        </Link>
      </div>
      {err && (
        <p className="err" role="alert">
          {err}
        </p>
      )}
      <div className="tabs" role="tablist">
        {(
          [
            ["ringkasan", "Ringkasan"],
            ["roster", "Roster"],
            ["siswa", `Siswa (${students.length})${checkCount ? ` · ${checkCount} dicek` : ""}`],
            ["latihan", "Latihan"],
            ["tugas", "Tugas"],
            ["undangan", "Undangan"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? "on" : ""}
            onClick={() => {
              setTab(id);
              if (id === "latihan") setResultsOpened(true);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "ringkasan" && (
        <ClassSummary
          students={students}
          roster={roster}
          unlisted={unlisted}
          duplicates={duplicates.size}
        />
      )}
      {tab === "roster" && <RosterImport saved={roster} onSaved={() => void load()} />}
      {tab === "siswa" && (
        <StudentMonitor students={students} duplicates={duplicates} onChanged={() => void load()} />
      )}
      {tab === "tugas" && <AssignmentsAdmin students={students} />}
      {tab === "undangan" && !loading && !err && <PilotInvitations students={students} />}
      {resultsOpened && (
        <div hidden={tab !== "latihan"}>
          <PracticeResults students={students} />
        </div>
      )}
    </AppShell>
  );
}
