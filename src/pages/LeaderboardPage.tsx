import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { AvatarPreview } from "@/components/AvatarPreview";
import { useAuth } from "@/app/authContext";
import { scopes, type Scope, loadBoard, setBoardEnabled } from "@/services/leaderboard";
import { BOARD_SIZE } from "@/learning/progression/leaderboard";
import { PROGRESSION_LABEL } from "@/learning/progression/rules";
import "./leaderboard.css";

export function LeaderboardPage() {
  const { isAdmin, user } = useAuth();
  const [scope, setScope] = useState<Scope>("all");
  return (
    <AppShell>
      <h1>Papan Peringkat</h1>
      {!isAdmin && (
        <div className="scope-tabs">
          {(Object.keys(scopes) as Scope[]).map((k) => (
            <button type="button" key={k} aria-pressed={scope === k} onClick={() => setScope(k)}>
              {scopes[k]}
            </button>
          ))}
        </div>
      )}
      <Board key={user?.uid + scope} scope={scope} admin={isAdmin} />
    </AppShell>
  );
}

function Board({ admin, scope }: { admin: boolean; scope: Scope }) {
  const [rows, setRows] = useState<Awaited<ReturnType<typeof loadBoard>>>();
  const [version, setVersion] = useState(0);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let current = true;
    setRows(undefined);
    setError(false);
    const timer = setTimeout(() => {
      void loadBoard(scope)
        .then((result) => {
          if (current) setRows(result);
        })
        .catch(() => {
          if (current) setError(true);
        });
    }, 0);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [version, scope]);
  const reload = () => setVersion((v) => v + 1);
  async function toggle() {
    setSaving(true);
    try {
      await setBoardEnabled(rows === null);
      reload();
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <p className="muted small">{PROGRESSION_LABEL}.</p>
      <section className="board" aria-label="Peringkat XP">
        <div className="board-head">
          <h2>Top {BOARD_SIZE} XP</h2>
          <button
            type="button"
            className="btn alt slim"
            onClick={reload}
            disabled={saving || (!error && rows === undefined)}
          >
            Muat ulang
          </button>
        </div>
        {error ? (
          <p role="alert">Papan peringkat belum bisa diakses. Coba muat ulang.</p>
        ) : rows === undefined ? (
          <p role="status">Memuat peringkat…</p>
        ) : rows === null ? (
          <p role="status">Papan peringkat dinonaktifkan oleh admin.</p>
        ) : !rows.length ? (
          <p>Belum ada XP yang tercatat. Selesaikan misi atau latihan di Central Hub.</p>
        ) : (
          <>
            <ol>
              {rows.map(({ rank, publicUsername, avatar, xp }, i) => (
                <li key={i} value={rank}>
                  <b aria-label={`Peringkat ${rank}`}>{rank}</b>
                  <AvatarPreview config={avatar} size={38} />
                  <strong>{publicUsername}</strong>
                  <span>{xp} XP</span>
                </li>
              ))}
            </ol>
            <p className="muted small">
              Hanya siswa aktif dengan XP. XP yang sama mendapat peringkat yang sama. Maksimal{" "}
              {BOARD_SIZE} pemain ditampilkan.
            </p>
          </>
        )}
      </section>
      {admin && rows !== undefined && !error && (
        <button type="button" className="btn alt" disabled={saving} onClick={() => void toggle()}>
          {rows === null ? "Aktifkan" : "Nonaktifkan"} papan peringkat untuk semua
        </button>
      )}
    </>
  );
}
