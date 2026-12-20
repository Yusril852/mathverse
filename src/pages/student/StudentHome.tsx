import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/app/authContext";
import { AccountBar } from "@/components/AccountBar";
import { getClass } from "@/services/classes";
import { errorMessage } from "@/services/errors";
import { updateNickname } from "@/services/profile";

export function StudentHome() {
  const { profile } = useAuth();
  const [className, setClassName] = useState("");
  const [nick, setNick] = useState(profile?.nickname ?? "");
  const [msg, setMsg] = useState("");
  const classId = profile?.classId;

  useEffect(() => {
    if (classId)
      void getClass(classId).then((c) => setClassName(c ? `${c.name} (${c.academicYear})` : ""));
  }, [classId]);

  if (!profile) return null;
  const save = async () => {
    try {
      await updateNickname(profile.uid, nick);
      setMsg("Tersimpan.");
    } catch (e) {
      setMsg(errorMessage(e));
    }
  };

  return (
    <>
      <AccountBar />
      <main className="page">
        <h1>Halo, {profile.nickname}</h1>
        <p className="muted">
          Kelas: {className || "-"} · Username: {profile.username}
        </p>
        <section className="card">
          <label>
            Nama panggilan
            <input
              className="field"
              value={nick}
              maxLength={12}
              onChange={(e) => setNick(e.target.value)}
            />
          </label>
          <button className="btn alt" onClick={() => void save()}>
            Simpan
          </button>
          {msg && <p className="muted">{msg}</p>}
        </section>
        <Link className="btn" to="/hub">
          Masuk ke Central Hub
        </Link>
      </main>
    </>
  );
}
