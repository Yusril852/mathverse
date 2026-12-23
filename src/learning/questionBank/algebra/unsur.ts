import { frac, group, isian, mc, num, tf, word } from "./builder";

export const unsurQuestions = [
  ...group("unsur-aljabar", 1, "Mengenali variabel, koefisien, konstanta, dan suku", [
    mc("C1", "Pada bentuk aljabar 7x + 4, variabelnya adalah …", ["7", "x", "4", "7x"], 1, [
      "Variabel adalah huruf yang mewakili bilangan yang belum diketahui.",
      "Pada 7x + 4, huruf yang ada hanya x.",
      "Jadi variabelnya x.",
    ]),
    isian("C1", "Tentukan koefisien y pada bentuk aljabar 5x − 8y + 2.", num("-8"), [
      "Koefisien adalah bilangan yang mengalikan variabel, termasuk tandanya.",
      "Suku yang memuat y adalah −8y.",
      "Jadi koefisien y adalah −8.",
    ]),
    tf("C1", "Konstanta pada bentuk aljabar 4a − 9 adalah 9.", false, [
      "Konstanta adalah suku yang tidak memuat variabel, termasuk tandanya.",
      "Bentuk 4a − 9 sama artinya dengan 4a + (−9).",
      "Jadi konstantanya −9, bukan 9. Pernyataan itu salah.",
    ]),
    mc("C2", "Banyak suku pada bentuk aljabar 2x² + 3x − 5 adalah …", ["2", "3", "4", "5"], 1, [
      "Suku dipisahkan oleh tanda tambah atau kurang.",
      "Suku-sukunya adalah 2x², 3x, dan −5.",
      "Jadi ada 3 suku.",
    ]),
    isian("C1", "Tentukan konstanta pada bentuk aljabar 6p + 11.", num("11"), [
      "Konstanta adalah suku yang tidak memuat variabel.",
      "Suku 6p memuat variabel p, sedangkan 11 tidak.",
      "Jadi konstantanya 11.",
    ]),
  ]),
  ...group("unsur-aljabar", 2, "Membedakan suku sejenis dan koefisien bertanda", [
    mc(
      "C2",
      "Manakah pasangan suku sejenis?",
      ["3x dan 3y", "4a² dan 4a", "5pq dan −2pq", "7m dan 7"],
      2,
      [
        "Suku sejenis memiliki variabel yang sama dengan pangkat yang sama.",
        "5pq dan −2pq sama-sama memuat pq.",
        "Pasangan lain berbeda variabel, berbeda pangkat, atau salah satunya konstanta.",
      ],
    ),
    isian("C2", "Tentukan koefisien x² pada bentuk aljabar −x² + 4x + 6.", num("-1"), [
      "Suku yang memuat x² adalah −x².",
      "Bentuk −x² sama dengan −1 × x².",
      "Jadi koefisien x² adalah −1.",
    ]),
    tf("C2", "Suku 2ab dan 9ba adalah suku sejenis.", true, [
      "Perkalian boleh ditukar urutannya, sehingga ba = ab.",
      "Jadi 9ba sama dengan 9ab.",
      "Variabelnya sama dengan 2ab, sehingga pernyataan itu benar.",
    ]),
    mc(
      "C2",
      `Koefisien x pada bentuk aljabar ${frac("x", 4)} + 3 adalah …`,
      ["4", "1", frac(1, 4), "3"],
      2,
      [
        `Bentuk ${frac("x", 4)} artinya x dibagi 4.`,
        `Membagi dengan 4 sama dengan mengalikan dengan ${frac(1, 4)}, jadi ${frac("x", 4)} = ${frac(1, 4)} × x.`,
        `Jadi koefisien x adalah ${frac(1, 4)}.`,
      ],
    ),
    isian(
      "C1",
      "Dua suku yang variabel dan pangkat variabelnya sama disebut suku …",
      word("sejenis", "suku sejenis"),
      [
        "Contohnya 3x dan 8x: variabel dan pangkatnya sama.",
        "Pasangan seperti itu disebut suku sejenis.",
      ],
    ),
  ]),
  ...group("unsur-aljabar", 3, "Menganalisis unsur bentuk aljabar yang lebih rumit", [
    isian(
      "C4",
      "Pada bentuk aljabar 3x² − x² − 7x + 2, tentukan koefisien x² setelah suku sejenis digabungkan.",
      num("2"),
      [
        "Suku yang memuat x² adalah 3x² dan −x².",
        "Koefisiennya 3 dan −1.",
        "3 + (−1) = 2, sehingga hasil gabungannya 2x².",
        "Jadi koefisien x² adalah 2.",
      ],
    ),
    mc(
      "C4",
      "Diketahui bentuk aljabar 5a + a − 3b − 4. Pernyataan yang benar adalah …",
      [
        "Ada dua suku yang sejenis, yaitu 5a dan a",
        "Koefisien b adalah 3",
        "Konstantanya adalah 4",
        "Bentuk itu memiliki tiga variabel",
      ],
      0,
      [
        "5a dan a sama-sama memuat variabel a, jadi keduanya sejenis.",
        "Koefisien b adalah −3, bukan 3.",
        "Konstantanya −4, bukan 4.",
        "Variabelnya hanya dua, yaitu a dan b.",
      ],
    ),
    isian(
      "C3",
      "Jumlahkan koefisien x, koefisien y, dan konstanta dari bentuk aljabar 6x − 4y − 3.",
      num("-1"),
      [
        "Koefisien x adalah 6.",
        "Koefisien y adalah −4.",
        "Konstantanya −3.",
        "6 + (−4) + (−3) = −1.",
      ],
    ),
    tf(
      "C4",
      "Bentuk aljabar 4x − 4x + 2y + 1 masih memuat variabel x setelah disederhanakan.",
      false,
      [
        "Suku sejenis yang memuat x adalah 4x dan −4x.",
        "4x − 4x = 0, sehingga suku x habis.",
        "Hasilnya 2y + 1, jadi pernyataan itu salah.",
      ],
    ),
    mc(
      "C4",
      `Koefisien m pada bentuk aljabar ${frac("2m − 6", 3)} adalah …`,
      ["2", frac(2, 3), "−2", frac(1, 3)],
      1,
      [
        `Setiap suku pada pembilang dibagi 3: ${frac("2m − 6", 3)} = ${frac("2m", 3)} − ${frac(6, 3)}.`,
        `${frac("2m", 3)} = ${frac(2, 3)} × m, sedangkan ${frac(6, 3)} = 2.`,
        `Jadi koefisien m adalah ${frac(2, 3)}.`,
      ],
    ),
  ]),
];
