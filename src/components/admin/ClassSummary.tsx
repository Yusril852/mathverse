import { countPerClass } from "@/school/analytics";
import { CLASS_CAPACITY, CLASS_IDS, classLabel } from "@/school/constants";
import type { RosterDoc, UserProfile } from "@/types";

export function ClassSummary({
  students,
  roster,
  unlisted,
  duplicates,
}: {
  students: readonly UserProfile[];
  roster: RosterDoc | null;
  unlisted: number;
  duplicates: number;
}) {
  const { perClass, other } = countPerClass(students);
  return (
    <section className="card">
      <h3>Ringkasan kelas</h3>
      <div className="grid">
        {CLASS_IDS.map((c) => (
          <div className="stat" key={c}>
            <span className="muted">{classLabel(c)}</span>
            <b>
              {perClass[c]} / {roster?.classes[c]?.length || CLASS_CAPACITY}
            </b>
          </div>
        ))}
        <div className="stat">
          <span className="muted">Sekolah Lain</span>
          <b>{other}</b>
        </div>
      </div>
      {(unlisted > 0 || duplicates > 0) && (
        <p className="warn">
          Perlu dicek: {unlisted} nama manual, {duplicates} akun dengan identitas kembar.
        </p>
      )}
    </section>
  );
}
