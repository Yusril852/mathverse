import type { Question, Difficulty } from "../questionBank/types";
import { num } from "../questionBank/algebra/builder";
export const sites = [
  {
    name: "Angle Temple",
    npc: "Arka",
    topic: "sudut",
    code: "angle",
    color: "#fbbf24",
    hint: "Ukur sudut untuk membuka kuil.",
  },
  {
    name: "Similarity Tower",
    npc: "Skala",
    topic: "sebangun",
    code: "scale",
    color: "#2dd4bf",
    hint: "Cocokkan rasio sisi menara.",
  },
  {
    name: "Triangle City",
    npc: "Tria",
    topic: "segitiga",
    code: "triangle",
    color: "#c084fc",
    hint: "Temukan sisi yang bersesuaian.",
  },
] as const;
type Item = [string, number, string];
function problems(n: number): Item[][] {
  const a = n * 5,
    b = n + 2,
    c = 2 * n;
  return [
    [
      [`Pelengkap sudut ${a}° berapa derajat?`, 90 - a, "Kurangi 90 dengan sudut awal."],
      [`Pelurus ${a}° berapa derajat?`, 180 - a, "Jumlahnya 180°."],
      [`Sudut bertolak belakang dengan ${a}° berapa derajat?`, a, "Keduanya sama besar."],
      [`Satu putaran dikurangi ${a}° tersisa berapa derajat?`, 360 - a, "Satu putaran 360°."],
      [
        `Garis bagi membagi sudut ${2 * a}° menjadi dua sama besar. Berapa derajat tiap bagian?`,
        a,
        "Bagi besar sudut dengan dua.",
      ],
    ],
    [
      [
        `Dua garis sejajar dipotong transversal. Jika satu sudut ${a}°, berapa derajat sudut sehadapnya?`,
        a,
        "Sudut sehadap sama besar.",
      ],
      [
        `Sudut dalam sepihak pada dua garis sejajar adalah ${a}° dan x°. Tentukan x.`,
        180 - a,
        "Jumlah kedua sudut 180°.",
      ],
      [
        `Tiga sudut di satu sisi garis lurus adalah 45°, ${a}° dan x°. Berapa x?`,
        135 - a,
        "Kurangi 180 dengan dua sudut diketahui.",
      ],
      [`Sudut berpenyiku adalah x° dan ${n}0°. Tentukan x.`, 90 - n * 10, "Jumlahnya 90°."],
      [
        `Dua sudut berpelurus sama dengan x° dan (x + ${2 * n})°. Tentukan x.`,
        90 - n,
        "Kurangi 180 dengan selisih lalu bagi dua.",
      ],
    ],
    [
      [
        `Sudut bertolak belakang (3x + ${n})° dan ${4 * n}°. Tentukan x.`,
        n,
        "Samakan kedua sudut lalu bagi selisih dengan 3.",
      ],
      [
        `Sudut dalam sepihak pada garis sejajar (2x + ${a})° dan (x + ${3 * n - a + 30})°. Tentukan x.`,
        50 - n,
        "Kurangi 180 dengan kedua konstanta lalu bagi 3.",
      ],
      [
        `Empat sudut di satu titik adalah x°, 2x°, 90° dan ${3 * n}°. Tentukan x.`,
        90 - n,
        "Jumlahnya 360°. Pisahkan 3x.",
      ],
      [
        `Besar dua sudut berpenyiku berbeda ${2 * a}°. Berapa derajat yang lebih kecil?`,
        45 - a,
        "Kurangi 90 dengan selisih lalu bagi dua.",
      ],
      [
        `Dua garis sejajar dipotong garis ketiga. Sudut dalam berseberangan (5x − ${n})° dan ${4 * n}°. Tentukan x.`,
        n,
        "Tambahkan konstanta ke sudut kedua lalu bagi 5.",
      ],
    ],
    [
      [
        `Panjang ${n} cm diperbesar 3 kali. Berapa cm hasilnya?`,
        3 * n,
        "Kalikan panjang dengan 3.",
      ],
      [`Sisi 4 cm menjadi ${4 * n} cm. Berapa faktor skala?`, n, "Bagi sisi baru dengan asal."],
      [`Foto selebar ${2 * n} cm diperkecil setengah. Lebar baru dalam cm?`, n, "Bagi dua."],
      [
        `Bangun sebangun memiliki sudut bersesuaian dengan ${a}°. Berapa derajat besarnya?`,
        a,
        "Skala mempertahankan sudut.",
      ],
      [
        `Keliling persegi ${4 * n} cm. Bila skala 2, keliling baru dalam cm?`,
        8 * n,
        "Kalikan keliling dengan skala.",
      ],
    ],
    [
      [
        `Foto 4 × ${n} cm diperbesar hingga sisi pertama 12 cm. Berapa cm sisi kedua?`,
        3 * n,
        "Faktor skala 12 dibagi 4.",
      ],
      [
        `Peta skala 1 banding 200. Berapa meter jarak asli untuk ${n} cm?`,
        2 * n,
        "Kalikan 200 lalu bagi 100.",
      ],
      [
        `Sebuah bangun diperbesar secara sebangun. Panjang satu sisinya berubah dari 2 cm menjadi ${c} cm. Berapa kali luas semula?`,
        n * n,
        "Kuadratkan faktor panjang.",
      ],
      [
        `Model 5 cm mewakili ${5 * n} m. Berapa meter untuk model 8 cm?`,
        8 * n,
        "Cari ukuran asli per cm lalu kalikan 8.",
      ],
      [
        `Dua persegi panjang sebangun memiliki lebar 3 dan 6 cm. Panjang yang besar ${4 * n} cm. Panjang kecil dalam cm?`,
        c,
        "Bagi panjang besar dengan rasio lebar.",
      ],
    ],
    [
      [
        `Luas dua bangun sebangun 9 dan ${9 * n * n} cm². Berapa rasio keliling besar terhadap kecil?`,
        n,
        "Ambil akar rasio luas.",
      ],
      [
        `Foto ${n} × ${b} cm diperbesar dengan faktor 3. Berapa pertambahan luas dalam cm²?`,
        8 * n * b,
        "Luas baru sembilan kali semula. Kurangi luas awal.",
      ],
      [
        `Persegi panjang rasio sisi 2 banding 3 memiliki keliling ${10 * n} cm. Lebar terpendek dalam cm?`,
        c,
        "Keliling memuat sepuluh bagian. Ambil dua bagian.",
      ],
      [
        `Luas miniatur ${n} cm². Panjang sebenarnya 5 kali model. Luas sebenarnya dalam cm²?`,
        25 * n,
        "Faktor luas adalah 5 kuadrat.",
      ],
      [
        `Lebar poster ${4 * n} cm diperkecil setengah lalu diperbesar 3 kali. Berapa cm selisih akhir dan awal?`,
        c,
        "Skala gabungan 1,5. Ambil setengah ukuran awal.",
      ],
    ],
    [
      [`Sudut segitiga 60°, ${a}° dan x°. Tentukan x.`, 120 - a, "Jumlah sudut segitiga 180°."],
      [
        `Segitiga ABC dan DEF sebangun berurutan. Jika A = ${a}°, berapa derajat D?`,
        a,
        "A bersesuaian dengan D.",
      ],
      [
        `Segitiga siku-siku punya sudut lancip ${a}°. Sudut lancip lain dalam derajat?`,
        90 - a,
        "Dua sudut lancip berjumlah 90°.",
      ],
      [
        `Segitiga sama kaki bersudut puncak ${2 * a}°. Berapa derajat tiap sudut alas?`,
        90 - a,
        "Bagi dua sisa dari 180°.",
      ],
      [
        `Alas segitiga ${n} cm. Salinan sebangun diperbesar 4 kali. Alas baru dalam cm?`,
        4 * n,
        "Gunakan faktor 4.",
      ],
    ],
    [
      [
        `Segitiga ABC sebangun DEF berurutan. AB = 3, DE = 9, BC = ${n}. Tentukan EF.`,
        3 * n,
        "Kalikan BC dengan DE dibagi AB.",
      ],
      [
        `Tongkat 2 m berbayang 1 m. Pohon berbayang ${n} m pada saat dan tanah datar yang sama. Tinggi pohon dalam m?`,
        c,
        "Rasio tinggi terhadap bayangan adalah 2.",
      ],
      [
        `Segitiga sebangun memiliki alas 5 dan 10 cm. Tinggi yang kecil ${b} cm. Tinggi besar dalam cm?`,
        2 * b,
        "Tinggi mengikuti rasio alas.",
      ],
      [
        `DE sejajar BC dalam segitiga ABC dengan D di AB dan E di AC. AD = 2, AB = 6, DE = ${n}. Tentukan BC.`,
        3 * n,
        "Segitiga ADE dan ABC sebangun. Gunakan AB dibagi AD.",
      ],
      [
        `Sisi segitiga 3, 4, 5 diperbesar dengan faktor ${n}. Keliling hasilnya?`,
        12 * n,
        "Kalikan jumlah sisi dengan skala.",
      ],
    ],
    [
      [
        `Dalam segitiga ABC, DE sejajar BC, D di AB dan E di AC. AD = 3, DB = 2, AE = ${3 * n}. Tentukan EC.`,
        c,
        "Gunakan EC dibagi AE sama dengan DB dibagi AD.",
      ],
      [
        `Luas dua segitiga sebangun 8 dan ${8 * n * n} cm². Sisi kecil 6 cm. Sisi besar yang bersesuaian dalam cm?`,
        6 * n,
        "Kalikan enam dengan akar rasio luas.",
      ],
      [
        `Segitiga siku-siku dibagi oleh tinggi ke sisi miring menjadi dua segitiga sebangun. Proyeksinya ${n} dan ${4 * n} cm. Panjang tinggi dalam cm?`,
        c,
        "Kedua segitiga kecil sebangun. Jika proyeksi p dan q serta tinggi t, maka p : t = t : q. Jadi t adalah akar dari p × q.",
      ],
      [
        `Keliling dua segitiga sebangun berbeda ${12 * n} cm. Rasio kecil terhadap besar 2 banding 5. Keliling kecil dalam cm?`,
        8 * n,
        "Selisih tiga bagian. Ambil dua bagian.",
      ],
      [
        `Segitiga sebangun memiliki alas ${n} dan ${3 * n} cm. Luas besar ${9 * b} cm². Selisih luas dalam cm²?`,
        8 * b,
        "Luas kecil sepersembilan luas besar. Ambil delapan bagian.",
      ],
    ],
  ];
}
export const geometryBank: Question[] = Array.from({ length: 5 }, (_, i) =>
  problems(i + 3).flatMap((set, j) =>
    set.map(([prompt, value, step], k): Question => {
      const s = sites[Math.floor(j / 3)]!,
        difficulty = ((j % 3) + 1) as Difficulty;
      return {
        id: `geo-${s.code}-${difficulty}-${String(i * 5 + k + 1).padStart(2, "0")}`,
        topic: "Kesebangunan",
        subtopic: s.topic,
        difficulty,
        learningObjective: [
          "Menghitung sudut berdasarkan hubungan antarsudut",
          "Menerapkan rasio panjang dan luas pada bangun sebangun",
          "Menentukan ukuran segitiga dari kesebangunan dan hubungan sudut",
        ][Math.floor(j / 3)]!,
        cognitiveLevel: difficulty === 1 ? "C2" : difficulty === 2 ? "C3" : "C4",
        type: "short-answer",
        prompt,
        answer: num(String(value)),
        explanation: [step, `Hasilnya ${value}.`],
      };
    }),
  ),
).flat();
