import { useNavigate } from "react-router-dom";
import { useAuth } from "@/app/authContext";
import { signOutUser } from "@/firebase/auth";

const ROLE_LABEL = {
  student: "Siswa",
  teacher: "Guru",
  schoolAdmin: "Admin sekolah",
  superAdmin: "Super admin",
  guardian: "Orang tua/wali",
} as const;

export function AccountBar() {
  const { profile } = useAuth();
  const nav = useNavigate();
  if (!profile) return null;
  return (
    <header className="bar">
      <span>
        <b>{profile.nickname}</b> <span className="muted">({ROLE_LABEL[profile.role]})</span>
      </span>
      <button
        className="btn alt slim"
        onClick={() => void signOutUser().then(() => nav("/login", { replace: true }))}
      >
        Keluar
      </button>
    </header>
  );
}
