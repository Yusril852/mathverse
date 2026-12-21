import type { AvatarConfig } from "@/types";

/** Pratinjau avatar voxel 2D dari avatarConfig. Pratinjau 3D menyusul di fase avatar. */
export function AvatarPreview({
  config,
  size = 96,
}: {
  config: Pick<AvatarConfig, "skin" | "shirt">;
  size?: number;
}) {
  const u = size / 8;
  const box = (x: number, y: number, w: number, h: number, c: string) => (
    <rect x={x * u} y={y * u} width={w * u} height={h * u} fill={c} />
  );
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label="Avatar"
      className="avatar-preview"
    >
      {box(2.5, 0.3, 3, 2.6, config.skin)}
      {box(2.4, 0.1, 3.2, 0.9, "#3b2a1a")}
      {box(2, 3, 4, 2.6, config.shirt)}
      {box(0.7, 3, 1.2, 2.4, config.skin)}
      {box(6.1, 3, 1.2, 2.4, config.skin)}
      {box(2.2, 5.7, 1.6, 2.2, "#243b8a")}
      {box(4.2, 5.7, 1.6, 2.2, "#243b8a")}
    </svg>
  );
}
