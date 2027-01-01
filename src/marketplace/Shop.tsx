import { gameAudio } from "@/game/audio";
import { AudioMenu } from "@/components/AudioMenu";
import { useState, useEffect, type ReactNode } from "react";
import { useAuth } from "@/app/authContext";
import { AppShell } from "@/components/AppShell";
import { wardrobe, save } from "./store";
import { catalog, dress, slots, owns, sanitize, type Item, type Look } from "./catalog";
import { Preview } from "./Preview";
import "./shop.css";

type Data = Awaited<ReturnType<typeof wardrobe>>;
const money = (n: number) => "Rp" + n.toLocaleString("id-ID");
export function Shop() {
  const { user } = useAuth();
  return <AppShell wide>{user && <Load uid={user.uid} key={user.uid} />}</AppShell>;
}
function Load({ uid }: { uid: string }) {
  const [data, set] = useState<Data>();
  const [failed, fail] = useState(false);
  const [retry, reload] = useState(0);
  useEffect(() => {
    let active = true;
    wardrobe(uid)
      .then((d) => {
        if (active) set(d);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
    };
  }, [uid, retry]);
  return data ? (
    <Studio uid={uid} data={data} />
  ) : failed ? (
    <p role="alert">
      Koleksi belum dapat dimuat.
      <button
        className="btn"
        onClick={() => {
          fail(false);
          reload(retry + 1);
        }}
      >
        Coba lagi
      </button>
    </p>
  ) : (
    <p>Memuat koleksi…</p>
  );
}

export function Studio({
  uid,
  data,
  sandbox,
  saveLook = (look) => save(uid, look),
}: {
  uid: string;
  data: Data;
  saveLook?: (look: Look) => Promise<void>;
  sandbox?: {
    adult?: boolean;
    busy: boolean;
    canRequest?: (item: Item) => boolean;
    request: (item: Item) => Promise<void>;
    panel: ReactNode;
  };
}) {
  const [savedLook, wear] = useState(data.look);
  const look = sanitize(savedLook, data.owned);
  const [trial, preview] = useState<Item>();
  const [page, open] = useState("Katalog");
  const [category, filter] = useState("");
  const [order, sort] = useState("Kategori");
  const [group, choose] = useState("Semua");
  const [busy, lock] = useState(false);
  const [notice, tell] = useState("");
  const inventory = page === "Inventaris";
  const items = catalog
    .filter(
      (i) =>
        (sandbox || owns(i, data.owned)) &&
        (!category || category === i.slot) &&
        (!inventory ||
          (owns(i, data.owned) &&
            (group === "Semua" || (group === "Bawaan" ? i.price === 0 : i.price > 0)))),
    )
    .slice();
  if (order === "Nama") items.sort((a, b) => a.name.localeCompare(b.name, "id"));
  if (order === "Harga") items.sort((a, b) => a.price - b.price);
  if (order === "Terpasang")
    items.sort((a, b) => Number(look[b.slot] === b.id) - Number(look[a.slot] === a.id));
  async function equip(item: Item) {
    if (busy || !owns(item, data.owned)) return;
    const remove = look[item.slot] === item.id;
    const next = remove ? { ...look } : dress(look, item);
    if (remove) delete next[item.slot];
    lock(true);
    tell("Menyimpan…");
    try {
      await saveLook(next);
      gameAudio.play("equip");
      wear(next);
      preview(undefined);
      tell(item.name + (remove ? " dilepas." : " dipakai."));
    } catch {
      tell("Gagal menyimpan. Periksa koneksi dan hak milik.");
    } finally {
      lock(false);
    }
  }
  return (
    <div className="studio">
      <AudioMenu />
      <h1>Creator Shop</h1>
      <p>
        {sandbox
          ? "Uji kosmetik dengan QRIS Sandbox."
          : "Pembelian dinonaktifkan di pilot sekolah."}
      </p>
      <div className="tools">
        {["Katalog", "Inventaris"].map((tab) => (
          <button
            key={tab}
            aria-pressed={page === tab}
            onClick={() => {
              open(tab);
              preview(undefined);
              filter("");
              choose("Semua");
              tell("");
            }}
          >
            {tab}
          </button>
        ))}
      </div>
      <div className="showroom">
        <aside>
          <Preview avatar={data.avatar} look={trial ? dress(look, trial) : look} />
          <strong>{trial ? "Coba · " + trial.name : "Avatar saya"}</strong>
          {trial && <button onClick={() => preview(undefined)}>Akhiri pratinjau</button>}
          <span role="status">{notice}</span>
        </aside>
        <section>
          <div className="tools">
            <select aria-label="Kategori" value={category} onChange={(e) => filter(e.target.value)}>
              <option value="">Semua kategori</option>
              {Object.entries(slots).map(([id, label]) => (
                <option value={id} key={id}>
                  {label}
                </option>
              ))}
            </select>
            <select aria-label="Urutan" value={order} onChange={(e) => sort(e.target.value)}>
              {["Kategori", "Nama", "Harga", "Terpasang"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            {inventory && (
              <select
                aria-label="Kepemilikan"
                value={group}
                onChange={(e) => choose(e.target.value)}
              >
                {["Semua", "Bawaan", "Diperoleh"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            )}
          </div>
          {!items.length && <p>Belum ada item di sini.</p>}
          {items.map((i) => {
            const mine = owns(i, data.owned),
              on = look[i.slot] === i.id;
            return (
              <article key={i.id} className="card" data-rare={i.rare}>
                <small>
                  {slots[i.slot]} · {i.rarity} ·{" "}
                  {i.price ? (mine ? "Dimiliki" : money(i.price)) : "Gratis"}
                  {on ? " · Terpasang" : ""}
                </small>
                <h3>{i.name}</h3>
                <p>{i.description}</p>
                <div className="tools">
                  <button
                    aria-pressed={trial === i}
                    onClick={() => {
                      preview(i);
                      tell("");
                    }}
                  >
                    Coba
                  </button>
                  {mine ? (
                    <button disabled={busy} onClick={() => void equip(i)}>
                      {on ? "Lepas" : "Pakai"}
                    </button>
                  ) : (
                    sandbox &&
                    (sandbox.canRequest?.(i) ?? true) && (
                      <button
                        disabled={sandbox.busy || !i.available}
                        onClick={() => void sandbox.request(i)}
                      >
                        {sandbox.adult ? "Buat checkout QRIS Sandbox" : "Minta persetujuan wali"}
                      </button>
                    )
                  )}
                </div>
              </article>
            );
          })}
        </section>
      </div>
      {sandbox?.panel}
    </div>
  );
}
