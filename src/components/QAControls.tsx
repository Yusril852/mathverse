import { useEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/app/authContext";
import { QUALITY_LABELS } from "@/config/quality";
import {
  categories,
  containsSensitiveText,
  enabledKey,
  readReports,
  writeReports,
  type BugReport,
  type Category,
  type QaSnapshot,
} from "@/game/qa/report";
import "./qa.css";

interface Props {
  readSnapshot: () => QaSnapshot;
  captureScreenshot: () => string | null;
  onDialog: (open: boolean) => void;
}

function Snapshot({ data }: { data: QaSnapshot }) {
  const point = data.coordinates;
  return (
    <dl className="qa-context">
      <dt>Kerajaan</dt>
      <dd>{data.world}</dd>
      <dt>Area</dt>
      <dd>{data.area}</dd>
      <dt>X · Y · Z</dt>
      <dd>{point ? [point.x, point.y, point.z].map((n) => n.toFixed(2)).join(" · ") : "— (2D)"}</dd>
      <dt>FPS / Grafis</dt>
      <dd>
        {data.fps ?? "—"} / {data.quality ? QUALITY_LABELS[data.quality] : data.mode}
      </dd>
      <dt>Build</dt>
      <dd>{data.build}</dd>
      <dt>Quest aktif</dt>
      <dd>{data.quest ?? "—"}</dd>
    </dl>
  );
}

function initialEnabled() {
  try {
    return sessionStorage.getItem(enabledKey) === "1";
  } catch {
    return false;
  }
}

export function QAControls({ readSnapshot, captureScreenshot, onDialog }: Props) {
  const { user, profile } = useAuth();
  const [enabled, setEnabled] = useState(initialEnabled);
  const [hud, setHud] = useState(false);
  const [live, setLive] = useState<QaSnapshot | null>(null);
  const [reports, setReports] = useState(readReports);
  const [draft, setDraft] = useState<{
    location: QaSnapshot;
    timestamp: string;
    image: string | null;
  }>();
  const [attach, setAttach] = useState(false);
  const [view, setView] = useState<"form" | "reports">("form");
  const [message, setMessage] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!enabled || !hud) return;
    const refresh = () => setLive(readSnapshot());
    refresh();
    const timer = window.setInterval(refresh, 200);
    return () => window.clearInterval(timer);
  }, [enabled, hud, readSnapshot]);

  function toggleQa() {
    const next = !enabled;
    setEnabled(next);
    if (!next) setHud(false);
    try {
      sessionStorage.setItem(enabledKey, next ? "1" : "0");
    } catch {
      // QA Mode tetap bisa digunakan pada halaman ini.
    }
  }

  function open(kind: "form" | "reports") {
    if (!dialog.current || dialog.current.open) return;
    setView(kind);
    setMessage("");
    if (kind === "form") {
      setDraft({
        location: readSnapshot(),
        timestamp: new Date().toISOString(),
        image: captureScreenshot(),
      });
      setAttach(false);
    }
    dialog.current.showModal();
    onDialog(true);
  }

  function persist(next: BugReport[]) {
    try {
      writeReports(next);
      setReports(next);
      return true;
    } catch {
      setMessage(
        "Penyimpanan tidak tersedia atau penuh. Ekspor laporan yang ada, lalu coba lagi tanpa tangkapan layar.",
      );
      return false;
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    const form = new FormData(event.currentTarget);
    const description = String(form.get("description") ?? "").trim();
    const expected = String(form.get("expected") ?? "").trim();
    if (!description || !expected) {
      setMessage("Isi deskripsi dan hasil yang diharapkan.");
      return;
    }
    const identityFields = [
      user?.displayName,
      user?.uid,
      profile?.fullName,
      profile?.publicUsername,
    ];
    const freeText = (description + "\n" + expected).normalize("NFKC").toLowerCase();
    if (
      containsSensitiveText(description) ||
      containsSensitiveText(expected) ||
      identityFields.some((field) => {
        const value = field?.trim().normalize("NFKC").toLowerCase();
        return value && freeText.includes(value);
      })
    ) {
      setMessage("Hapus email, nomor, kode akses, atau informasi pribadi sebelum menyimpan.");
      return;
    }
    const report: BugReport = {
      id: crypto.randomUUID(),
      timestamp: draft.timestamp,
      status: "Open",
      category: form.get("category") as Category,
      description,
      expected,
      location: draft.location,
      ...(attach && draft.image ? { screenshot: draft.image } : {}),
    };
    if (persist([report, ...reports])) {
      setDraft(undefined);
      setView("reports");
      setMessage("Laporan tersimpan di perangkat ini.");
    }
  }

  async function copy(report: BugReport) {
    try {
      await navigator.clipboard.writeText(JSON.stringify(report, null, 2));
      setMessage("Laporan disalin.");
    } catch {
      setMessage("Clipboard tidak tersedia. Gunakan Ekspor JSON.");
    }
  }

  function download(report: BugReport) {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mathverse-bug-${report.id}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <>
      <aside className="qa-tools" aria-label="QA Mode">
        <div className="qa-buttons">
          <button type="button" aria-pressed={enabled} onClick={toggleQa}>
            QA {enabled ? "On" : "Off"}
          </button>
          {enabled && (
            <>
              <button type="button" aria-pressed={hud} onClick={() => setHud(!hud)}>
                {hud ? "Sembunyikan HUD" : "Tampilkan HUD"}
              </button>
              <button type="button" onClick={() => open("form")}>
                Laporkan Bug
              </button>
              <button type="button" onClick={() => open("reports")}>
                Riwayat Bug
              </button>
            </>
          )}
        </div>
        {enabled && hud && live && <Snapshot data={live} />}
      </aside>
      <dialog
        className="qa-dialog"
        ref={dialog}
        aria-labelledby="qa-dialog-title"
        onKeyDown={(event) => event.stopPropagation()}
        onClose={() => {
          setDraft(undefined);
          onDialog(false);
        }}
      >
        <header>
          <h2 id="qa-dialog-title">{view === "form" ? "Laporkan Bug" : "Riwayat Bug"}</h2>
          <button type="button" onClick={() => dialog.current?.close()}>
            Tutup
          </button>
        </header>
        {message && (
          <p role="status" className="qa-message">
            {message}
          </p>
        )}
        {view === "form" && draft && (
          <form onSubmit={save}>
            <Snapshot data={draft.location} />
            <p className="qa-note">
              Jangan tulis nama siswa, email, token, atau informasi pribadi. Laporan disimpan di
              perangkat ini.
            </p>
            <label>
              Kategori
              <select name="category" defaultValue={categories[0]}>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Deskripsi
              <textarea name="description" rows={3} required maxLength={1500} />
            </label>
            <label>
              Hasil yang diharapkan
              <textarea name="expected" rows={2} required maxLength={1000} />
            </label>
            {draft.image && (
              <label className="qa-attach">
                <input
                  type="checkbox"
                  checked={attach}
                  onChange={(e) => setAttach(e.target.checked)}
                />{" "}
                Sertakan tangkapan dunia 3D
              </label>
            )}
            {attach && draft.image && (
              <img className="qa-image" src={draft.image} alt="Pratinjau tangkapan dunia 3D" />
            )}
            <button className="qa-primary" type="submit">
              Simpan Laporan
            </button>
          </form>
        )}
        {view === "reports" && (
          <>
            {!reports.length && <p>Belum ada laporan.</p>}
            {reports.map((report) => (
              <article key={report.id} className="qa-report">
                <strong>
                  {report.category} · {report.location.world}
                </strong>
                <small>
                  {report.timestamp} · {report.id}
                </small>
                <p>{report.description}</p>
                <p>Harapan: {report.expected}</p>
                <details>
                  <summary>Lokasi dan debug</summary>
                  <Snapshot data={report.location} />
                </details>
                <div className="qa-report-actions">
                  <label>
                    Status
                    <select
                      value={report.status}
                      onChange={(e) => {
                        const status = e.target.value as BugReport["status"];
                        persist(reports.map((r) => (r.id === report.id ? { ...r, status } : r)));
                      }}
                    >
                      <option>Open</option>
                      <option>Resolved</option>
                    </select>
                  </label>
                  <button type="button" onClick={() => void copy(report)}>
                    Salin
                  </button>
                  <button type="button" onClick={() => download(report)}>
                    Ekspor JSON
                  </button>
                </div>
              </article>
            ))}
          </>
        )}
      </dialog>
    </>
  );
}
