import { qaBuild } from "@/game/qa/report";
import { AudioMenu } from "@/components/AudioMenu";
import { StudentTasks } from "@/components/SchoolTasks";
import { ProgressPanel } from "@/components/ProgressPanel";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/app/authContext";
import { FEATURE_FLAGS } from "@/app/featureFlags";
import { ROUTES } from "@/app/routes";
import { AppShell } from "@/components/AppShell";
import { AvatarPreview } from "@/components/AvatarPreview";
import { DEFAULT_AVATAR_CONFIG } from "@/auth/onboarding";
import { classLabel } from "@/school/constants";
import { getPublicProfile } from "@/services/publicProfile";
import type { AvatarConfig } from "@/types";

export function StudentHome() {
  const { profile } = useAuth();
  const [avatar, setAvatar] = useState<AvatarConfig>(DEFAULT_AVATAR_CONFIG);
  const uid = profile?.uid;
  useEffect(() => {
    let active = true;
    setAvatar(DEFAULT_AVATAR_CONFIG);
    if (uid)
      void getPublicProfile(uid)
        .then((p) => {
          if (active && p) setAvatar(p.avatarConfig);
        })
        .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [uid]);

  if (!profile) return null;
  return (
    <AppShell>
      <section className="welcome">
        <AvatarPreview config={avatar} />
        <div>
          <h1>Halo, {profile.publicUsername}</h1>
          <p className="muted">Ini nama samaranmu di dunia MathVerse.</p>
        </div>
      </section>

      {FEATURE_FLAGS.achievements && <ProgressPanel />}
      {FEATURE_FLAGS.hub && (
        <section className="card">
          <AudioMenu />
          <h3>Dunia MathVerse</h3>
          <p className="muted">Jelajahi Central Hub, pusat dari tiga kerajaan matematika.</p>
          <Link className="btn" to={ROUTES.hub}>
            Masuk ke Central Hub
          </Link>
          <Link className="btn alt" to={ROUTES.statistics}>
            Kerajaan Statistika
          </Link>
          <Link className="btn alt" to={ROUTES.geometry}>
            Kerajaan Geometri
          </Link>
          <Link className="btn alt" to={ROUTES.algebra}>
            Kerajaan Aljabar
          </Link>
        </section>
      )}

      <section className="card">
        <h3>Identitasmu</h3>
        <dl className="facts">
          <dt>Nama</dt>
          <dd>{profile.fullName}</dd>
          <dt>Sekolah</dt>
          <dd>{profile.school}</dd>
          <dt>Kelas</dt>
          <dd>
            {profile.schoolType === "smpn3kaliwungu"
              ? classLabel(profile.classId)
              : profile.classId}
          </dd>
          <dt>Nama samaran</dt>
          <dd>{profile.publicUsername}</dd>
        </dl>
        <p className="muted small">
          Hanya nama samaran yang terlihat pemain lain. Salah data? Minta guru atau admin
          memperbaikinya.
        </p>
      </section>
      {profile?.uid && <StudentTasks uid={profile.uid} />}
      <details className="card">
        <summary>Laporkan masalah ke guru</summary>
        <p>
          Sampaikan dunia, mode 2D atau 3D, tombol yang kamu tekan, dan apa yang terjadi. Sebutkan
          versi {qaBuild}.
        </p>
        <p>
          Gunakan jalur laporan sekolah. Jangan sertakan nama, email, sandi, atau foto data teman.
        </p>
      </details>
    </AppShell>
  );
}
