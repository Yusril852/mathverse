import { useNavigate } from "react-router-dom";
import { useAuth } from "@/app/authContext";
import { signOutUser } from "@/firebase/auth";

export function AccountBar() {
  const { profile, isAdmin, user } = useAuth();
  const nav = useNavigate();
  if (!user) return null;
  const label = isAdmin ? "Master admin" : (profile?.publicUsername ?? "Siswa");
  return (
    <header className="bar">
      <b>{label}</b>
      <button
        className="btn alt slim"
        onClick={() => void signOutUser().then(() => nav("/login", { replace: true }))}
      >
        Keluar
      </button>
    </header>
  );
}
