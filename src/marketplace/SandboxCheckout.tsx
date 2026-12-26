import { useState } from "react";
import type { Item } from "./catalog";
import { sandboxLink } from "./sandbox";

export function SandboxCheckout({ items }: { items: Item[] }) {
  const [stage, setStage] = useState<"cart" | "test" | "success" | "cancel">("cart");
  if (!items.length) return null;
  const total = items.reduce((sum, item) => sum + item.price, 0).toLocaleString("id-ID");
  const link = sandboxLink(items, import.meta.env.VITE_QRIS_SANDBOX_LINKS);
  return (
    <section className="card" aria-label="Checkout QRIS sandbox">
      <h3>QRIS sandbox</h3>
      <p>Uji checkout tanpa uang asli. Inventaris dan XP tetap sama.</p>
      {link && (
        <a className="btn" href={link} target="_blank" rel="noopener noreferrer">
          Buka QRIS Midtrans sandbox · Rp{total}
        </a>
      )}
      {!link && <p>Tautan merchant sandbox untuk keranjang ini belum dikonfigurasi.</p>}
      {stage === "test" ? (
        <>
          <p role="status">Simulasi lokal · menunggu pembayaran Rp{total}</p>
          <button onClick={() => setStage("success")}>Simulasikan berhasil</button>{" "}
          <button onClick={() => setStage("cancel")}>Batalkan</button>
        </>
      ) : (
        <>
          {stage !== "cart" && (
            <p role="status">
              {stage === "success" ? "Simulasi berhasil." : "Simulasi dibatalkan."}
            </p>
          )}
          <button onClick={() => setStage("test")}>
            {stage === "cart" ? "Coba simulasi lokal" : "Ulangi simulasi"}
          </button>
        </>
      )}
    </section>
  );
}
