import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from "firebase/auth";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { DEFAULT_AVATAR_CONFIG } from "@/auth/onboarding";
import { requireFirebase } from "@/firebase/app";
import { adultPaymentsQa, sandboxAvatarQa, sandboxWorkerOrigin } from "@/config/env";
import { catalog, dress, sanitize, type Item, type Look } from "./catalog";
import { PaymentError, paymentClient, qrImageUrl, type Consent } from "./paymentClient";
import { Studio } from "./Shop";
import { AvatarGameQa } from "./AvatarGameQa";

function combineLook(free: Look, paid: Look, skus: string[]) {
  const verified = sanitize(paid, skus);
  return catalog
    .filter((item) => item.price > 0 && verified[item.slot] === item.id)
    .reduce(dress, free);
}

const consentLabel = {
  requested: "Menunggu persetujuan wali",
  approved: "Disetujui wali",
  revoked: "Dicabut",
  expired: "Persetujuan kedaluwarsa",
  used: "Checkout dibuat",
};
const orderLabel = {
  creating: "Menyiapkan checkout",
  pending: "Menunggu pembayaran Sandbox",
  settled: "Kosmetik diterima",
  failed: "Pembayaran gagal",
  expired: "Pembayaran kedaluwarsa",
  refunded: "Pembayaran dikembalikan",
};
const errorLabel: Record<string, string> = {
  qa_not_allowlisted: "Akun ini tidak diizinkan untuk QA pembayaran.",
  qa_pair_required: "Akun QA ini belum dipasangkan dengan akun wali.",
  guardian_approval_required: "Akun wali yang terdaftar harus menyetujui permintaan ini.",
  terms_changed: "Harga atau ketentuan berubah. Buat permintaan baru.",
  consent_unavailable: "Persetujuan sudah berubah atau kedaluwarsa. Muat ulang daftar.",
  sandbox_unconfigured: "Gateway Midtrans Sandbox belum dikonfigurasi.",
  already_owned: "Kosmetik sudah dimiliki.",
  checkout_in_progress: "SKU ini masih memiliki pembayaran aktif.",
  midtrans_unavailable: "Gateway belum merespons. Coba checkout yang sama setelah 15 detik.",
};

function readLook(uid: string): Look {
  try {
    const value = JSON.parse(localStorage.getItem("mathverse-payments-look:" + uid) ?? "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? (value as Look) : {};
  } catch {
    return {};
  }
}

export function SandboxShop() {
  const [user, setUser] = useState<User | null>();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => onAuthStateChanged(requireFirebase().auth, setUser), []);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      await signInWithEmailAndPassword(
        requireFirebase().auth,
        String(fields.get("email")),
        String(fields.get("password")),
      );
    } catch {
      setMessage("Masuk gagal. Periksa akun QA.");
    } finally {
      setBusy(false);
    }
  }
  if (!sandboxWorkerOrigin)
    return (
      <main className="studio">
        <p role="alert">Alamat Worker Sandbox belum dikonfigurasi.</p>
      </main>
    );
  if (user === undefined)
    return (
      <main className="studio">
        <p>Memuat sesi QA…</p>
      </main>
    );
  if (!user)
    return (
      <main className="studio">
        <h1>Creator Shop Sandbox</h1>
        <form onSubmit={(event) => void login(event)}>
          <label>
            Email akun QA <input name="email" type="email" autoComplete="username" required />
          </label>{" "}
          <label>
            Kata sandi{" "}
            <input name="password" type="password" autoComplete="current-password" required />
          </label>{" "}
          <button disabled={busy}>Masuk</button>
        </form>
        <p role="status">{message}</p>
      </main>
    );
  return <Session key={user.uid} user={user} worker={sandboxWorkerOrigin} />;
}

function Session({ user, worker }: { user: User; worker: string }) {
  const client = useMemo(() => paymentClient(worker, user), [worker, user]);
  const [owned, setOwned] = useState<string[]>();
  const [paidLook, setPaidLook] = useState<Look>({});
  const [gameOpen, setGameOpen] = useState(() => sandboxAvatarQa && location.hash === "#game-qa");
  const [gameLook, setGameLook] = useState<Look>(() => sanitize(readLook(user.uid), []));
  const gameRead = useRef(0);
  const [consents, setConsents] = useState<Consent[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const active = useRef(false);
  const retries = useRef(new Map<string, string>());
  const version = useRef(0);
  const mounted = useRef(false);
  const load = useCallback(async () => {
    const request = ++version.current;
    const [wardrobe, next] = await Promise.all([
      sandboxAvatarQa
        ? client.outfit()
        : client.inventory().then(({ skus }) => ({ skus, look: {} })),
      client.consents(),
    ]);
    if (mounted.current && version.current === request) {
      setOwned(wardrobe.skus);
      setPaidLook(wardrobe.look);
      setConsents(next.consents);
    }
  }, [client]);
  const refreshGame = useCallback(async () => {
    const request = ++gameRead.current;
    const free = sanitize(readLook(user.uid), []);
    setGameLook(free);
    try {
      const { skus, look } = await client.outfit();
      if (gameRead.current === request) setGameLook(combineLook(free, look, skus));
    } catch {
      // The free outfit stays available while the Worker is unreachable.
    }
  }, [client, user.uid]);
  useEffect(() => {
    if (!gameOpen) return;
    const onVisible = () => {
      if (!document.hidden) void refreshGame();
    };
    void refreshGame();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      gameRead.current++;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [gameOpen, refreshGame]);

  useEffect(() => {
    mounted.current = true;
    void load().catch(() => {
      if (mounted.current) setMessage("Daftar Sandbox belum dapat dimuat.");
    });
    return () => {
      mounted.current = false;
      version.current++;
    };
  }, [load]);
  const pending = consents.some(
    (c) =>
      c.orderState === "pending" ||
      c.orderState === "creating" ||
      (c.role === "recipient" && (c.status === "requested" || c.status === "approved")),
  );
  useEffect(() => {
    if (!pending) return;
    const timer = window.setInterval(() => {
      if (!active.current && !document.hidden) void load().catch(() => undefined);
    }, 15000);
    return () => window.clearInterval(timer);
  }, [load, pending]);

  async function action(run: () => Promise<unknown>, success = "") {
    if (active.current) return;
    active.current = true;
    setBusy(true);
    setMessage("");
    try {
      await run();
      await load();
      setMessage(success);
    } catch (error) {
      await load().catch(() => undefined);
      setMessage(
        error instanceof PaymentError
          ? (errorLabel[error.code] ?? "Permintaan gagal.")
          : "Koneksi gagal. Coba lagi.",
      );
    } finally {
      active.current = false;
      setBusy(false);
    }
  }
  function startAdult(sku: string) {
    return action(async () => {
      const consentId = retries.current.get(sku) ?? crypto.randomUUID();
      retries.current.set(sku, consentId);
      await client.checkout({ consentId, sku });
      retries.current.delete(sku);
    });
  }

  function openGame(open: boolean) {
    history.replaceState(null, "", open ? "#game-qa" : location.pathname + location.search);
    setGameOpen(open);
    if (!open) {
      setOwned(undefined);
      void load().catch(() => setMessage("Daftar Sandbox belum dapat dimuat."));
    }
  }
  if (gameOpen)
    return <AvatarGameQa look={gameLook} close={() => openGame(false)} revalidate={refreshGame} />;

  const gameButton = sandboxAvatarQa && (
    <button type="button" onClick={() => openGame(true)}>
      Masuk game 3D QA
    </button>
  );
  const signOutButton = (
    <button onClick={() => void signOut(requireFirebase().auth)}>Keluar dari akun QA</button>
  );
  if (!owned) {
    return (
      <main className="studio">
        <div className="tools">
          {signOutButton}
          {gameButton}
        </div>
        <p role="status">{busy || !message ? "Memuat inventaris Sandbox…" : message}</p>
        {message && !busy && <button onClick={() => void action(async () => {})}>Coba lagi</button>}
      </main>
    );
  }
  return (
    <main className="studio">
      <div className="tools">
        {signOutButton}
        {gameButton}
      </div>
      <Studio
        uid={user.uid}
        data={{
          owned,
          look: sandboxAvatarQa
            ? combineLook(sanitize(readLook(user.uid), []), paidLook, owned)
            : readLook(user.uid),
          avatar: DEFAULT_AVATAR_CONFIG,
        }}
        saveLook={async (look) => {
          if (sandboxAvatarQa) {
            const paid: Look = {};
            for (const item of catalog) {
              if (item.price > 0 && look[item.slot] === item.id) paid[item.slot] = item.id;
            }
            await client.saveOutfit(paid);
            setPaidLook(paid);
          }
          localStorage.setItem(
            "mathverse-payments-look:" + user.uid,
            JSON.stringify(sandboxAvatarQa ? sanitize(look, []) : look),
          );
        }}
        sandbox={{
          busy,
          adult: adultPaymentsQa,
          canRequest: () => !sandboxAvatarQa,
          request: (item: Item) =>
            adultPaymentsQa
              ? startAdult(item.id)
              : action(() => client.request(item.id), "Permintaan dikirim ke akun wali QA."),
          panel: (
            <section aria-label="Persetujuan dan pembayaran Sandbox">
              <h2>{adultPaymentsQa ? "Pembayaran QA dewasa" : "Persetujuan dan pembayaran"}</h2>
              <button disabled={busy} onClick={() => void action(async () => {})}>
                Muat ulang
              </button>
              <p role="status">{message}</p>
              {consents.map((consent) => {
                const image = qrImageUrl(consent.qrUrl);
                const orderId = consent.orderId;
                const canDecide =
                  consent.role === "guardian" &&
                  (consent.status === "requested" || consent.status === "approved");
                return (
                  <article className="card" key={consent.consentId}>
                    <h3>{catalog.find((item) => item.id === consent.sku)?.name ?? consent.sku}</h3>
                    <p>Rp{consent.amountIdr.toLocaleString("id-ID")} · Sandbox</p>
                    <p>
                      {consent.orderState
                        ? orderLabel[consent.orderState]
                        : consentLabel[consent.status]}
                    </p>
                    {canDecide && (
                      <small>
                        Ketentuan {consent.termsVersion}. Persetujuan berlaku untuk satu checkout
                        Sandbox.
                      </small>
                    )}
                    <div className="tools">
                      {canDecide && consent.status === "requested" && (
                        <button
                          disabled={busy}
                          onClick={() => void action(() => client.decide(consent, "approve"))}
                        >
                          Setujui untuk Sandbox
                        </button>
                      )}
                      {canDecide && (
                        <button
                          disabled={busy}
                          onClick={() => void action(() => client.decide(consent, "revoke"))}
                        >
                          Cabut permintaan
                        </button>
                      )}
                      {consent.role === "guardian" &&
                        (consent.status === "approved" || consent.orderState === "creating") && (
                          <button
                            disabled={busy}
                            onClick={() => void action(() => client.checkout(consent))}
                          >
                            {consent.orderState === "creating"
                              ? "Coba lagi checkout"
                              : "Buat QRIS Sandbox"}
                          </button>
                        )}
                      {orderId &&
                        (consent.orderState === "creating" || consent.orderState === "pending") && (
                          <button
                            disabled={busy}
                            onClick={() => void action(() => client.reconcile(orderId))}
                          >
                            Periksa status gateway
                          </button>
                        )}
                    </div>
                    {image && (
                      <img
                        width={220}
                        height={220}
                        alt="Kode QRIS Midtrans Sandbox"
                        src={image}
                        referrerPolicy="no-referrer"
                      />
                    )}
                  </article>
                );
              })}
            </section>
          ),
        }}
      />
    </main>
  );
}
