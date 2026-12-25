# Arsitektur

**100% Firebase Spark sampai akhir proyek.** Semua fase wajib berjalan tanpa akun penagihan. Dilarang menambahkan Cloud Functions, Cloud Build, Artifact Registry, atau layanan lain yang memerlukan Blaze.

## Lapisan
```
Pages (React) -> Components -> game/ (Three.js, tanpa React)
     |
     v
 services/ -> firebase/ -> Firebase Spark (Auth Google, Firestore, RTDB, Hosting)
```
- **Pages/Components**: antarmuka, routing, pagar `RequireHome`.
- **game/**: engine independen dari React.
- **school/**, **auth/**: logika murni (parser roster, analitik, username publik, penentuan beranda) yang mudah dites.
- **services/**: satu-satunya tempat membaca/menulis Firestore.
- **functions/** dan **xp-server/** hanya arsip dan tidak masuk build.

## Data
| Koleksi | Isi | Akses |
| ------- | --- | ----- |
| `users` | Identitas privat | Pemilik, admin |
| `publicProfiles` | `publicUsername`, `avatarConfig` | Semua pengguna login (baca) |
| `schoolRosters` | Daftar nama per kelas | Baca: login; tulis: admin |

## Rencana kanal real-time (multiplayer)
Firestore dihitung per baca/tulis, sehingga posisi pemain yang sering berubah akan menghabiskan kuota Spark. Kehadiran dan posisi pemain direncanakan lewat **Firebase Realtime Database** (Fase 4/6), dengan Firestore hanya untuk data jarang berubah (profil, progres). Pemain lain dikenali lewat `publicProfiles` (username samaran dan avatar), tanpa data pribadi.

## Modul game (Fase 4)
```
game/
  engine/    createEngine (renderer, loop, dispose), collision, player (fisika), mathUtils, quality
  camera/    cameraMath, thirdPersonCamera (kamera orang ketiga, peredam eksponensial)
  controls/  keyboard (WASD/panah, Shift, Spasi, E, V)
  avatar/    createAvatar (rig voxel + 9 slot aksesori), animation (idle/walk/run/jump/interact/victory)
  world/     hubWorld (arena uji: collider + objek interaksi), lighting
  interaction.ts   findInteractable
  net/       presence (kontrak RTDB, throttling, interpolasi) dan publisher; kirim posisi sendiri, terima dan render pemain lain (roster, crowd instancing)
  createGame.ts    perakit sesi permainan (dipakai components/GameCanvas)
```
Aturan: `game/` tidak mengimpor React maupun Firebase. Fisika bersifat murni dan dites; langkah waktu dipecah ≤1/60 detik agar tabrakan akurat di FPS rendah. Tabrakan memakai lingkaran badan terhadap kotak/lingkaran bertinggi; objek lebih rendah dari kaki bisa dilangkahi atau dipijak.

## Kehadiran multiplayer (kontrak Fase 4, pengiriman Fase 6 Langkah 2)
Jalur RTDB `presence/hub/{uid}`: `{ x, y, z, rotY, anim, t }`, x/y/z/rotY dibulatkan 2 desimal, `rotY` dalam -π..π. `PresencePublisher` (murni, `game/net/publisher.ts`) mengirim paling cepat tiap **200 ms** dan hanya bila bergerak, berputar, atau ganti animasi. `services/presence.ts` memuat `firebase/database` secara lazy, memasang `onDisconnect().remove()` tiap koneksi pulih, dan menghapus node saat tab tersembunyi atau Hub ditutup. `VITE_FIREBASE_DATABASE_URL` kosong berarti kehadiran mati. Pemain lain diterima lewat satu listener pada `presence/hub`, dirender dengan interpolasi (tertunda 250 ms, memakai waktu terima lokal) lewat `InstancedMesh` (6 draw call tetap; maksimum 8/15/20 pemain terdekat pada low/medium/high), dengan nama samaran dan warna avatar dari `publicProfiles/{uid}` (di-cache, sekali per uid). Pemain diam mengirim detak 30 dtk; node yang tidak diperbarui 90 dtk dibuang penerima. Langganan dan node sendiri dihentikan saat tab tersembunyi. `users/{uid}` tidak pernah masuk jalur ini.

`database.rules.json`: hanya pengguna login yang boleh membaca `presence/hub`; menulis atau menghapus hanya pada node ber-`uid` sendiri; hanya enam field dengan tipe dan rentang tertentu (`anim` salah satu dari idle, walk, run, jump, interact, victory); dunia selain `hub` dan jalur lain ditolak.

Batas yang diketahui:
- **Siapa pun yang bisa login Google dapat menulis node kehadirannya sendiri**, karena RTDB tidak bisa membaca `users/{uid}` di Firestore (siswa nonaktif atau akun asing tidak terfilter). Dampaknya terbatas (satu node kecil per akun, tervalidasi). Perubahan proteksi berikutnya harus tetap kompatibel dengan Spark.
- **Kuota Spark:** satu pemain bergerak penuh mengirim sekitar 5 pesan/detik (±100 byte). Satu kelas 30 pemain yang bergerak semua mengunduh sekitar 30 × 5 × 29 × 100 byte ≈ 435 KB/detik, jadi ±1,2 GB per jam. Pemain diam tidak mengirim apa pun. Batas 10 GB/bulan bisa habis dalam beberapa kelas bila semua bergerak terus; Batas jumlah pemain yang digambar (Langkah 3) hanya membatasi beban render, bukan unduhan; unduhan dibatasi interval, keheningan pemain diam, dan berhentinya langganan saat tab tersembunyi.

## Mesin misi (Fase 7 Langkah 1)
`game/quests` murni (tanpa DOM, Three.js, jaringan): `types`, `engine` (misi diambil dari NPC pemberi, kejadian `talk|visit|interact|collect` memajukan tujuan misi aktif, penyerahan ke NPC mencatat reward), `sanitize` (data Firestore dipercaya seminimal mungkin; reward dihitung ulang dari misi selesai). Definisi misi ada di kode, `content/quests`, bukan Firestore, sampai Fase 10. Progres misi kini disimpan di `progressSummaries/{uid}.quests`.


## Peta fase
Sumber tunggal: [MASTER_SPEC.md](MASTER_SPEC.md) bagian 13 (6 tahap, 15 fase). Kolom modul adalah perkiraan awal.

| Tahap | Fase | Nama | Modul terkait |
| ----- | ---- | ---- | ------------- |
| I | 1 | Project Foundation & System Architecture | config, firebase, game/engine |
| I | 2 | Authentication & User Management (Google, fondasi multiplayer) | auth, school, services, pages/admin |
| I | 3 | UI/UX & Main Interface | app (feature flag), pages, components, styles |
| II | 4 | Core 3D Game Engine | game/engine, world, avatar, camera |
| II | 5 | Mobile Control & Performance Optimization | game/controls, config (preset grafis) |
| II | 6 | Central Hub & World Navigation (kehadiran RTDB) | game/world, game/net |
| III | 7 | Quest & Interaction Engine | game/npc, game/quests |
| III | 8 | Question Bank & Assessment Engine | learning/questionBank, learning/assessment |
| III | 9 | XP, Level & Achievement | learning, services |
| IV | 10 | Algebra Kingdom | game/world, learning/algebra |
| IV | 11 | Geometry Kingdom | learning/geometry |
| IV | 12 | Statistics Kingdom | learning/statistics |
| V | 13 | Avatar, Inventory & Creator Shop | game/inventory, marketplace |
| V | 14 | Persetujuan wali sesuai batas Spark | desain perlu ditinjau |
| VI | 15 | School Dashboard, Testing & Deployment | pages/admin, pages/teacher, ekspor laporan |

## Keputusan
- React + Vite + TypeScript, Three.js langsung (tanpa react-three-fiber).
- Code splitting: `three`, `firebase`, `react` dipisah di `vite.config.ts`.
- Dua peran saja (`admin`, `student`); admin dikunci pada satu email terverifikasi.

## Soal dan penilaian (Fase 8)
`src/learning` murni (tanpa DOM, Three.js, jaringan). `questionBank/` berisi skema dan `validateBank`; soal disimpan di kode agar tidak memakai kuota baca dan dapat ditinjau lewat Git. `assessment/` berisi normalisasi isian, penilaian (tanpa `eval`), dan pemilihan soal berbenih yang mendahulukan soal yang belum atau paling lama tidak muncul. Kunci jawaban ikut terkirim ke klien, jadi skor hanya latihan mandiri dan tidak dipakai untuk nilai akademik.
Urutan suku isian wajib baku secara default (`isStandardOrder`); salah urutan atau belum sederhana membawa `note` dengan pesan di `FEEDBACK`. Pecahan ditulis `$\frac{a}{b}$` dan diurai `questionBank/fraction.ts` menjadi data (tanpa HTML mentah).

## Fase 9 di Spark

`services/xp.ts` membaca ringkasan terkini dalam transaksi Firestore dan memanggil `applyCommand` dari `learning/progression/verify.ts`. Modul tersebut memutar ulang aksi misi, memeriksa jawaban dan menghitung XP dengan himpunan ID unik. Bila ringkasan belum ada, misi dibaca dari `playerProgress/{uid}` yang kini hanya bisa dibaca. Perubahan pertama menyimpan ringkasan baru. Riwayat lama tidak otomatis memberi XP.

- `progressSummaries/{uid}` menyimpan quests, mastered, xp dan updatedAt. Level dan lencana dihitung saat ditampilkan. Rules memeriksa daftar ID, total per tingkat (5, 10, 15), XP misi (10, 20, 30), struktur dan pertumbuhan progres. Saat bank atau hadiah berubah, perbarui rules dan uji migrasi data lama.
- `submissions/spark_{subtopic}_{difficulty}_{attempt}_{uid}` memakai dua slot khusus Spark. Rules memeriksa ID, pemilik, waktu server, skor, kelompok soal dan jeda 3 detik. Riwayat hanya bisa dibuat. Kolom uid, subtopic, difficulty, questionIds, outcomes, createdAt, kind, bankVersion dan score dipertahankan. Kolom tambahan adalah attempt dan verificationMode bernilai client-spark. Pembaca admin tetap menerima ID acak lama.
- Saat slot penuh atau masih dalam jeda, transaksi tetap menyimpan XP soal baru. Percobaan ulang transaksi membaca ulang slot dan ringkasan. Koneksi diperlukan untuk menyelesaikan transaksi.
- `leaderboard/{uid}` ikut ditulis saat progres berubah. Rules memeriksa kesesuaian XP menggunakan `getAfter` di kedua arah. Perubahan identitas, nama samaran dan status lewat aplikasi admin juga memakai transaksi. Lihat [papan peringkat](LEADERBOARD.md).

Klien mengetahui kunci jawaban. Rules membatasi bentuk dan nilai yang dapat ditulis, tetapi tidak bisa membuktikan aktivitas siswa. Gunakan XP hanya untuk permainan.

## Kerajaan Aljabar (Fase 10)

Rute `/algebra` memakai peta 2D dan dunia 3D. Tiga stasiun menyediakan eksperimen lokal dan misi dari `learning/algebra/mission.ts`. Lima soal dasar tiap subbab membentuk misi Teknisi Aljabar. Misi dan latihan bebas berbagi bank versi 1, slot dan XP unik. Bank berisi 25 soal per kombinasi subbab dan tingkat. Batas penguasaan adalah 225 soal dengan 2.250 XP latihan ditambah maksimal 60 XP misi Hub. Periksa sinkronisasi daftar ID di rules melalui `src/services/xp.test.ts`.
