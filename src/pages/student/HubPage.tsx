import { Link } from "react-router-dom";
import { GameCanvas } from "@/components/GameCanvas";

export function HubPage() {
  return (
    <div className="fill">
      <GameCanvas />
      <Link className="btn overlay" to="/">
        Kembali
      </Link>
    </div>
  );
}
