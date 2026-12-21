import { useNavigate } from "react-router-dom";
import { Brand } from "@/components/Brand";
import { signOutUser } from "@/firebase/auth";

export function InactivePage() {
  const nav = useNavigate();
  return (
    <main className="page narrow center">
      <Brand size={40} />
      <h1>Akun dinonaktifkan</h1>
      <p className="muted">
        Akunmu dinonaktifkan sementara oleh admin. Hubungi gurumu bila ini keliru.
      </p>
      <button
        className="btn alt"
        onClick={() => void signOutUser().then(() => nav("/login", { replace: true }))}
      >
        Keluar
      </button>
    </main>
  );
}
