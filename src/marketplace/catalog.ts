import imported from "./imported.json";
export const slots = {
  head: "Kepala",
  body: "Baju",
  armor: "Zirah",
  costume: "Kostum",
  weapon: "Properti",
  effect: "Efek",
  mount: "Tunggangan",
  shoes: "Sepatu",
};
export type Slot = keyof typeof slots;
export type Look = Partial<Record<Slot, string>>;
const designs: Record<Slot, [string, string, number, string]> = {
  head: ["Ikat Laut", "Mahkota Prisma", 1500, "Hiasan rambut berbentuk balok"],
  body: ["Jaket Ekspedisi", "Jaket Aurora", 1500, "Jaket dengan garis diagonal"],
  armor: ["Perisai Samudra", "Zirah Berlian", 2000, "Pelindung dada bermotif belah ketupat"],
  costume: ["Jubah Ombak", "Jubah Penyihir", 2000, "Jubah panjang pengganti baju dan zirah"],
  weapon: ["Tongkat Ukur", "Tongkat Bintang", 1000, "Tongkat dekoratif tanpa fungsi serangan"],
  effect: ["Orbit Embun", "Orbit Surya", 1000, "Kumpulan kristal kecil mengelilingi avatar"],
  mount: ["Papan Selancar", "Papan Angkasa", 2000, "Papan hias tanpa perubahan kecepatan"],
  shoes: ["Sepatu Pantai", "Bot Galaksi", 1500, "Sepasang sepatu dengan sol kontras"],
};
const original = (Object.keys(slots) as Slot[]).flatMap((slot) => {
  const [free, premium, price, description] = designs[slot];
  return [false, true].map((rare) => ({
    id: slot + (rare ? "_prism" : "_free"),
    slot,
    name: rare ? premium : free,
    price: rare ? price : 0,
    description,
    rare,
    available: true,
    rarity: rare ? "Langka" : "Umum",
  }));
});
export type Item = (typeof original)[number] & { model?: string };
export const catalog: Item[] = [...original, ...(imported as Item[])];
export const owns = (item: Item, ids: string[]) => !item.price || ids.includes(item.id);
export function dress(current: Look, item: Item) {
  const next = { ...current };
  if (item.slot === "costume") {
    delete next.body;
    delete next.armor;
  }
  if (item.slot === "body" || item.slot === "armor") delete next.costume;
  next[item.slot] = item.id;
  return next;
}
export function sanitize(raw: Look, ids: string[]) {
  return catalog.filter((i) => raw[i.slot] === i.id && owns(i, ids)).reduce(dress, {} as Look);
}
export function basket(ids: string[], owned: string[]) {
  return catalog.filter((i) => i.available && ids.includes(i.id) && !owns(i, owned));
}
