import { useState } from "react";
import { CLASS_IDS, SMPN3, classLabel } from "@/school/constants";
import { parseRoster, type ParsedRoster } from "@/school/rosterParser";
import { errorMessage } from "@/services/errors";
import { saveRoster } from "@/services/roster";
import type { RosterDoc } from "@/types";

/** Roster dibaca dari file di perangkat admin lalu disimpan ke Firestore. Tidak ada data siswa di repo. */
export function RosterImport({ saved, onSaved }: { saved: RosterDoc | null; onSaved: () => void }) {
  const [parsed, setParsed] = useState<ParsedRoster | null>(null);
  const [fileName, setFileName] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const onFile = async (f: File | undefined) => {
    setMsg("");
    setParsed(null);
    if (!f) return;
    try {
      setFileName(f.name);
      setParsed(parseRoster(await f.text()));
    } catch (e) {
      setMsg(errorMessage(e));
    }
  };

  const save = async () => {
    if (!parsed) return;
    setBusy(true);
    try {
      await saveRoster(parsed.classes);
      setMsg("Roster tersimpan.");
      setParsed(null);
      onSaved();
    } catch (e) {
      setMsg(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const countOf = (c: (typeof CLASS_IDS)[number]) => saved?.classes[c]?.length ?? 0;
  return (
    <section className="card">
      <h3>Roster {SMPN3.name}</h3>
      <p className="muted small">
        Tersimpan:{" "}
        {saved ? CLASS_IDS.map((c) => `${c}=${countOf(c)}`).join(" · ") : "belum ada roster"}
      </p>
      <input
        className="field"
        type="file"
        accept=".txt,.json,text/plain,application/json"
        onChange={(e) => void onFile(e.target.files?.[0])}
      />
      {parsed && (
        <>
          <p>
            <b>Pratinjau {fileName}</b>
          </p>
          <div className="grid">
            {CLASS_IDS.map((c) => (
              <div className="stat" key={c}>
                <span className="muted">{classLabel(c)}</span>
                <b>{parsed.classes[c].length}</b>
              </div>
            ))}
            <div className="stat">
              <span className="muted">Total</span>
              <b>{parsed.total}</b>
            </div>
          </div>
          {parsed.warnings.length > 0 && <pre className="out">{parsed.warnings.join("\n")}</pre>}
          <button className="btn" disabled={busy || parsed.total === 0} onClick={() => void save()}>
            Simpan ke Firestore
          </button>
        </>
      )}
      {msg && <p className="muted">{msg}</p>}
    </section>
  );
}
