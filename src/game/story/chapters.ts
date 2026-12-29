import { stations, tasks } from "@/learning/algebra/mission";
import { geometryBank, sites } from "@/learning/geometry/bank";
import { dataSites, statisticsBank } from "@/learning/statistics/bank";
import type { Question } from "@/learning/questionBank/types";

const statsStops = [0, 0, 1, 1, 2, 3] as const;
const statsTopics = [
  "investigasi",
  "jenis-data",
  "diagram-data",
  "batang",
  "lingkaran",
  "pilih-diagram",
] as const;
const firstFive = (bank: readonly Question[], topic: string) =>
  bank.filter((q) => q.subtopic === topic && q.difficulty === 1).slice(0, 5);

const episodes = [
  [
    "Mesin yang Kehilangan Bahasa",
    "Mesinku lupa membaca perintah. Susun variabel, koefisien, dan konstanta supaya konveyor bergerak lagi.",
    "Konveyor kembali membawa komponen.",
  ],
  [
    "Laboratorium yang Tidak Seimbang",
    "Energinya naik turun. Kelompokkan suku sejenis dan bantu aku menyeimbangkan reaktor.",
    "Reaktor kembali stabil.",
  ],
  [
    "Jembatan Menuju Harapan",
    "Komponennya sudah siap. Hitung material jembatan agar pengangkut bisa menyeberang.",
    "Pengangkut kembali melintas.",
  ],
  [
    "Rahasia Kuil Sudut",
    "Berkasnya meleset. Periksa hubungan sudut dan arahkan pemancar ke pulau seberang.",
    "Berkas energi menghubungkan pulau.",
  ],
  [
    "Menara dengan Ukuran yang Hilang",
    "Bandingkan miniatur dengan menara asli. Rasio yang tepat akan menyalakan pemancar.",
    "Menara kembali bercahaya.",
  ],
  [
    "Membangun Kembali Kota Segitiga",
    "Temukan sisi penyangga yang bersesuaian. Kami akan memasang jembatan setelah ukurannya cocok.",
    "Jembatan antarpulau tersambung.",
  ],
  [
    "Operasi Penelitian Pulau",
    "Kawasan mana yang paling butuh bantuan? Catat kondisi jaringan sekali di setiap titik yang diperiksa.",
    "Pusat riset menerima hasil survei.",
  ],
  [
    "Arsip yang Bercampur",
    "Pisahkan jenis fasilitas dari jumlah energi. Periksa juga catatan ganda atau kosong.",
    "Arsip kini terkelompok.",
  ],
  [
    "Menghidupkan Peta Informasi",
    "Temukan informasi penting dari tabel dan diagram sebelum kita umumkan ke warga.",
    "Peta informasi mulai menampilkan data.",
  ],
  [
    "Taman Batang yang Hilang",
    "Susun tinggi batang sesuai banyaknya titik yang perlu dibantu di setiap distrik.",
    "Papan frekuensi kembali aktif.",
  ],
  [
    "Museum Lingkaran",
    "Bagilah lingkaran sesuai bagian tiap kawasan dari 20 titik yang sudah diperiksa.",
    "Museum menampilkan proporsi ketiga kawasan.",
  ],
  [
    "Keputusan Sang Peneliti",
    "Pilih diagram sesuai tujuan. Kita perlu tahu di mana energi paling dibutuhkan dan berapa banyak.",
    "Observatorium kembali aktif.",
  ],
] as const;

export const chapters = [
  {
    title: "The Equation Forge",
    core: "Aljabar",
    color: "#53e5ac",
    route: "/algebra",
    missions: stations.map((s, i) => ({ ...s, episode: episodes[i]!, questions: tasks(s) })),
  },
  {
    title: "Prism Skylands",
    core: "Geometri",
    color: "#b667f4",
    route: "/geometry",
    missions: sites.map((s, i) => ({
      ...s,
      episode: episodes[3 + i]!,
      questions: firstFive(geometryBank, s.topic),
    })),
  },
  {
    title: "Data Discovery Islands",
    core: "Statistika",
    color: "#43d7ef",
    route: "/statistics",
    missions: statsTopics.map((topic, i) => ({
      ...dataSites[statsStops[i]!],
      topic,
      episode: episodes[6 + i]!,
      questions: firstFive(statisticsBank, topic),
    })),
  },
] as const;

export const crystalsQuest = "hub-kristal-angka";
export const storyMissions = chapters.flatMap(({ missions }) => [...missions]);
export const missionCount = (ids: ReadonlySet<string>, mission: (typeof storyMissions)[number]) =>
  mission.questions.filter(({ id }) => ids.has(id)).length;
export const storyCores = (ids: ReadonlySet<string>) =>
  chapters.map(({ missions }) =>
    missions.every((mission) => missionCount(ids, mission) === mission.questions.length),
  );
export const closing =
  "Kamu telah membuktikan bahwa matematika bisa membantu kita merancang, membangun, dan membuat keputusan. Kamu adalah penjaga MATHVERSE.";
