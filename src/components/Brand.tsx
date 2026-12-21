import { Link } from "react-router-dom";

export function Brand({ to = "/", size = 32 }: { to?: string; size?: number }) {
  return (
    <Link to={to} className="brand" aria-label="MATHVERSE VII">
      <img src="/icons/icon.svg" width={size} height={size} alt="" />
      <span>MATHVERSE VII</span>
    </Link>
  );
}
