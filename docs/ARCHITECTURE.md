# Arsitektur

## Lapisan
```
Pages (React) -> Components -> game/ (Three.js, tanpa React)
     |
     v
 services/ -> firebase/ -> Firebase Spark (Auth Google, Firestore, Hosting)
```
- **Pages/Components**: antarmuka, routing, pagar `RequireHome`.
- **game/**: engine independen dari React.
- **school/**, **auth/**: logika murni (parser roster, analitik, username publik, penentuan beranda) yang mudah dites.
- **services/**: satu-satunya tempat membaca/menulis Firestore.
- **functions/**: Cloud Functions, **diparkir** sampai fase pembayaran (butuh Blaze).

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
- **Siapa pun yang bisa login Google dapat menulis node kehadirannya sendiri**, karena RTDB tidak bisa membaca `users/{uid}` di Firestore (siswa nonaktif atau akun asing tidak terfilter). Dampaknya terbatas (satu node kecil per akun, tervalidasi). Penutupnya ada di Fase 14: klaim kustom lewat Cloud Functions lalu `auth.token.role` di aturan.
- **Kuota Spark:** satu pemain bergerak penuh mengirim sekitar 5 pesan/detik (±100 byte). Satu kelas 30 pemain yang bergerak semua mengunduh sekitar 30 × 5 × 29 × 100 byte ≈ 435 KB/detik, jadi ±1,2 GB per jam. Pemain diam tidak mengirim apa pun. Batas 10 GB/bulan bisa habis dalam beberapa kelas bila semua bergerak terus; Batas jumlah pemain yang digambar (Langkah 3) hanya membatasi beban render, bukan unduhan; unduhan dibatasi interval, keheningan pemain diam, dan berhentinya langganan saat tab tersembunyi.

## Mesin misi (Fase 7 Langkah 1)
`game/quests` murni (tanpa DOM, Three.js, jaringan): `types`, `engine` (misi diambil dari NPC pemberi, kejadian `talk|visit|interact|collect` memajukan tujuan misi aktif, penyerahan ke NPC mencatat reward), `sanitize` (data Firestore dipercaya seminimal mungkin; reward dihitung ulang dari misi selesai). Definisi misi ada di kode, `content/quests`, bukan Firestore, sampai Fase 10. Bentuk progres (`PlayerProgress`) disiapkan untuk dokumen `playerProgress/{uid}`. Sejak Langkah 4, `services/progressStore.ts` memuat dan menyimpannya lewat transaksi yang menggabungkan data server dengan lokal (`game/quests/merge.ts`); batas di `firestore.rules` disamakan dengan konten oleh `rulesSync.test.ts`.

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
| V | 14 | QRIS Payment & Guardian Approval (Blaze + Functions) | functions, payments |
| VI | 15 | School Dashboard, Testing & Deployment | pages/admin, pages/teacher, ekspor laporan |

## Keputusan
- React + Vite + TypeScript, Three.js langsung (tanpa react-three-fiber).
- Code splitting: `three`, `firebase`, `react` dipisah di `vite.config.ts`.
- Dua peran saja (`admin`, `student`); admin dikunci pada satu email terverifikasi.

## Soal dan penilaian (Fase 8)
`src/learning` murni (tanpa DOM, Three.js, jaringan). `questionBank/` berisi skema dan `validateBank`; soal disimpan di kode agar tidak memakai kuota baca dan dapat ditinjau lewat Git. `assessment/` berisi normalisasi isian, penilaian (tanpa `eval`), dan pemilihan soal berbenih yang mendahulukan soal yang belum atau paling lama tidak muncul. Kunci jawaban ikut terkirim ke klien, jadi skor hanya latihan mandiri sampai validasi server di Fase 14.
Urutan suku isian wajib baku secara default (`isStandardOrder`); salah urutan atau belum sederhana membawa `note` dengan pesan di `FEEDBACK`. Pecahan ditulis `$\frac{a}{b}$` dan diurai `questionBank/fraction.ts` menjadi data (tanpa HTML mentah).

### Riwayat latihan (`submissions/{idOtomatis}`)
Field: `uid`, `kind` (`latihan-mandiri`), `subtopic`, `difficulty`, `bankVersion`, `questionIds` (5), `outcomes` (5), `score` (jumlah benar), `createdAt` (waktu server). Ditulis sekali saat sesi selesai dan minimal satu soal dijawab (`learning/assessment/submission.ts`, `services/submissionStore.ts`). Pemilik non-anonim membuat dan membaca miliknya; admin membaca semua; tidak bisa diubah atau dihapus. Rules memeriksa bentuk dan konsistensi, bukan kebenaran jawaban: skor tetap bisa dipalsukan klien sampai Fase 14.
Bila id soal atau bank berubah berarti, naikkan `BANK_VERSION` di `algebra/index.ts` dan di `firestore.rules`, lalu deploy rules sebelum hosting.

## Progres permainan (Fase 9)
`learning/progression/` murni. XP = XP misi selesai (dari definisi misi) + XP tiap soal unik yang pernah benar (5/10/15 menurut tingkat di bank). Level L mulai pada 50·L(L−1)/2 XP. Angka XP tersimpan milik klien tidak dipakai, sehingga XP punya batas atas; jawaban benar tetap bisa dipalsukan sampai Fase 14.
