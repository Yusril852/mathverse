import type { Difficulty, Question } from "../questionBank/types";

export const statsTopics = [
  "investigasi",
  "jenis-data",
  "diagram-data",
  "batang",
  "lingkaran",
  "pilih-diagram",
] as const;
export const dataSites = [
  {
    name: "Data Research Center",
    npc: "Riset",
    topic: "investigasi",
    code: "research",
    color: "#22d3ee",
    hint: "Rancang survei dan kenali jenis datanya.",
  },
  {
    name: "Bar Chart Park",
    npc: "Bara",
    topic: "batang",
    code: "bar",
    color: "#34d399",
    hint: "Bandingkan frekuensi dalam diagram batang.",
  },
  {
    name: "Pie Chart Museum",
    npc: "Pia",
    topic: "lingkaran",
    code: "pie",
    color: "#fbbf24",
    hint: "Ubah frekuensi menjadi bagian lingkaran.",
  },
  {
    name: "Data Decision Center",
    npc: "Dara",
    topic: "pilih-diagram",
    code: "decision",
    color: "#c084fc",
    hint: "Pilih diagram sesuai tujuan komunikasi.",
  },
] as const;
type Item = [string, number | string, string];
const scenarios = ["perpustakaan", "kantin", "taman", "laboratorium", "lapangan"];
function problems(n: number, i: number): Item[][] {
  const a = n * 2,
    b = n * 3,
    total = 10 * n,
    place = scenarios[i]!;
  return [
    [
      [
        `Survei ${place} memakai pertanyaan tentang kebiasaan membaca. Apakah ini tahap pengumpulan atau penyajian?`,
        "pengumpulan",
        "Survei menghimpun jawaban responden.",
      ],
      [
        `Petugas ${place} ingin tahu jumlah pengunjung. Pilih cara langsung: observasi atau dugaan?`,
        "observasi",
        "Hitung kejadian yang diamati.",
      ],
      [
        `Dari ${total} siswa di ${place}, ${a} diwawancarai. Berapa besar sampelnya?`,
        a,
        "Sampel adalah bagian yang diteliti.",
      ],
      [
        `Dari ${total} siswa di ${place}, ${b} diwawancarai. Berapa ukuran populasinya?`,
        total,
        "Populasi mencakup seluruh kelompok sasaran.",
      ],
      [
        `Untuk survei ${place}, pertanyaan beli atau tidak menghasilkan berapa kategori?`,
        2,
        "Kategori jawabannya ya dan tidak.",
      ],
    ],
    [
      [
        `Survei ${place} membagi ${total} siswa menjadi 5 kelompok sama besar. Berapa siswa per kelompok?`,
        a,
        "Bagi populasi dengan lima.",
      ],
      [
        `Di ${place}, ${a} dan ${b} siswa dari dua kelas menjawab. Berapa respons total?`,
        a + b,
        "Jumlahkan respons kedua kelas.",
      ],
      [
        `Dari ${total} undangan survei ${place}, ${b} tidak menjawab. Berapa yang menjawab?`,
        total - b,
        "Kurangi undangan dengan yang tidak menjawab.",
      ],
      [
        `Di ${place}, ${a} jawaban dari ${total} dipilih acak. Berapa persen yang dipilih?`,
        20,
        "Bagi sampel dengan total, kalikan 100.",
      ],
      [
        `Untuk survei semua siswa di ${place}, memilih hanya anggota satu klub berisiko bias atau acak?`,
        "bias",
        "Satu klub belum tentu mewakili semua siswa.",
      ],
    ],
    [
      [
        `Dua kelompok di ${place} berisi ${a} dan ${b} siswa. Jika semua merespons, berapa persen respons dari kelompok pertama?`,
        40,
        "Bandingkan kelompok pertama dengan jumlah keduanya.",
      ],
      [
        `Target respons ${total} di ${place}. Dua putaran memperoleh ${a} dan ${b} respons sah berbeda. Kurang berapa?`,
        total - a - b,
        "Kurangi target dengan total sah.",
      ],
      [
        `Survei ${place} punya ${total} respons termasuk ${a} duplikat tambahan. Berapa respons unik?`,
        total - a,
        "Buang salinan tambahan saja.",
      ],
      [
        `Di ${place}, pilih istilah untuk survei seluruh populasi: sensus atau sampel?`,
        "sensus",
        "Sensus mencatat seluruh anggota populasi.",
      ],
      [
        `Dari ${total} catatan di ${place}, ${a} kosong. Berapa persen lengkap?`,
        80,
        "Hitung bagian lengkap dari seluruh catatan.",
      ],
    ],
    ...[
      [
        "jenis data",
        ["warna favorit", "jumlah buku", "tinggi badan", "nomor induk", "jenis kendaraan"],
      ],
      [
        "diagram",
        [
          "membandingkan kategori",
          "bagian dari keseluruhan",
          "perubahan berkala",
          "jumlah tiap kategori",
          "perkembangan harian",
        ],
      ],
      ["batang", ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"]],
      ["lingkaran", ["musik", "olahraga", "baca", "seni", "sains"]],
      [
        "pilihan diagram",
        [
          "perubahan dari waktu ke waktu",
          "persentase tiap kategori sebagai bagian dari satu keseluruhan",
          "banding antarkelompok",
          "peringkat tiap kategori",
          "tren setiap bulan",
        ],
      ],
    ].flatMap(([name, labels], topic) => {
      const results = [
        ["kategori", "diskret", "kontinu", "kategori", "kategori"],
        ["batang", "lingkaran", "garis", "batang", "garis"],
        [],
        [],
        ["garis", "lingkaran", "batang", "batang", "garis"],
      ];
      return [1, 2, 3].map((level) =>
        (labels as string[]).map((label, j): Item => {
          const f = n + j + 1;
          if (topic === 2 || topic === 3) {
            const pie = topic === 3;
            if (pie && level === 1)
              return [
                `Di ${place}, ${label} mewakili ${f} dari ${5 * f} pilihan. Berapa persen bagian itu?`,
                20,
                "Bagi jumlah kategori dengan total lalu kalikan 100.",
              ];
            if (pie && level === 2)
              return [
                `Sektor ${label} di ${place} berisi ${f} dari ${4 * f} pilihan. Berapa derajat sektor itu?`,
                90,
                "Kalikan proporsi dengan 360°.",
              ];
            if (pie)
              return [
                `Sektor ${label} di ${place} bersudut 72° dari total ${5 * f} pilihan. Berapa frekuensinya?`,
                f,
                "72° adalah seperlima putaran.",
              ];
            if (level === 1)
              return [
                `Pada diagram ${place}, batang ${label} tingginya ${f} petak. Satu petak dua orang. Berapa orang?`,
                2 * f,
                "Kalikan tinggi dengan skala.",
              ];
            if (level === 2)
              return [
                `Di ${place}, batang ${label} menunjukkan ${3 * f} orang. Targetnya ${5 * f}. Tambahan berapa orang?`,
                2 * f,
                "Kurangi target dengan jumlah tercatat.",
              ];
            return [
              `Di ${place}, batang ${label} menunjukkan ${f} dari ${4 * f} kunjungan mingguan. Berapa persen kunjungan hari itu?`,
              25,
              "Bagi nilai batang dengan total.",
            ];
          }
          const key = results[topic]![j]!;
          const context = [
            `Catatan ${place} memuat ${f} pengamatan.`,
            `Tim ${place} membandingkan hasil ${f} pengamatan.`,
            `Tim ${place} akan menyajikan laporan dari ${f} pengamatan.`,
          ][level - 1]!;
          if (topic === 0)
            return [
              `${context} Apa jenis variabel ${label}: kategori, diskret, atau kontinu?`,
              key,
              key === "kategori"
                ? "Nilai adalah label, bukan ukuran."
                : key === "diskret"
                  ? "Nilainya hasil membilang."
                  : "Nilainya hasil pengukuran.",
            ];
          return [
            `${context} Dalam latihan ${name}, pilih batang, garis, atau lingkaran untuk ${label}.`,
            key,
            key === "garis"
              ? "Garis memperlihatkan perubahan berurutan."
              : key === "lingkaran"
                ? "Lingkaran memperlihatkan bagian dari total."
                : "Batang memudahkan perbandingan kategori.",
          ];
        }),
      );
    }),
  ];
}
export const statisticsBank: Question[] = Array.from({ length: 5 }, (_, i) =>
  problems(i + 3, i).flatMap((items, group) =>
    items.map(([prompt, key, step], j): Question => {
      const topic = statsTopics[Math.floor(group / 3)]!;
      const difficulty = ((group % 3) + 1) as Difficulty;
      return {
        id: `stat-${topic}-${difficulty}-${String(i * 5 + j + 1).padStart(2, "0")}`,
        topic: "Data dan Diagram",
        subtopic: topic,
        difficulty,
        cognitiveLevel: difficulty === 1 ? "C2" : difficulty === 2 ? "C3" : "C4",
        learningObjective: "Menafsirkan data dan memilih cara penyajian",
        prompt,
        type: "short-answer",
        answer:
          typeof key === "number"
            ? { kind: "number", value: String(key) }
            : { kind: "text", accepted: [key] },
        explanation: [step, `Jawabannya ${key}.`],
      };
    }),
  ),
).flat();
