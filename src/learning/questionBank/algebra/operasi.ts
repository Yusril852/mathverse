import { expr, frac, group, isian, mc, num, tf } from "./builder";

const SIMPLE = "Sederhanakan (tanpa kurung) dan tulis dalam urutan baku:";

export const operasiQuestions = [
  ...group(
    "operasi-aljabar",
    1,
    "Menjumlahkan, mengurangkan, dan mengalikan bentuk aljabar sederhana",
    [
      isian("C3", `${SIMPLE} 4x + 3x`, expr("7x"), [
        "4x dan 3x adalah suku sejenis.",
        "Jumlahkan koefisiennya: 4 + 3 = 7.",
        "Hasilnya 7x.",
      ]),
      mc("C3", "Hasil dari 9a − 4a adalah …", ["5", "5a", "13a", "36a"], 1, [
        "9a dan 4a adalah suku sejenis.",
        "Kurangkan koefisiennya: 9 − 4 = 5.",
        "Hasilnya 5a, variabel a tetap ditulis.",
      ]),
      tf("C2", "3p + 2q sama dengan 5pq.", false, [
        "3p dan 2q memiliki variabel berbeda, jadi bukan suku sejenis.",
        "Suku tidak sejenis tidak bisa dijumlahkan menjadi satu suku.",
        "Jadi pernyataan itu salah.",
      ]),
      isian("C3", `${SIMPLE} 3 × (x + 2)`, expr("3x+6"), [
        "Gunakan sifat distributif: kalikan 3 ke setiap suku dalam kurung.",
        "3 × x = 3x dan 3 × 2 = 6.",
        "Hasilnya 3x + 6.",
      ]),
      mc("C3", "Hasil dari 5 × 2y adalah …", ["7y", "10y", "52y", "y + 10"], 1, [
        "Kalikan bilangannya: 5 × 2 = 10.",
        "Variabel y tetap.",
        "Hasilnya 10y.",
      ]),
    ],
  ),
  ...group("operasi-aljabar", 2, "Menyederhanakan bentuk aljabar dengan sifat operasi", [
    isian("C3", `${SIMPLE} 5x − 2x + 7 − 3`, expr("3x+4"), [
      "Kelompokkan suku sejenis: (5x − 2x) + (7 − 3).",
      "5x − 2x = 3x.",
      "7 − 3 = 4.",
      "Hasilnya 3x + 4.",
    ]),
    mc(
      "C3",
      "Hasil dari (6a − 2) − (4a − 5) adalah …",
      ["2a − 7", "2a + 3", "10a − 7", "2a − 3"],
      1,
      [
        "Tanda kurang di depan kurung mengubah tanda setiap suku di dalamnya.",
        "Bentuknya menjadi 6a − 4a − 2 + 5.",
        "6a − 4a = 2a dan −2 + 5 = 3.",
        "Hasilnya 2a + 3.",
      ],
    ),
    isian("C3", `${SIMPLE} −2(x − 4)`, expr("-2x+8"), [
      "Kalikan −2 ke setiap suku dalam kurung.",
      "−2 × x = −2x.",
      "−2 × (−4) = 8.",
      "Hasilnya −2x + 8.",
    ]),
    tf("C3", `${frac("6x + 9", 3)} sama dengan 2x + 3.`, true, [
      `Bagi setiap suku pembilang dengan 3: ${frac("6x", 3)} + ${frac(9, 3)}.`,
      `${frac("6x", 3)} = 2x dan ${frac(9, 3)} = 3.`,
      "Hasilnya 2x + 3, jadi pernyataan itu benar.",
    ]),
    isian(
      "C3",
      `Hitung ${frac("x", 2)} + ${frac("x", 3)}. Tulis dalam bentuk paling sederhana.`,
      expr("5x/6"),
      [
        "Samakan penyebutnya. KPK dari 2 dan 3 adalah 6.",
        `${frac("x", 2)} = ${frac("3x", 6)} dan ${frac("x", 3)} = ${frac("2x", 6)}.`,
        `${frac("3x", 6)} + ${frac("2x", 6)} = ${frac("5x", 6)}.`,
      ],
    ),
  ]),
  ...group("operasi-aljabar", 3, "Menyelesaikan operasi bentuk aljabar bertahap", [
    isian("C3", `${SIMPLE} 3(2x − 1) − 2(x − 5)`, expr("4x+7"), [
      "Buka kurung pertama: 3(2x − 1) = 6x − 3.",
      "Buka kurung kedua: −2(x − 5) = −2x + 10.",
      "Gabungkan: 6x − 2x − 3 + 10.",
      "Hasilnya 4x + 7.",
    ]),
    mc(
      "C3",
      "Hasil dari (x + 3)(x + 2) adalah …",
      ["x² + 6", "x² + 5x + 6", "x² + 6x + 5", "2x + 5"],
      1,
      [
        "Kalikan setiap suku kurung pertama dengan setiap suku kurung kedua.",
        "x × x = x², x × 2 = 2x, 3 × x = 3x, dan 3 × 2 = 6.",
        "2x + 3x = 5x.",
        "Hasilnya x² + 5x + 6.",
      ],
    ),
    isian(
      "C3",
      `Hitung ${frac("x + 1", 2)} + ${frac("x − 2", 4)}. Tulis sebagai satu pecahan paling sederhana.`,
      expr("3x/4"),
      [
        "Samakan penyebutnya menjadi 4.",
        `${frac("x + 1", 2)} = ${frac("2x + 2", 4)}.`,
        `${frac("2x + 2", 4)} + ${frac("x − 2", 4)} = ${frac("2x + x + 2 − 2", 4)}.`,
        `2x + x = 3x dan 2 − 2 = 0, sehingga hasilnya ${frac("3x", 4)}.`,
      ],
    ),
    tf("C4", "(x + 4)² sama dengan x² + 16.", false, [
      "(x + 4)² artinya (x + 4)(x + 4).",
      "Hasil perkaliannya x² + 4x + 4x + 16 = x² + 8x + 16.",
      "Suku 8x tidak boleh hilang, jadi pernyataan itu salah.",
    ]),
    isian("C3", "Jika x = −3, tentukan nilai 2x² − x + 4.", num("25"), [
      "Ganti x dengan −3: 2 × (−3)² − (−3) + 4.",
      "(−3)² = 9, sehingga 2 × 9 = 18.",
      "−(−3) = 3.",
      "18 + 3 + 4 = 25.",
    ]),
  ]),
];
