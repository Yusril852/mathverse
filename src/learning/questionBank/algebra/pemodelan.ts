import { expr, frac, group, isian, mc, num, tf } from "./builder";

export const pemodelanQuestions = [
  ...group("pemodelan-aljabar", 1, "Mengubah kalimat sederhana menjadi bentuk aljabar", [
    mc(
      "C2",
      "Umur Budi x tahun. Ani 3 tahun lebih tua dari Budi. Umur Ani adalah …",
      ["x − 3", "3x", "x + 3", frac("x", 3)],
      2,
      [
        "Lebih tua 3 tahun berarti ditambah 3.",
        "Umur Ani = umur Budi + 3.",
        "Jadi umur Ani x + 3 tahun.",
      ],
    ),
    isian("C3", "Harga satu buku y rupiah. Tulis bentuk aljabar untuk harga 4 buku.", expr("4y"), [
      "4 buku berarti 4 kali harga satu buku.",
      "Harga 4 buku = 4 × y = 4y rupiah.",
    ]),
    tf("C2", "Kalimat “suatu bilangan n dikurangi 7” ditulis −n + 7.", false, [
      "Yang dikurangi adalah bilangan n.",
      "Bentuk yang benar adalah n − 7.",
      "Pada pengurangan urutan tidak boleh ditukar, jadi pernyataan itu salah.",
    ]),
    mc(
      "C2",
      "Sebanyak m permen dibagi rata kepada 5 anak. Banyak permen tiap anak adalah …",
      ["5m", "m − 5", frac("m", 5), frac(5, "m")],
      2,
      ["Dibagi rata kepada 5 anak berarti dibagi 5.", `Tiap anak mendapat ${frac("m", 5)} permen.`],
    ),
    isian(
      "C3",
      "Panjang sebuah persegi panjang p cm dan lebarnya 6 cm. Tulis bentuk aljabar luasnya (dalam cm²).",
      expr("6p"),
      [
        "Luas persegi panjang = panjang × lebar.",
        "Luas = p × 6.",
        "Bilangan ditulis di depan: 6p.",
      ],
    ),
  ]),
  ...group("pemodelan-aljabar", 2, "Memodelkan masalah kontekstual dua langkah", [
    isian(
      "C3",
      "Tarif parkir Rp3.000 untuk jam pertama, lalu Rp2.000 untuk setiap jam tambahan. Jika jam tambahannya t jam, tulis bentuk aljabar biaya parkir (dalam rupiah, urutan baku).",
      expr("2000t+3000"),
      [
        "Biaya jam tambahan = 2.000 × t = 2.000t.",
        "Tambahkan biaya jam pertama 3.000.",
        "Urutan baku: suku bervariabel di depan, jadi 2.000t + 3.000.",
      ],
    ),
    mc(
      "C3",
      "Keliling persegi panjang dengan panjang (x + 4) cm dan lebar x cm adalah …",
      ["(2x + 4) cm", "(4x + 8) cm", "(x² + 4x) cm", "(4x + 4) cm"],
      1,
      [
        "Keliling = 2 × (panjang + lebar).",
        "Panjang + lebar = x + x + 4 = 2x + 4.",
        "2 × (2x + 4) = 4x + 8.",
      ],
    ),
    isian(
      "C3",
      "Sari mempunyai uang Rp50.000. Ia membeli n pensil seharga Rp4.000 per buah. Tulis sisa uang Sari dalam urutan baku (suku bervariabel di depan).",
      expr("-4000n+50000"),
      [
        "Harga n pensil = 4.000n.",
        "Sisa uang adalah uang awal Rp50.000 dikurangi harga pensil.",
        "Urutan baku menaruh suku bervariabel di depan: −4.000n + 50.000.",
      ],
    ),
    tf("C2", "“Dua kali jumlah suatu bilangan a dan 5” ditulis 2a + 5.", false, [
      "Yang dikalikan dua adalah jumlahnya, yaitu (a + 5).",
      "Bentuknya 2(a + 5) = 2a + 10.",
      "Jadi pernyataan itu salah.",
    ]),
    isian(
      "C3",
      "Sebuah taksi memasang tarif awal Rp7.000 ditambah Rp5.000 per kilometer. Berapa rupiah biaya perjalanan 6 kilometer?",
      num("37000", { units: ["Rp"] }),
      [
        "Model biayanya 5.000k + 7.000, dengan k jarak dalam kilometer.",
        "Ganti k dengan 6: 5.000 × 6 + 7.000.",
        "30.000 + 7.000 = 37.000.",
      ],
    ),
  ]),
  ...group("pemodelan-aljabar", 3, "Menyusun dan menggunakan model untuk memecahkan masalah", [
    mc(
      "C4",
      "Tiga bilangan bulat berurutan, yang terkecil n. Jumlah ketiganya adalah …",
      ["n + 3", "3n + 3", "3n + 6", "n³ + 3"],
      1,
      [
        "Bilangan itu adalah n, n + 1, dan n + 2.",
        "Jumlahnya n + (n + 1) + (n + 2).",
        "Hasilnya 3n + 3.",
      ],
    ),
    isian(
      "C4",
      "Lebar sebuah taman x meter. Panjangnya 3 meter kurang dari dua kali lebarnya. Tulis bentuk paling sederhana (tanpa kurung) untuk keliling taman (dalam meter).",
      expr("6x-6"),
      [
        "Panjang = 2x − 3.",
        "Keliling = 2 × (panjang + lebar) = 2 × ((2x − 3) + x).",
        "= 2 × (3x − 3).",
        "= 6x − 6.",
      ],
    ),
    isian(
      "C4",
      `Ayah membagi uang u rupiah. Kakak mendapat ${frac(1, 2)} bagian dan adik ${frac(1, 5)} bagian. Tulis bagian uang yang tersisa sebagai pecahan paling sederhana dalam u.`,
      expr("3u/10"),
      [
        `Bagian yang sudah dibagikan: ${frac(1, 2)} + ${frac(1, 5)} = ${frac(5, 10)} + ${frac(2, 10)} = ${frac(7, 10)}.`,
        `Sisanya: 1 − ${frac(7, 10)} = ${frac(3, 10)}.`,
        `Jadi uang tersisa ${frac("3u", 10)} rupiah.`,
      ],
    ),
    tf(
      "C4",
      "Harga 2 apel dan 3 jeruk dengan harga apel a rupiah dan jeruk j rupiah dapat ditulis 5aj.",
      false,
      [
        "Harga 2 apel = 2a dan harga 3 jeruk = 3j.",
        "Totalnya 2a + 3j.",
        "a dan j bukan suku sejenis, jadi tidak bisa menjadi 5aj.",
      ],
    ),
    isian(
      "C4",
      `Tabungan Dina sekarang Rp20.000. Setiap minggu ia menambah Rp5.000. Setelah berapa minggu tabungannya menjadi Rp55.000?`,
      num("7", { units: ["minggu"] }),
      [
        "Model tabungan setelah w minggu: 5.000w + 20.000.",
        "Diminta 5.000w + 20.000 = 55.000.",
        "Kurangi 20.000 di kedua sisi: 5.000w = 35.000.",
        "Bagi kedua sisi dengan 5.000: w = 7.",
      ],
    ),
  ]),
];
