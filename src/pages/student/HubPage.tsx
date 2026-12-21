import { Link } from "react-router-dom";
import { useAuth } from "@/app/authContext";
import { resolveHome } from "@/auth/permissions";
import { GameCanvas } from "@/components/GameCanvas";

export function HubPage() {
  const { profile, isAdmin } = useAuth();
  return (
    <div className="fill hub">
      <GameCanvas />
      <Link className="btn overlay" to={resolveHome({ isAdmin, profile })}>
        Kembali
      </Link>
    </div>
  );
}
