export type Hub2DReason = "unsupported" | "error" | "chosen";

const REASONS: Record<Hub2DReason, string> = {
  unsupported: "Perangkat ini tidak mendukung dunia 3D, jadi kamu memakai mode 2D ringan.",
  error: "Dunia 3D gagal dimuat, jadi kamu memakai mode 2D ringan.",
  chosen: "Kamu memakai mode 2D ringan.",
};

/** Antarmuka 2D ringan sebagai pengganti dunia 3D. Konten misi menyusul di Fase 7–8. */
export function Hub2D({ reason, onUse3D }: { reason: Hub2DReason; onUse3D?: () => void }) {
  return (
    <main className="hub-2d">
      <div className="page">
        <h1>Mode 2D</h1>
        <p>{REASONS[reason]}</p>
        <section className="card">
          <h3>Misi, materi, dan soal</h3>
          <p className="muted">
            Misi pengantar saat ini hanya ada di dunia 3D. Versi 2D untuk misi, materi, dan soal
            segera hadir.
          </p>
        </section>
        {onUse3D && (
          <button type="button" className="btn alt" onClick={onUse3D}>
            Coba dunia 3D
          </button>
        )}
      </div>
    </main>
  );
}
