import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { doc, onSnapshot } from "firebase/firestore";
import { useAuth } from "@/app/authContext";
import { ROUTES } from "@/app/routes";
import { requireFirebase } from "@/firebase/app";
import { displayProgress } from "@/learning/progression/display";
import {
  BADGE_TOPICS,
  EXPLORER_PER_SUBTOPIC,
  PROGRESSION_LABEL,
} from "@/learning/progression/rules";
import { TOPICS } from "@/learning/questionBank/types";
import "./progress.css";

type Stats = ReturnType<typeof displayProgress>;
export function ProgressPanel({ detailed = false }: { detailed?: boolean }) {
  const { user, profile, isAdmin } = useAuth();
  if (!user || isAdmin || user.uid !== profile?.uid) return null;
  return <LiveProgress key={user.uid} uid={user.uid} detailed={detailed} />;
}

function LiveProgress({ uid, detailed }: { uid: string; detailed: boolean }) {
  const [stats, setStats] = useState<Stats>();
  const [offline, setOffline] = useState(false);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const fail = () => setFailed(true);
    try {
      return onSnapshot(
        doc(requireFirebase().db, "progressSummaries", uid),
        { includeMetadataChanges: true },
        (snap) => {
          if (snap.metadata.hasPendingWrites) return;
          setOffline(snap.metadata.fromCache);
          setStats(
            snap.metadata.fromCache && !snap.exists() ? undefined : displayProgress(snap.data()),
          );
        },
        fail,
      );
    } catch {
      fail();
    }
  }, [uid, retry]);
  if (failed)
    return (
      <section className="card" role="alert">
        Progres belum bisa dimuat.
        <button
          className="btn alt"
          onClick={() => {
            setFailed(false);
            setRetry((n) => n + 1);
          }}
        >
          Coba lagi
        </button>
      </section>
    );
  if (!stats)
    return (
      <p role="status" className="muted">
        {offline ? "Menunggu koneksi untuk memuat progres…" : "Memuat progres…"}
      </p>
    );
  return <ProgressView stats={stats} detailed={detailed} offline={offline} />;
}

export function ProgressView({
  stats,
  detailed,
  offline = false,
}: {
  stats: Stats;
  detailed: boolean;
  offline?: boolean;
}) {
  const { xp, level, achievements, remaining, topics } = stats;
  const earned = achievements.filter((a) => a.status === "unlocked").length;
  return (
    <>
      <section className="xp-panel" aria-label="Progres permainan">
        <div className="xp-line">
          <strong>Level {level.level}</strong>
          <b>{xp.total} XP</b>
        </div>
        <progress aria-label="Progres level" value={level.into} max={level.needed} />
        <div className="xp-line small">
          <span>
            {remaining} XP lagi ke level {level.level + 1}
          </span>
          <span>
            {level.into} / {level.needed} XP
          </span>
        </div>
        {offline && <p role="status">Data tersimpan di perangkat. Menunggu sinkronisasi.</p>}
        {detailed ? (
          <div className="xp-sources">
            Misi <b>{xp.quest} XP</b> · Latihan <b>{xp.practice} XP</b>
          </div>
        ) : (
          <Link to={ROUTES.achievements}>
            Lihat prestasi ({earned}/{achievements.length}) →
          </Link>
        )}
      </section>
      {detailed && (
        <>
          <p className="small muted">
            {PROGRESSION_LABEL}. Selesaikan misi atau jawab soal dengan benar. Setiap soal hanya
            memberi XP sekali.
          </p>
          <section className="card">
            <h3>Penguasaan kerajaan</h3>
            <div className="xp-line">
              Aljabar{" "}
              <b>
                {stats.mastery.correct}/{stats.mastery.total} soal
              </b>
            </div>
            <progress
              style={{ width: "100%" }}
              aria-label="Penguasaan Aljabar"
              max={stats.mastery.total}
              value={stats.mastery.correct}
            />
            <p className="small muted">Geometri · {stats.geometry}/225 soal</p>
            <progress
              style={{ width: "100%" }}
              max={225}
              value={stats.geometry}
              aria-label="Geometri"
            />
            <p className="small muted">Statistika · {stats.statistics}/450 soal</p>
            <progress
              style={{ width: "100%" }}
              aria-label="Statistika"
              max={450}
              value={stats.statistics}
            />
          </section>
          <section className="card">
            <h3>Koleksi hadiah ({stats.rewards.length})</h3>
            {stats.rewards.length ? (
              <ul>
                {stats.rewards.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            ) : (
              <p>Selesaikan misi atau raih lencana untuk mengisi koleksi.</p>
            )}
          </section>
          <h2 className="xp-line">
            Lencana{" "}
            <span className="small muted">
              {earned} dari {achievements.length} diraih
            </span>
          </h2>
          <ul className="xp-list">
            {achievements.map((a) => {
              const unlocked = a.status === "unlocked";
              return (
                <li key={a.id} className={unlocked ? "earned" : ""}>
                  <div className="xp-line">
                    <strong>
                      <span aria-hidden="true">{unlocked ? "★" : "◇"}</span> {a.name}
                    </strong>
                    <small>{unlocked ? "Diraih" : "Terkunci"}</small>
                  </div>
                  {a.status === "coming" ? (
                    <span className="small muted">Materi akan hadir</span>
                  ) : (
                    <>
                      <p className="small">
                        Jawab {EXPLORER_PER_SUBTOPIC} soal berbeda dengan benar di setiap subbab.
                      </p>
                      {(a.id === "algebra-explorer"
                        ? topics
                        : stats.badgeCounts.filter((t) =>
                            (
                              BADGE_TOPICS[a.id as keyof typeof BADGE_TOPICS] as
                                readonly string[] | undefined
                            )?.includes(t.id),
                          )
                      ).map((t) => (
                        <div className="xp-line small" key={t.id}>
                          <span>{TOPICS[t.id]}</span>
                          <b>
                            {t.count}/{EXPLORER_PER_SUBTOPIC}
                          </b>
                        </div>
                      ))}
                      <progress aria-label={a.name} value={a.progress} max={a.target} />
                      <span className="small">
                        {a.progress} dari {a.target} soal
                      </span>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
