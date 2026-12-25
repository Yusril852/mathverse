import { group, isian, num, expr, word, type Draft } from "./builder";
import type { SubtopicId, Difficulty } from "../types";

function series(
  topic: SubtopicId,
  d: Difficulty,
  goal: string,
  make: (a: number, b: number, v: string) => [string, number | string, string][],
) {
  const drafts: Draft[] = [];
  for (let i = 0; i < 5; i++) {
    for (const [prompt, key, step] of make(i + 3, i + 2, "pqrst"[i]!)) {
      const answer =
        typeof key === "number" ? num(String(key)) : key.length === 1 ? word(key) : expr(key);
      drafts.push(
        isian(d === 1 ? "C2" : d === 2 ? "C3" : "C4", prompt, answer, [
          step,
          "Hasilnya " + key + ".",
        ]),
      );
    }
  }
  return group(topic, d, goal, drafts).map((q, i) => ({
    ...q,
    id: q.id.replace(/-\d+$/, "-" + String(i + 6).padStart(2, "0")),
  }));
}
const u = "unsur-aljabar",
  o = "operasi-aljabar",
  m = "pemodelan-aljabar";
export const expanded = [
  ...series(u, 1, "Mengenali bagian suku", (a, b, v) => [
    [`Apa variabel pada ${a}${v} + ${b}?`, v, "Variabel ditulis dengan huruf."],
    [`Koefisien ${v} pada −${a}${v} + 12 adalah …`, -a, "Sertakan tanda negatif pengali."],
    [`Tentukan konstanta pada 9${v} − ${b}.`, -b, "Ambil suku tanpa huruf beserta tandanya."],
    [`Berapa pangkat ${v} pada 2${v}^${a}?`, a, "Baca angka setelah tanda ^."],
  ]),
  ...series(u, 2, "Menafsirkan koefisien dan konstanta", (a, b, v) => [
    [
      `Biaya pengiriman ${a}x + ${b} ribu rupiah. Berapa biaya tetap dalam ribuan?`,
      b,
      "Ganti x dengan nol.",
    ],
    [
      `Panjang pita ${a}${v} + 8 cm. Jika ${v} naik 1, berapa tambahan panjang dalam cm?`,
      a,
      "Selisih sama dengan pengali variabel.",
    ],
    [`Koefisien ${v} setelah ${a}${v} + 8${v} − 7 disederhanakan?`, a + 8, `Jumlahkan ${a} dan 8.`],
    [`Berapakah koefisien y pada ${a}x − ${b}y + 1?`, -b, "Abaikan suku x dan konstanta."],
  ]),
  ...series(u, 3, "Menyelidiki suku setelah distribusi", (a, b, v) => [
    [
      `Jika k${v} − ${b}${v} = 8${v} untuk semua ${v}, tentukan k.`,
      8 + b,
      `Samakan koefisien sehingga k − ${b} = 8.`,
    ],
    [
      `Tentukan konstanta hasil ${a}(x − ${b}) + 1.`,
      1 - a * b,
      `Substitusi x = 0 sehingga tersisa 1 − ${a} × ${b}.`,
    ],
    [`Koefisien x pada ${a}(2x + 3) − ${b}(x − 1) adalah …`, 2 * a - b, `Hitung 2 × ${a} − ${b}.`],
    [
      `Nilai k agar k + ${a}x − 2(x + ${b}) tidak memiliki konstanta?`,
      2 * b,
      `Konstanta k − 2 × ${b} harus nol.`,
    ],
  ]),
  ...series(o, 1, "Menggabungkan suku sejenis", (a, b, v) => [
    [`Sederhanakan ${a}${v} + ${b}${v}.`, `${a + b}${v}`, "Jumlahkan koefisiennya."],
    [`Sederhanakan 12${v} − ${a}${v}.`, `${12 - a}${v}`, "Kurangi koefisien kedua dari 12."],
    [`Hitung nilai ${a}x + 1 saat x = 2.`, 2 * a + 1, `Kalikan ${a} dengan 2 lalu tambah 1.`],
    [`Jabarkan ${a}(${v} + 2).`, `${a}${v}+${2 * a}`, "Kalikan kedua suku di dalam kurung."],
  ]),
  ...series(o, 2, "Menggunakan sifat distributif", (a, b, v) => [
    [
      `Sederhanakan ${a}(2${v} + 1) − ${v}.`,
      `${2 * a - 1}${v}+${a}`,
      "Kalikan isi kurung lalu kurangi koefisien variabel dengan satu.",
    ],
    [
      `Sederhanakan (${a}x + 8) − (x + ${b}).`,
      `${b}x+${8 - b}`,
      "Ubah tanda kedua suku pada kurung kedua.",
    ],
    [
      `Hitung ${a}x² − ${b} saat x = −2.`,
      4 * a - b,
      "Kuadrat dari −2 adalah 4. Kalikan dahulu lalu kurangi konstanta.",
    ],
    [`Sederhanakan (${a * 3}${v} + ${b * 3}) ÷ 3.`, `${a}${v}+${b}`, "Bagi setiap suku dengan 3."],
  ]),
  ...series(o, 3, "Menganalisis kesetaraan bentuk", (a, b, v) => [
    [
      `Sederhanakan ${a}(3${v} − 2) − 2(${v} − ${a}).`,
      `${3 * a - 2}${v}`,
      "Konstanta saling menghapus. Kurangi koefisien pertama dengan 2.",
    ],
    [
      `Agar ${a}(k + x) = ${a}x + ${a * b} selalu benar, berapa k?`,
      b,
      "Bagi konstanta kanan dengan faktor di luar kurung.",
    ],
    [
      `Untuk x = ${a}, berapa selisih (x + ${b})² dikurangi x²?`,
      (a + b) ** 2 - a * a,
      "Jabarkan kuadrat. Sisa setelah pengurangan adalah dua kali hasil kali kedua bilangan ditambah kuadrat bilangan kedua.",
    ],
    [
      `Sederhanakan 3(${a}x − ${b}) − 2(x − 5) + 10.`,
      `${3 * a - 2}x+${20 - 3 * b}`,
      "Koefisien x berkurang 2 setelah distribusi. Konstanta menjadi 20 dikurangi tiga kali bilangan dalam kurung pertama.",
    ],
  ]),
  ...series(m, 1, "Menulis model satu variabel", (a, b, v) => [
    [
      `Ada ${a} rak berisi masing-masing ${v} buku dan ${b} buku lepas. Tulis model jumlah buku.`,
      `${a}${v}+${b}`,
      "Kalikan banyak rak dengan isinya lalu tambah buku lepas.",
    ],
    [
      `Dari ${v} kelereng, ${a} hilang. Tulis bentuk sisanya.`,
      `${v}-${a}`,
      "Kurangi jumlah awal dengan yang hilang.",
    ],
    [
      `Harga satu pensil x rupiah. Model harga ${a} pensil?`,
      `${a}x`,
      "Kalikan harga satuan dengan banyak pensil.",
    ],
    [
      `Robot maju ${a} langkah tiap putaran. Berapa langkah dalam ${b} putaran?`,
      a * b,
      "Kalikan langkah per putaran dan jumlah putaran.",
    ],
  ]),
  ...series(m, 2, "Memodelkan ukuran dan biaya", (a, b, v) => [
    [
      `Lebar kebun ${v} m dan panjangnya ${v} + ${a} m. Tulis keliling dalam meter dalam bentuk sederhana.`,
      `4${v}+${2 * a}`,
      "Dua kali jumlah panjang dan lebar.",
    ],
    [
      `Saldo awal ${a * 10} ribu. Menabung ${b} ribu per hari selama x hari. Tulis saldo dalam ribuan, suku x di depan.`,
      `${b}x+${10 * a}`,
      "Tambahkan hasil kali lama menabung dan setoran ke saldo awal.",
    ],
    [
      `Taksi bertarif awal ${a} ribu ditambah ${b} ribu per km. Berapa ribu untuk 8 km?`,
      a + 8 * b,
      "Tambahkan tarif awal dan delapan kali tarif per km.",
    ],
    [
      `Satu kotak memuat ${v} bola merah dan ${b} biru. Model sederhana jumlah bola di ${a} kotak?`,
      `${a}${v}+${a * b}`,
      "Kalikan tiap jenis bola dengan banyak kotak.",
    ],
  ]),
  ...series(m, 3, "Mengambil keputusan dari model", (a, b, v) => [
    [
      `Paket A berbiaya ${a}x + 12 ribu. Paket B berbiaya ${b}x + 20 ribu. Pada x berapa biayanya sama?`,
      8,
      "Selisih biaya tetap 8 dan selisih tarif per unit 1. Bagi keduanya.",
    ],
    [
      `Setelah diskon ${b} ribu per tiket, ${a} tiket berharga ${a * 12} ribu. Berapa ribu harga awal satu tiket?`,
      12 + b,
      "Bagi total dengan jumlah tiket lalu tambahkan diskon per tiket.",
    ],
    [
      `Mesin membuat ${a} komponen per menit. Setelah ${b} rusak, dibutuhkan minimal 50 yang baik. Berapa menit bulat paling sedikit?`,
      Math.ceil((50 + b) / a),
      `Produksi minimal ${50 + b}. Bagi dengan ${a} dan bulatkan ke atas.`,
    ],
    [
      `Panjang taman dua kali lebar ${v} ditambah ${a} meter. Pagar mengelilinginya kecuali pintu 2 meter. Tulis model sederhana panjang pagar dalam meter.`,
      `6${v}+${2 * a - 2}`,
      "Dua kali jumlah panjang dan lebar, lalu kurangi lebar pintu.",
    ],
  ]),
];
