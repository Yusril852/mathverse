import { Link } from "react-router-dom";
import { useAuth } from "@/app/authContext";
import { AccountBar } from "@/components/AccountBar";
import { classLabel } from "@/school/constants";

export function StudentHome() {
  const { profile } = useAuth();
  if (!profile) return null;
  return (
    <>
      <AccountBar />
      <main className="page">
        <h1>Halo, {profile.publicUsername}</h1>
        <p className="muted">
          {profile.school} · {classLabel(profile.classId)}
        </p>
        <Link className="btn" to="/hub">
          Masuk ke Central Hub
        </Link>
      </main>
    </>
  );
}
