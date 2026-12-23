/** Data Pak Yusril, guru yang menjaga setiap tempat di dunia. Jawaban berupa teks tetap, bukan AI. */
export const TEACHER_NAME = "Pak Yusril";

export type TeacherPlaceId =
  | "spawn"
  | "main-portal"
  | "quest-board"
  | "community-plaza"
  | "achievement-hall"
  | "item-shop"
  | "gate-aljabar"
  | "gate-geometri"
  | "gate-statistika";

export interface TeacherQA {
  id: string;
  q: string;
  a: string;
}

export interface TeacherTopic {
  place: string;
  greeting: string;
  questions: TeacherQA[];
}

const ASK_LESSON: TeacherQA = {
  id: "tanya-materi",
  q: "Aku punya pertanyaan tentang pelajaran.",
  a: "Pertanyaan pelajaran akan kamu temui lewat misi dan soal latihan, lengkap dengan pembahasannya. Sementara itu, catat pertanyaanmu dan tanyakan langsung kepada gurumu di kelas.",
};

export const TEACHER_TOPICS: Record<TeacherPlaceId, TeacherTopic> = {
  spawn: {
    place: "Titik Awal",
    greeting:
      "Selamat datang di MathVerse VII! Pak Yusril, gurumu di sini. Oh ya, hampiri orb cahaya di sebelah Papan Misi. Itu Math Guardian, penjaga yang akan memberimu misi. Mau tanya apa?",
    questions: [
      {
        id: "gerak",
        q: "Bagaimana cara bergerak?",
        a: "Di komputer: WASD atau panah untuk jalan, Shift untuk lari, Spasi untuk lompat, E untuk berinteraksi, dan seret mouse untuk memutar kamera. Di HP: joystick di kiri, geser jari di kanan untuk kamera, lalu tombol Lompat, Lari, dan Aksi.",
      },
      {
        id: "apa-ini",
        q: "Apa itu MathVerse VII?",
        a: "Dunia petualangan untuk belajar matematika kelas VII semester II. Ada tiga kerajaan: Aljabar, Kesebangunan, serta Data dan Diagram. Misi dan soalnya akan hadir bertahap.",
      },
      {
        id: "nama",
        q: "Apakah nama asliku terlihat pemain lain?",
        a: "Tidak. Pemain lain hanya akan melihat nama samaran dan avatarmu, bukan nama aslimu.",
      },
      ASK_LESSON,
    ],
  },
  "main-portal": {
    place: "Portal Utama",
    greeting: "Kios Portal Utama, pusat perjalananmu menuju tiga kerajaan. Mau tahu apa?",
    questions: [
      {
        id: "fungsi",
        q: "Apa fungsi Portal Utama?",
        a: "Dari sini kamu menuju tiga kerajaan lewat gerbangnya: Aljabar di utara, Geometri di barat, dan Statistika di timur.",
      },
      {
        id: "urutan",
        q: "Kerajaan mana yang sebaiknya dikunjungi dulu?",
        a: "Semua gerbang masih terkunci dan akan dibuka bertahap. Urutan belajar yang Bapak sarankan: Aljabar, lalu Kesebangunan, lalu Data dan Diagram.",
      },
      ASK_LESSON,
    ],
  },
  "quest-board": {
    place: "Papan Misi",
    greeting: "Papan Misi. Mau tahu apa?",
    questions: [
      {
        id: "apa-misi",
        q: "Apa itu Papan Misi?",
        a: "Papan penanda misi. Misinya sendiri kamu ambil dan serahkan lewat Math Guardian, orb cahaya di dekat sini. Daftarnya ada di Jurnal Misi.",
      },
      {
        id: "menunggu",
        q: "Apa yang bisa kulakukan setelah misi selesai?",
        a: "Jelajahi Hub dan coba melompati tangga kotak. Misi kerajaan segera hadir. Sapa Pak Yusril di dekat titik awal kalau ada yang ingin ditanyakan.",
      },
      ASK_LESSON,
    ],
  },
  "community-plaza": {
    place: "Plaza Komunitas",
    greeting: "Papan aturan Plaza Komunitas, tempat berkumpul. Mau tahu apa?",
    questions: [
      {
        id: "fungsi",
        q: "Untuk apa Plaza Komunitas?",
        a: "Tempat bertemu teman yang sedang online di waktu yang sama. Avatar pemain lain terlihat di Hub saat mereka sedang bermain.",
      },
      {
        id: "aman",
        q: "Bagaimana bermain bersama dengan aman?",
        a: "Yang terlihat hanya nama samaran dan avatar. Tetap bersikap sopan, dan jangan membagikan data pribadi seperti nama lengkap, alamat, atau nomor telepon.",
      },
      ASK_LESSON,
    ],
  },
  "achievement-hall": {
    place: "Aula Prestasi",
    greeting: "Podium Aula Prestasi. Aulanya masih terkunci, tapi ini penjelasan isinya.",
    questions: [
      {
        id: "isi",
        q: "Apa isi Aula Prestasi?",
        a: "Lencana pencapaian dan papan peringkat. Aula ini segera hadir, setelah sistem level dan lencana dibuat.",
      },
      {
        id: "peringkat",
        q: "Apakah peringkat memperlihatkan nama asliku?",
        a: "Tidak. Peringkat memakai nama samaran dan avatar, dan XP permainan terpisah dari nilai pelajaranmu.",
      },
      ASK_LESSON,
    ],
  },
  "item-shop": {
    place: "Toko Item",
    greeting: "Etalase Toko Item. Tokonya masih terkunci. Mau tahu apa?",
    questions: [
      {
        id: "isi",
        q: "Apa yang akan dijual di Toko Item?",
        a: "Aksesori untuk mempercantik avatarmu. Toko ini belum aktif dan belum ada pembayaran apa pun.",
      },
      {
        id: "nilai",
        q: "Apakah item membuat nilaiku naik?",
        a: "Tidak. Item hanya mengubah tampilan avatar. Item tidak menambah XP, nilai, maupun memberi bocoran jawaban.",
      },
      ASK_LESSON,
    ],
  },
  "gate-aljabar": {
    place: "Gerbang Kerajaan Aljabar",
    greeting: "Pilar Kerajaan Aljabar. Gerbangnya masih terkunci. Mau tahu apa di baliknya?",
    questions: [
      {
        id: "isi",
        q: "Apa yang dipelajari di Kerajaan Aljabar?",
        a: "Bentuk aljabar: unsur-unsurnya, sifat dan operasinya, serta cara memodelkan masalah dengan bentuk aljabar.",
      },
      {
        id: "buka",
        q: "Kapan gerbangnya dibuka?",
        a: "Gerbang ini masih terkunci dan segera hadir.",
      },
      ASK_LESSON,
    ],
  },
  "gate-geometri": {
    place: "Gerbang Kerajaan Geometri",
    greeting: "Pilar Kerajaan Geometri. Gerbangnya masih terkunci. Silakan bertanya.",
    questions: [
      {
        id: "isi",
        q: "Apa yang dipelajari di Kerajaan Geometri?",
        a: "Kesebangunan: hubungan antarsudut, arti kesebangunan, dan kesebangunan pada segitiga.",
      },
      {
        id: "buka",
        q: "Kapan gerbangnya dibuka?",
        a: "Gerbang ini masih terkunci dan segera hadir.",
      },
      ASK_LESSON,
    ],
  },
  "gate-statistika": {
    place: "Gerbang Kerajaan Statistika",
    greeting: "Pilar Kerajaan Statistika. Gerbangnya masih terkunci. Ada pertanyaan?",
    questions: [
      {
        id: "isi",
        q: "Apa yang dipelajari di Kerajaan Statistika?",
        a: "Data dan diagram: investigasi statistika, macam-macam data, diagram dalam statistika, diagram batang, diagram lingkaran, dan memilih diagram yang tepat.",
      },
      {
        id: "buka",
        q: "Kapan gerbangnya dibuka?",
        a: "Gerbang ini masih terkunci dan segera hadir.",
      },
      ASK_LESSON,
    ],
  },
};

export const TEACHER_PLACES = Object.keys(TEACHER_TOPICS) as TeacherPlaceId[];
