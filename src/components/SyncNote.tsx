import type { SyncStatus } from "@/services/questSession";

const TEXT: Record<SyncStatus, string> = {
  saved: "Progres tersimpan otomatis di akunmu.",
  pending: "Progres akan disimpan dalam beberapa detik.",
  "load-failed":
    "Progres tersimpan belum bisa dimuat. Periksa internet; akan dicoba lagi otomatis.",
  "save-failed":
    "Progres belum tersimpan (mungkin sedang offline). Biarkan halaman ini terbuka; akan dicoba lagi.",
};

export function SyncNote({ status }: { status: SyncStatus }) {
  return (
    <p className="muted" role="status">
      {TEXT[status]}
    </p>
  );
}
