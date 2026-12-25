# HANDOFF — MATHVERSE VII

Dokumen estafet antar sesi dan antar akun AI (`Akun Claude 1` ↔ `Akun Claude 2`). Wajib dibaca sebelum mengubah kode dan wajib diperbarui di akhir setiap sesi.

## Keputusan terkini untuk seluruh fase

**100% Firebase Spark sampai akhir proyek.** Semua fase wajib berjalan tanpa akun penagihan. Dilarang menambahkan Cloud Functions, Cloud Build, Artifact Registry, atau layanan lain yang memerlukan Blaze.

Keputusan ini menggantikan seluruh rencana lama yang membutuhkan layanan berbayar. Gunakan `firebase.json` dan [panduan Spark](LEADERBOARD.md). Konfigurasi XP lama dan kedua folder server tetap sebagai arsip. Deploy belum dilakukan. Jika pernah ada trigger lama di produksi, periksa dan nonaktifkan terpisah sebelum peralihan agar tidak membuat entri acak baru.

## 1. Identitas & Lingkungan Proyek
- Repo lokal: `D:\CLAUDE\AA_MATHVERSE\mathverse-vii`
- Proyek Firebase: `mathverse-vii` (paket **Spark gratis** — Auth Google Sign-In, Cloud Firestore, Firebase Hosting)
- Konfigurasi Hosting: `firebase.json` sudah memuat `"public": "dist"` dan SPA rewrite ke `/index.html` (`https://mathverse-vii.web.app`)
- Cloud Functions (`functions/`): diparkir dan tidak dipanggil frontend sampai Fase 14 (QRIS & persetujuan wali)
- Stack: React + Vite + TypeScript strict (`@/` alias) + Three.js + Vitest

## 2. Keputusan Arsitektur yang Sudah Dikunci
- **RBAC 2 role:** `admin` (dikunci pada `ysril852@gmail.com` terverifikasi lowercase) dan `student` (default). Tidak ada shell `Teacher` atau `Guardian`.
- **Privasi data:**
  - `users/{uid}`: data privat siswa/admin
  - `publicProfiles/{uid}`: data publik terautentikasi (`publicUsername` acak 5 karakter aman tanpa `0/O/1/I`, contoh `Aljabar-7K4M2`)
  - `schoolRosters/smpn3kaliwungu`: 6 kelas (`7A`–`7F`), diimpor dari `.txt`/`.json` melalui `/admin` (total uji: 192 siswa / 32 per kelas)
- **Preset grafis:** di `src/config/quality.ts` (dipindah pada Fase 5 Langkah 3). Prioritas: `?q=` di URL, lalu pilihan tersimpan (`localStorage` kunci `mv.graphics`), lalu default perangkat (RAM ≤ 2 GB mulai dari Rendah, selain itu Sedang).
- **Keamanan `firestore.rules` (revisi-3):** aturan `allow` dipecah (admin vs pemilik), semua akses field memakai `.get()` berdefault, serta `existsAfter` sebelum `getAfter`. Hasil `npm run test:rules`: **19/19 lulus (`code 0`)**; seluruh aturan admin bersih, `evaluation error` hanya muncul pada tahap spekulatif emulator (`L66`, `L78`, `L81`) untuk `writeBatch`/`serverTimestamp` pemilik sementara evaluasi tahap akhir bersih `false`.
- **Dilarang masuk repo / ZIP:** `.env.local`, `.firebaserc`, `service-account*.json`, `*daftar_nama*`, `firestore-debug.log`, `node_modules/`, `dist/`.

## 3. Status Fase Terakhir
- **Fase 1:** selesai.
- **Fase 2 (Google Sign-In, onboarding 1 langkah, `publicUsername`, admin roster):** selesai di kode dan `firestore.rules` rev 3 lolos 19/19 tes.
- **Fase 3 (UI/UX & AppShell + PWA Manifest):** selesai di kode (`AppShell`, `routes.ts`, `featureFlags.ts`, `navigation.ts`, `Brand`, `AvatarPreview`, `useInstallPrompt`, `publicProfile.ts`, `manifest.webmanifest`, 6 ikon PWA, responsif `360px+`, 42 tes unit / 8 berkas lulus, build sukses) dan sudah disatukan ke repo utama.
- **Fase 4 (Core 3D Game Engine):** selesai di kode (fisika+tabrakan+lompat, kamera orang ketiga halus, avatar voxel + 9 slot, 6 animasi, interaksi tombol E, arena uji, fondasi presence RTDB belum tersambung, HUD, `?debug=1&q=`; 109 tes unit / 17 berkas, build sukses). Belum diuji di browser/HP nyata.
- **Produksi (laporan pemilik):** Fase 4 sudah di-deploy ke `https://mathverse-vii.web.app` (13 berkas di `dist`, release complete). Akun admin di laptop berfungsi baik. Redmi Note 10 Pro (Chrome Android): `/hub?debug=1&q=low` tampil normal, FPS diam stabil 60; `/login` dan `/admin` tidak terpotong; avatar belum bisa digerakkan (kontrol sentuh belum ada di Fase 4).
- **Fase 5 Langkah 1 (kontrol sentuh):** di-deploy dan lulus uji pemilik di Redmi Note 10 Pro (potret/lanskap, multi-touch, tanpa pull-to-refresh, tombol Aksi, ukuran dan sensitivitas nyaman); FPS saat memutar kamera 60 pada low/medium/high; desktop normal.
- **Fase 5 Langkah 2 (layar muat, petunjuk landscape, HUD HP):** di-deploy dan lulus kelima butir uji pemilik di Redmi Note 10 Pro.
- **Fase 5 Langkah 3 (preset ke `src/config/`, pilihan grafis):** selesai di kode; pemilik menyetujui lanjut ke Langkah 4.
- **Fase 5 Langkah 4 (mode 2D):** selesai di kode, belum di-deploy. Fase 5 lengkap di kode. **Jangan mulai Fase 6 tanpa persetujuan pemilik.**
- **Pending verifikasi pengguna:** persetujuan tiap langkah Fase 7 (bagian 11); uji ulang di HP tiap fase berikutnya (regresi); login siswa, onboarding, impor roster, dan nonaktifkan akun di produksi bila belum diulang.

## 4. Tugas Berikutnya
- **Terkini:** Fase 7 selesai; lihat bagian 15 dan 16. Butir di bawah adalah riwayat.
- **Fase 5 ditutup** atas persetujuan pemilik. Langkah 1 dan 2 lulus uji di Redmi Note 10 Pro; Langkah 3 dan 4 (pilihan grafis, mode 2D) selesai di kode dan menunggu uji HP bersama Langkah berikutnya.
- **Fase 6 — Central Hub & World Navigation: SELESAI dan ditutup atas persetujuan pemilik.** Rincian langkah:
  1. **Selesai di kode (direvisi atas permintaan pemilik):** Central Hub dengan **satu** Pak Yusril dekat titik awal; tanya-jawab lain melekat pada benda; Math Guardian berupa orb melayang. Dialog NPC umum dan misi menunggu Fase 7.
  2. **Selesai dan teruji pemilik:** kirim posisi sendiri ke RTDB. `npm run test:rules` 26/26 (Firestore 19/19 + RTDB 7/7), deploy hosting+database ke `mathverse-vii-default-rtdb` (Spark) sukses, uji live dua akun: node `presence/hub/{uid}` muncul saat bergerak (enam field, tanpa PII) dan hilang saat tab disembunyikan atau ditutup. Interval kirim 200 ms dan tunda render 250 ms disetujui pemilik.
  3. **Selesai dan teruji pemilik:** avatar pemain lain (instancing, batas 8/15/20, label `publicUsername` untuk yang dekat). Uji live 2 akun di laptop dan Redmi Note 10 Pro lulus: saling melihat halus, label dan warna benar, tab ditutup menghilangkan avatar, pindah aplikasi lalu kembali pulih, `/hub?mode=2d` tanpa koneksi RTDB. Draw call 50; FPS diam dan memutar 60 pada `low`, `medium`, `high`.
  4. **Selesai:** penutupan Fase 6 (dokumen dan ZIP `mathverse-vii-fase6-selesai.zip`). Uji rules RTDB sudah lulus (7/7).
  - **Batas keras:** tetap 2 role; RTDB tidak boleh memuat email, nama asli, atau data `users/{uid}`; portal yang fasenya belum selesai tetap terkunci, bukan tombol rusak.
  - Akhiri tiap langkah dengan laporan `typecheck`, `lint`, `test`, `build`, lalu perbarui dokumen ini.

## 5. Aturan Komunikasi Antar Akun
- Jangan mengasumsikan riwayat chat sebelumnya. Seluruh konteks berasal dari `docs/HANDOFF.md`, `docs/MASTER_SPEC.md`, `docs/STATUS.md`, `docs/CHANGELOG.md`, `docs/ARCHITECTURE.md`, `docs/UI_UX.md`, dan `docs/CODING_STANDARDS.md`.
- Saat selesai atau mendekati limit, selalu perbarui `docs/HANDOFF.md` dengan: apa yang baru diubah, hasil tes terakhir, kendala terbuka, dan satu langkah berikutnya yang pasti.

## 6. Pembaruan sesi (Fase 4)
- **Baru diubah:** modul `src/game/*` (engine/collision/player/mathUtils, camera, controls/keyboard, avatar rig+animasi, world/hubWorld+lighting, interaction, net/presence, createGame), `components/GameCanvas`, HUD CSS, `createEngine` (canvas dan statistik), `quality.parseQuality`; dokumen `STATUS`, `CHANGELOG`, `ARCHITECTURE`, `UI_UX`, `HANDOFF`. `createAvatar` lama diganti `createAvatarRig`.
- **Hasil tes terakhir (lingkungan pembuatan):** `typecheck` bersih, `lint` bersih, 109 tes unit lulus (17 berkas), `build` sukses. `test:rules` tidak dijalankan di sini (emulator tidak tersedia); rules tidak diubah sejak revisi-3.
- **Kendala terbuka:**
  1. Sisa `evaluation error` di `L66`, `L78`, `L81` `firestore.rules` (jalur pemilik, tahap spekulatif emulator menurut pemilik).
  2. Deploy produksi dan uji HP Fase 3 belum dilaporkan.
  3. Fase 4 belum diuji di browser/HP nyata: rasa kontrol, kehalusan kamera, FPS di Android. HP belum punya kontrol sentuh sampai Fase 5.
- **(Sudah dikerjakan; riwayat)** Langkah berikutnya saat itu: pemilik menjalankan `npm run dev`, mencoba `/hub` di desktop (WASD, Spasi, E, V, seret mouse), lalu mengukur FPS HP lewat `/hub?debug=1&q=low`, melaporkan hasil, dan menyetujui Fase 5.

## 7. Pembaruan sesi (revisi Hub Fase 6)
- **Pak Yusril cukup satu:** di tepi plaza dekat spawn (terlihat dan terjangkau langsung dari titik awal). Diam di tempat; bernapas pelan, lengan kanan mengayun halus, menoleh ke pemain dan melambai dalam jarak 7 satuan. Skala 1,3, baju biru tua, lencana emas, papan nama, celana gelap, label "Pak Yusril" dipertahankan. Dua mesh saja (badan + lengan). Sapaannya mengarahkan pemain ke orb di sebelah Papan Misi. Pertanyaan tetap statis; **tidak ada** kotak pertanyaan bebas atau kotak masuk Firestore.
- **Tanya-jawab pindah ke benda (teks dipertahankan, hanya sapaan dan satu kalimat disesuaikan):** kios Portal Utama (kotak bercahaya di samping portal), Papan Misi (langsung pada papannya), papan aturan Plaza Komunitas, podium trofi Aula Prestasi, etalase Toko Item, dan tiga pilar info di sisi gerbang (kubus hijau Aljabar, prisma ungu Geometri, tiga batang emas Statistika). Label besar dihapus; tiap benda hanya diberi penanda "?" kecil melayang (satu `Points`, satu draw call). Petunjuk muncul di HUD bawah saat mendekat; benda yang belum aktif bertanda "(segera hadir)". Dialog benda berjudul nama benda dengan "catatan dari Pak Yusril".
- **Math Guardian = orb** (`game/npc/orb.ts`): ikosahedron low-poly bermata, dua cincin tipis berputar, pendar sprite additive, lingkaran cahaya berdenyut di lantai, ikon "!" yang meredup setelah disapa, kerucut cahaya (hanya medium/high). Melayang 3,9 satuan (di atas kepala pemain ±3,1) dengan bobbing; pada jarak 5 turun ke 2,9, cincin berputar lebih cepat, menoleh ke pemain. Tanpa post-processing. Draw call orb: 5 di `q=low`, 6 di medium/high. Posisi: dekat Papan Misi di tepi barat plaza (Papan Misi dipindah dari selatan ke tepi barat plaza supaya masuk tampilan awal).
- **Performa:** benda statis Hub kini digabung per warna (`world/batch.ts`). Draw call di Chromium emulasi (medium, 8 sudut pandang): sebelum maks 123, rata-rata 73; sesudah maks 52, rata-rata 43,5. Jumlah objek dunia (tanpa DOM): 101 mesh menjadi 34 mesh + 2 sprite + 1 points. Angka ini dari render software, bukan Redmi.
- **Diubah:** `game/world/{hubWorld,batch,markers,textures}.ts`, `game/npc/{teacherData,teacherModel,orb}.ts`, `game/createGame.ts` (hook `world.update/setQuality/onInteract`), `engine/createEngine.ts` (dispose Points/Sprite), `interaction.ts` (aksi `info`), `TeacherDialog.tsx`, tes baru (`orb.test.ts`, `teacher.test.ts`, `world.test.ts`).
- **Hasil tes:** `typecheck` dan `lint` bersih, 144 tes lulus, `build` sukses. Emulasi Chromium: tampilan awal memuat Pak Yusril dan orb, avatar diam saat dialog terbuka dan bergerak lagi setelah ditutup, kedelapan benda membuka dialog yang benar, orb menyapa, jalan WASD tidak tersangkut. RTDB, `firestore.rules`, dan `functions/` tidak disentuh.
- **Hasil uji pemilik:** FPS di Redmi Note 10 Pro rata 60 pada `q=low`, `medium`, `high` untuk Hub revisi.
- **Kendala terbuka:** `evaluation error` `L66`, `L78`, `L81`.

## 8. Pembaruan sesi (Fase 6 Langkah 2: RTDB sisi klien)
- **Diubah/baru:** `database.rules.json`, `firebase.json` (blok `database` dan emulator 9000), `package.json` (`test:rules` kini `--only firestore,database`), `config/env.ts` (`databaseURL`, `isPresenceConfigured`), `.env.example`, `game/net/{publisher,publisher.test}.ts`, `game/net/presence.ts` (`WORLD_ID`, interval 200 ms, interpolasi 250 ms), `services/presence.ts`, `createGame.ts` (`getPresence`, `resetPresence`), `GameCanvas.tsx` (siklus koneksi), `tests/rules/rtdb.rules.test.ts`, README, `docs/FIREBASE_SETUP.md`, `docs/ARCHITECTURE.md`. `firestore.rules`, `functions/`, dan peran tidak diubah.
- **Keputusan saya yang perlu persetujuan pemilik:** interval kirim dinaikkan dari 100 ke **200 ms** dan penundaan render dari 120 ke 250 ms (alasan: kuota unduhan Spark, lihat ARCHITECTURE). Bisa dikembalikan lewat `PRESENCE` di `game/net/presence.ts`.
- **Hasil tes:** `typecheck` dan `lint` bersih, 150 tes lulus, `build` sukses. Uji Chromium dengan sink tiruan: terhubung sekali, kirim awal, diam tidak mengirim, jalan mengirim berkala dengan enam field, `leave` saat tab tersembunyi dan tidak mengirim saat tersembunyi, kirim ulang saat tab kembali dan saat koneksi pulih, mode 2D tidak terhubung.
- **BELUM terverifikasi:** `database.rules.json` dan `tests/rules/rtdb.rules.test.ts` **tidak bisa dijalankan di lingkungan saya** (emulator Firebase tidak bisa diunduh). Saya hanya memeriksa logika ekspresi rules dengan evaluator sederhana (14 kasus sesuai). Jalankan `npm run test:rules` di komputer Anda (butuh Java; unduhan emulator database terjadi pertama kali) dan laporkan hasilnya, termasuk apakah 19 tes Firestore lama masih lulus. Koneksi ke RTDB sungguhan juga belum teruji.
- **Risiko terbuka:** akun Google mana pun yang bisa login dapat menulis node kehadirannya sendiri; penutup di Fase 14. Kuota Spark perlu dibatasi di Langkah 3.
- **(Sudah dikerjakan; riwayat)** Langkah berikutnya saat itu: pemilik menjalankan `npm run test:rules`, membuat Realtime Database, mengisi `VITE_FIREBASE_DATABASE_URL`, deploy hosting+database, lalu melaporkan hasilnya sebelum Langkah 3.

## 9. Pembaruan sesi (Fase 6 Langkah 3: avatar pemain lain)
- **Cara kerja:** satu listener RTDB (`onChildAdded/Changed/Removed` pada `presence/hub`, uid sendiri diabaikan, data divalidasi `parsePresence`). `RemoteRoster` (`game/net/remote.ts`) menyimpan snapshot dengan **waktu terima lokal** (selisih jam perangkat tidak berpengaruh), interpolasi tertunda 250 ms, memilih pemain terdekat dengan bonus jarak 0,8 bagi yang sedang terlihat agar tidak berkedip. `RemoteCrowd` (`game/net/crowd.ts`) menggambar semuanya dengan `InstancedMesh`: **6 draw call tetap** (badan, kepala, rambut+mata, lengan, kaki, bayangan) berapa pun jumlah pemain, plus paling banyak 3 sampai 6 label nama. Pose memakai `poseFor`/`blendPose` yang sama dengan avatar sendiri sesuai field `anim`.
- **Hemat kuota dan FPS:** batas gambar `low` 8, `medium` 15, `high` 20 pemain terdekat (`REMOTE.maxVisible`). **Batas ini membatasi beban render, bukan unduhan RTDB**: semua perubahan node tetap diterima selama tab terlihat. Unduhan dibatasi oleh interval 200 ms, pemain diam tidak mengirim, dan langganan **dihentikan** saat tab tersembunyi (node sendiri juga dihapus). Detak 30 detik dari pemain diam dipakai penerima membuang pemain hantu setelah 90 detik tanpa pembaruan (tanpa membandingkan jam).
- **Nama dan avatar:** `services/remoteProfiles.ts` membaca `publicProfiles/{uid}` (hanya `publicUsername`, warna kulit, warna kaus; tidak pernah `users`), sekali per uid per sesi, hanya untuk pemain yang benar-benar masuk set terlihat. Gagal atau tidak ada profil memakai nama "Pemain" dan tampilan bawaan. Label tampil hanya dalam 14 satuan dan untuk paling banyak 3/6 pemain terdekat. Mode 2D tidak terhubung ke RTDB.
- **Diubah/baru:** `game/net/{remote,crowd,publisher,presence}.ts` dan tesnya, `services/{presence,remoteProfiles}.ts`, `createGame.ts` (`remoteUpsert/Remove/Clear`, `setRemoteProfile`, `onRemoteNeedsProfile`), `GameCanvas.tsx` (siklus koneksi dan langganan). `firestore.rules`, `database.rules.json`, `functions/`, dan peran tidak diubah.
- **Hasil tes:** `typecheck` dan `lint` bersih, 171 tes lulus, `build` sukses. Chromium dengan 30 pemain tiruan bergerak: draw call 40 (tanpa pemain lain) menjadi 50 (`medium`, 15 digambar), 51 (bergerak), 47 (`low`), 51 (`high`); label dan warna profil tampil; langganan berhenti saat tab tersembunyi dan menyala lagi; tanpa galat. Ini render software, bukan HP, dan sumber pemain adalah tiruan (belum RTDB sungguhan).
- **Batas yang diketahui:** avatar pemain lain tanpa aksesori (belum ada inventory, Fase 13), tanpa tabrakan antarpemain, bayangan sederhana di ketinggian kaki. Risiko akun Google asing yang bisa menulis node kehadiran tetap terbuka sampai Fase 14.
- **Kendala terbuka:** `evaluation error` `L66`, `L78`, `L81`.
- **(Sudah dikerjakan; riwayat)** Langkah berikutnya saat itu: pemilik deploy lalu uji dua akun di dua perangkat (satu HP), mencatat saling terlihat, label, FPS, dan Console RTDB.

## 10. Penutupan Fase 6 dan status terkini
- **Fase 6 selesai.** Hasil uji pemilik (2 akun, laptop dan Redmi Note 10 Pro, paket Spark, `mathverse-vii-default-rtdb`): semua butir lulus, draw call 50, FPS 60 di `q=low|medium|high` (diam dan memutar). Kode terdeploy: hosting saja pada Langkah 3 (`firestore.rules` dan `database.rules.json` tidak berubah); `npm run test:rules` 26/26 (Firestore 19/19, RTDB 7/7).
- **Keputusan terkunci (tidak berubah):** 2 role; `users` dan `publicProfiles` terpisah; presence 200 ms kirim, 250 ms tunda render; `firestore.rules` revisi-3 (`L66`, `L78`, `L81` terbuka); `functions/` diparkir sampai Fase 14; tanya-jawab NPC dan benda statis (tanpa kotak pertanyaan bebas Firestore); satu Pak Yusril dekat spawn; Math Guardian berupa orb.
- **Keterbatasan terbuka:** aksesori avatar pemain lain (Fase 13); tabrakan antarpemain; akun Google asing bisa menulis node kehadirannya sendiri (Fase 14); `evaluation error` L66/L78/L81.
- **(Sudah dikerjakan; riwayat)** Rencana Fase 7 disetujui pemilik (lihat bagian 11).

## 11. Fase 7 (Quest & Interaction Engine): rencana, keputusan, dan Langkah 1
- **Keputusan pemilik:** (1) definisi misi di kode `src/content/quests`, pindah ke koleksi `quests/` baru bila perlu di Fase 10; (2) reward dicatat di `playerProgress/{uid}` dan ditampilkan sederhana di Quest Journal dengan keterangan bahwa XP, level, dan leaderboard aktif di Fase 9; (3) revisi-4 `firestore.rules` disetujui, **hanya blok baru `playerProgress/{uid}`** (jangan sentuh `L66`, `L78`, `L81`), uji emulator lengkap di `tests/rules/firestore.rules.test.ts`; (4) tiga misi pengantar: Selamat Datang, Jelajah Hub, Kristal Angka; (5) unlock hanya misi berikutnya, gerbang kerajaan, Aula Prestasi, Toko Item tetap "Segera hadir" (field `unlockedAreas` berbasis data).
- **Langkah:** 1 mesin misi murni (selesai di kode); 2 dialog NPC (Math Guardian, Papan Misi) dan kristal misi di dunia; 3 Quest Journal dan HUD; 4 penyimpanan `playerProgress` dan rules revisi-4; 5 penutup (unlock berbasis data, uji HP, dokumen). Satu langkah per persetujuan.
- **Catatan wajib untuk langkah berikutnya (dari pemilik):** Langkah 2: kristal misi berbeda jelas dari kristal dekorasi Fase 4 (ganti atau integrasikan rapi) dan digambar dengan instancing/mesh gabungan agar FPS 60 di Redmi tetap terjaga. Langkah 4: checkpoint hanya ditulis saat progres/selesai misi (bukan tiap langkah), saat masuk Hub koordinatnya divalidasi (di luar batas atau tidak aman: kembali ke spawn). Semua langkah: `/hub?mode=2d` bebas galat, RTDB (200/250 ms) dan `functions/` tidak diubah, tanya-jawab NPC/benda tetap statis.
- **Langkah 1 selesai di kode (tanpa jaringan, UI, atau perubahan dunia):**
  - `game/quests/types.ts` (skema misi sesuai spesifikasi bagian 6: `questId, name, kingdom, subtopic, description, npc, objectives, questions, difficulty, rewards, unlockCondition, completionCondition`), `engine.ts` (`createProgress`, `questStatus`, `availableQuests`, `describeObjectives`, `acceptQuest`, `applyEvent`, `turnInQuest`; semuanya immutable), `sanitize.ts` (`sanitizeProgress` untuk data mentah Firestore).
  - Konten: `content/quests/{quests,areas,collectibles}.ts`. Misi: `hub-selamat-datang` (talk Pak Yusril, interact Papan Misi; XP 10), `hub-jelajah` (visit Plaza Komunitas dan Depan Toko Item, interact papan aturan Plaza dan kios Portal Utama; XP 20), `hub-kristal-angka` (collect 5 `kristal-angka`; XP 30). Berantai (misi berikut terbuka setelah yang sebelumnya selesai), diberikan dan diserahkan ke Math Guardian. 4 area `visit`, 5 posisi Kristal Angka (nilai 1 sampai 5; belum digambar di dunia).
  - **Bentuk `PlayerProgress` (calon dokumen `playerProgress/{uid}`):** `version, active{questId:{startedAt,objectives,found}}, completed{questId:ms}, unlockedAreas[], rewards{xp{total,bySource{quest}},items[],badges[]}, checkpoint{x,z,areaId}|null`. `bySource` disiapkan agar Fase 9 menambah sumber XP lain (jawaban benar, eksplorasi, refleksi) tanpa migrasi.
  - **Aturan mesin:** misi diambil hanya dari NPC pemberi dan hanya bila syarat bukanya terpenuhi (maks 3 aktif); kejadian sebelum misi diambil tidak dihitung; tujuan tidak bergantung urutan; collect menghitung id berbeda (tanpa hitung ganda); misi lengkap menjadi `ready` lalu harus diserahkan ke NPC pemberi; reward dicatat sekali; misi selesai tidak bisa diulang atau dihapus.
  - **`sanitizeProgress` tidak mempercayai reward tersimpan:** XP, item, lencana, dan area dihitung ulang dari `completed`; misi tak dikenal, misi aktif yang syarat bukanya belum terpenuhi, hitungan melebihi target, dan checkpoint di luar batas dibuang.
  - **Catatan untuk Langkah 4 (perlu diketahui sekarang):** karena definisi misi ada di kode, `firestore.rules` tidak bisa membaca batas reward per misi dari definisi. Rencana: rules memuat daftar `questId` yang dikenal dan batas XP, disinkronkan dengan kode oleh sebuah tes yang membandingkan isi `firestore.rules` dengan `QUEST_IDS`, `MAX_QUEST_XP`, `MAX_TOTAL_XP` (sudah diekspor). Rules memeriksa: kunci `completed` hanya dari daftar itu dan tidak boleh berkurang, `xp.total` tidak boleh turun atau melampaui `MAX_TOTAL_XP`, kenaikan per tulis tidak melebihi jumlah misi baru kali `MAX_QUEST_XP`, ukuran dokumen dan field berlebih ditolak, pemilik membaca/menulis dokumennya sendiri, admin hanya membaca. Ini membatasi kecurangan tetapi tidak menghilangkannya sebelum Cloud Functions (Fase 14); tidak berbahaya selama belum ada nilai akademik.
  - **Catatan untuk Langkah 2:** acara `visit` dipicu saat pemain masuk area; saat misi baru diambil, area yang sedang diinjak perlu dikirim ulang sebagai kejadian `visit` agar tidak harus keluar-masuk. Tambahkan posisi Kristal Angka ke daftar `keepClear` pohon di `hubWorld.ts` (tes menjaga jarak, tetapi tidak menempatkan pohon).
  - **Hasil tes:** `typecheck` dan `lint` bersih, 204 tes lulus (33 baru), `build` sukses. Tidak ada UI atau perubahan dunia, jadi tidak perlu uji HP untuk Langkah 1; `firestore.rules`, `database.rules.json`, RTDB, dan `functions/` tidak diubah.
  - **Satu langkah berikutnya yang pasti:** pemilik menyetujui Langkah 2 (dialog NPC dan kristal misi di dunia).

## 12. Fase 7 Langkah 2: dialog misi dan Kristal Angka (2026-12-23)
- **Baru:** `game/quests/{tracker,view,step2.test}.ts`, `game/world/crystals.ts`, `services/questSession.ts`, `components/{GuardianDialog,QuestObjectives}.tsx`.
- **Diubah:** `createGame.ts` (`onGuardian`, `onQuestEvent`, `onHint`, `setCrystals`, `resendAreas`), `GameCanvas.tsx`, `TeacherDialog.tsx`, `interaction.ts` (aksi `guardian`), `hubWorld.ts` (aksi orb, posisi kristal di `keepClear`), `quests.ts` (satu kalimat), `global.css`. RTDB, rules, `functions/`, dependensi, dan peran tidak diubah.
- **Perilaku:** hanya Math Guardian yang menawarkan dan menerima penyerahan (aturan mesin); Pak Yusril dan benda info hanya menampilkan catatan misi. **Perlu persetujuan pemilik** bila penyerahan juga diharapkan di dialog lain.
- **SEMENTARA:** progres di memori tab per uid; hilang saat muat ulang. Langkah 4 mengganti `questSession` dengan `playerProgress/{uid}`.
- **Hasil tes:** `typecheck`, `lint`, `build` bersih; 209 tes unit lulus. `test:rules` tidak dijalankan (rules tidak diubah).
- **Emulasi Chromium (render software, bukan HP; auth, profil, dan RTDB ditiru):** tiga misi selesai berurutan tanpa galat; `?mode=2d` tanpa galat. Draw call 8 titik pandang, tanpa pemain lain (maks / rata-rata): `medium` 52 / 37,8 menjadi 54 / 39,8 (redup), +3 saat aktif, +0 sesudah terkumpul; `low` 50 / 36,8 menjadi 52 / 38,8. FPS HP **belum diukur**.
- **Kendala terbuka:** `evaluation error` L66/L78/L81; uji HP Langkah 2.
- **Satu langkah berikutnya yang pasti:** pemilik deploy hosting, uji di Redmi (lihat `UI_UX.md`), lalu menyetujui Langkah 3 (Quest Journal dan HUD tujuan).

## 13. Fase 7 Langkah 3: Jurnal Misi dan HUD (2026-12-23)
- **Uji pemilik Langkah 2 (Redmi Note 10 Pro, produksi):** 60 FPS `low|medium|high` dekat kristal aktif, draw call maks 50; tidak ada kendala lain tercatat selain 2 perbaikan dialog (sudah dikerjakan).
- **Keputusan pemilik:** hanya Math Guardian pemberi dan penerima misi; progres sementara di memori sampai Langkah 4.
- **Baru:** `components/{QuestJournal,QuestTracker}.tsx`, `game/quests/step3.test.ts`.
- **Diubah:** `game/quests/view.ts` (`spawnGreeting`, `journal`, `tracker`), `GameCanvas.tsx`, `TeacherDialog.tsx`, `GuardianDialog.tsx`, `teacherData.ts`, `quests.ts`, `global.css`. RTDB, rules, `functions/`, dependensi, peran tidak diubah.
- **Catatan:** flag `questJournal` tetap `false`: flag itu menu rute `/quests` yang tidak dibuat; jurnal berada di dalam Hub 3D. Mode 2D belum punya jurnal.
- **Hasil tes:** `typecheck`, `lint`, `build` bersih; 212 tes lulus. `test:rules` tidak dijalankan (rules tidak diubah).
- **Emulasi Chromium (render software; auth, profil, RTDB ditiru; tanpa tombol "Kembali"):** 360x740, 740x340 (sentuh), 1280x500; tombol dialog terlihat, elemen HUD yang diperiksa tidak bertumpuk, `?mode=2d` tanpa galat. Draw call 8 titik pandang `medium` sama dengan Langkah 2: 47, 42, 27, 28, 39, 54, 54, 27 (tambahan 0). FPS HP Langkah 3 belum diukur.
- **Kendala terbuka:** `evaluation error` L66/L78/L81; uji HP Langkah 3.
- **Satu langkah berikutnya yang pasti:** pemilik deploy hosting, uji di Redmi, lalu menyetujui Langkah 4 (`playerProgress/{uid}`, rules revisi-4, checkpoint).

## 14. Fase 7 Langkah 4: penyimpanan progres, checkpoint, rules revisi-4 (2026-12-23)
- **Uji pemilik Langkah 3 (Redmi Note 10 Pro dan laptop, produksi):** semua butir lolos, 212/212 tes, FPS maksimum 60 dan draw call maksimum 54 pada `high`. `questJournal` tetap `false` (disetujui).
- **Baru:** `services/progressStore.ts`, `game/quests/{merge,checkpoint}.ts`, `components/SyncNote.tsx`, tes `questSession.test.ts`, `checkpoint.test.ts`, `rulesSync.test.ts`.
- **Diubah:** `services/questSession.ts`, `createGame.ts`, `GameCanvas.tsx`, `QuestJournal.tsx`, `GuardianDialog.tsx`, `firestore.rules` (hanya menambah blok `playerProgress/{uid}`), `tests/rules/firestore.rules.test.ts`. RTDB, `functions/`, indeks, dependensi, dan peran tidak diubah.
- **Perilaku:** dimuat saat masuk Hub 3D (1 baca, batas 10 detik). Disimpan 3 detik setelah perubahan terakhir, dan saat tab disembunyikan atau Hub ditutup, lewat transaksi (1 baca + 1 tulis) yang menggabungkan data server dengan lokal. Gagal: pesan lembut, dicoba lagi (15 detik, berlipat sampai 5 menit, atau saat online). Checkpoint hanya diambil saat progres berubah; titik di luar batas atau di dalam penghalang kembali ke spawn. Mode 2D tidak memuat progres.
- **Tafsiran "admin hanya baca" (perlu konfirmasi):** admin hanya membaca progres orang lain, tetapi boleh menulis dokumen miliknya sendiri karena admin juga bisa bermain di `/hub`.
- **Batas yang diketahui:**
  - Progres yang belum tersimpan hilang bila halaman dimuat ulang atau ditutup dalam jeda 3 detik atau saat offline.
  - Rules membatasi tetapi tidak menghilangkan kecurangan (klien bisa menandai misi selesai) sampai Cloud Functions Fase 14.
  - Akun Google tanpa onboarding dapat menulis satu dokumen miliknya sendiri (bentuk dibatasi).
  - Bila XP misi diturunkan atau misi dihapus dari kode, penulisan akun lama akan ditolak; perlu migrasi.
  - Reward item, lencana, dan area wajib kosong di rules; ubah rules bersamaan dengan konten.
- **Hasil tes:** `typecheck`, `lint`, `build` bersih; 222 tes unit lulus. **`test:rules` belum dijalankan** (unduhan emulator gagal di lingkungan pembuatan). Integrasi Hub belum diuji di browser atau HP.
- **Satu langkah berikutnya yang pasti:** pemilik menjalankan `npm run test:rules` (diharapkan Firestore 29 + RTDB 7 = 36 lulus), lalu `npx firebase-tools deploy --only firestore:rules,hosting`, uji (lihat `UI_UX.md`), dan menyetujui Langkah 5.

## 15. Fase 7 Langkah 5: penutup Fase 7 (2026-12-23)
- **Hasil pemilik untuk Langkah 4:** `typecheck` dan `lint` bersih, 222/222 tes unit, `build` sukses, **`npm run test:rules` 36/36 (Firestore 29, RTDB 7)**, deploy `firestore:rules,hosting` selesai, **7 butir uji Redmi Note 10 Pro dan laptop lolos**, 60 FPS dan draw call 54.
- **Dikonfirmasi pemilik:** admin membaca progres orang lain dan membaca/menulis progresnya sendiri. Batas Langkah 4 (jeda 3 detik/offline, validasi server menunggu Fase 14, migrasi bila XP turun atau misi dihapus) diterima.
- **Diubah:** `teacherData.ts` (teks usang Papan Misi, Plaza, Aula Prestasi), `Hub2D.tsx` (keterangan misi hanya di 3D), tes baru `unlock.test.ts`, dokumen. Skema, rules, RTDB, `functions/`, dependensi, dan `questJournal` tidak diubah.
- **Unlock:** misi terbuka berantai dari `unlockCondition`; belum ada misi yang membuka area. Gerbang, Aula Prestasi, dan Toko Item tetap terkunci dan "segera hadir" (Fase 9–13 sesuai roadmap).
- **Exit gate Fase 7** (menerima dan menuntaskan misi, progres tersimpan, misi berikut terbuka): terpenuhi di Hub 3D. **Belum tercakup:** mode 2D tidak punya misi, jadi perangkat tanpa WebGL belum bisa mengerjakannya; usul dikerjakan bersama antarmuka soal 2D di Fase 8.
- **Kendala terbuka lama:** `evaluation error` L66/L78/L81 (exit gate Fase 2).
- **Hasil tes (lingkungan pembuatan):** `typecheck`, `lint`, `build` bersih; 224 tes unit. `test:rules` tidak dijalankan ulang di sini; rules tidak berubah.
- **Satu langkah berikutnya yang pasti:** pemilik deploy hosting saja, cek teks Papan Misi, lalu memutuskan rencana Fase 8 (bagian 16).

## 16. Rencana Fase 8 (Question Bank & Assessment Engine): menunggu persetujuan, belum ada kode

Ruang lingkup dan exit gate mengikuti `MASTER_SPEC.md`: soal dinamis muncul, umpan balik dan pembahasan berjalan, riwayat tersimpan, admin melihat hasil dasar.

Langkah yang diusulkan (satu langkah per persetujuan):
1. Skema soal dengan metadata wajib (`id`, pertanyaan, pilihan, jawaban benar, pembahasan, materi, subbab, tujuan pembelajaran, tingkat 1–3, level kognitif, waktu opsional), mesin murni untuk mengacak soal dan opsi (anti-pengulangan), dan penilaian. Tanpa UI.
2. Sampel soal Aljabar (3 subbab, 3 tingkat) untuk pilihan ganda, benar/salah, dan isian singkat.
3. Antarmuka soal, umpan balik, dan pembahasan (3D dan 2D), ramah 360 px.
4. Riwayat percobaan di Firestore (`submissions/`) dan rules baru beserta uji emulator.
5. Jenis soal lain (seret-lepas, teka-teki interaktif, konstruksi diagram, pemodelan), tampilan hasil untuk admin, dan penutup.

Keputusan yang dibutuhkan sebelum Langkah 1:
- **Keamanan nilai:** di paket Spark tanpa Cloud Functions, kunci jawaban yang dikirim ke klien bisa dilihat dan skor bisa dipalsukan. Usul: perlakukan skor Fase 8 sebagai latihan, bukan nilai akademik, sampai validasi server di Fase 14.
- **Lokasi bank soal:** di kode (tanpa biaya baca, ubah soal perlu deploy) atau koleksi `questionBank/` (bisa diubah admin, memakai kuota baca). Usul: di kode dulu.
- **Jumlah sampel:** usul 5 soal per subbab per tingkat (45 soal); 225 soal penuh di Fase 10.
- **Penulis soal:** apakah draf dibuat AI lalu diperiksa pemilik, atau pemilik menyediakan soalnya.

## 17. Fase 8 Langkah 1: skema soal, pengacakan, penilaian (2026-12-23)
- **Hasil pemilik untuk Fase 7 selesai:** file terkunci tidak berubah, `typecheck` dan `lint` bersih, 224/224 tes, `build` sukses, deploy hosting, cek teks di Redmi lolos.
- **Keputusan pemilik untuk Fase 8:** (1) skor adalah latihan mandiri, bukan nilai akademik, sampai Fase 14, dan diberi label di UI; (2) bank soal di kode (`src/learning/questionBank/`); (3) 45 soal Aljabar (5 per subbab per tingkat, 3 subbab); (4) AI menulis draf soal dan pembahasan langkah demi langkah, pemilik memeriksa matematika, notasi, bahasa kelas 7, dan variasi isian; (5) mode 2D untuk misi dan soal dikerjakan di Langkah 3.
- **Baru:** `src/learning/questionBank/{types,validate}.ts`, `src/learning/assessment/{normalize,grade,select}.ts`, beserta tes. Tanpa UI. Rules, RTDB, `functions/`, dependensi, dan kode game tidak diubah.
- **Aturan penilaian isian:**
  - `number`: `equivalent` menerima semua bentuk senilai; tanpa itu bentuk harus sama (6/8 bukan 3/4, 0,75 bukan 3/4).
  - `expression`: `anyOrder` membebaskan urutan suku; suku sejenis tidak digabung; bentuk berkurung dicocokkan dengan daftar kunci.
  - `text`: daftar kata yang diterima.
  - Jawaban kosong atau tidak terbaca berstatus `invalid` (bukan salah) dan tidak masuk penyebut skor. Batas 64 karakter.
  - **Perlu diperiksa pemilik:** "1.500" dibaca seribu lima ratus (titik ribuan); "1.5" dan "0.750" dibaca desimal.
- **Hasil tes:** `typecheck`, `lint`, `build` bersih; 243 tes unit. `test:rules` tidak dijalankan (rules tidak berubah).
- **Satu langkah berikutnya yang pasti:** pemilik menyetujui Langkah 2: draf 45 soal Aljabar beserta pembahasan, divalidasi `validateBank`, dan lembar tinjauan yang mudah dibaca. Langkah 3 mencakup UI soal dan misi mode 2D.

## 18. Fase 8 Langkah 2: 45 soal Aljabar dan lembar tinjauan (2026-12-23)
- **Keputusan pemilik (terkunci):** isian wajib urutan baku ketat (`5+3x` ditolak untuk `3x+5`, dengan pesan urutan baku); semua pecahan yang tampil wajib bersusun; senilai tetapi belum sederhana diberi pesan khusus. Menggantikan `anyOrder` sebagai kebiasaan; opsi itu masih ada, tidak dipakai bank.
- **Baru:** `questionBank/{fraction,reviewSheet}.ts`, `questionBank/algebra/{builder,unsur,operasi,pemodelan,index}.ts`, tes `algebra/bank.test.ts` dan `reviewSheet.test.ts`, `docs/REVIEW_SOAL_FASE8.md`.
- **Diubah:** `assessment/{grade,normalize}.ts`, `questionBank/{types,validate}.ts`, `docs/{ARCHITECTURE,HANDOFF,STATUS,CHANGELOG}.md`. Rules, RTDB, `functions/`, `package.json`, `MASTER_SPEC.md`, dan kode game tidak diubah.
- **Lembar tinjauan dibuat dari kode.** Setelah mengubah soal: `UPDATE_REVIEW=1 npx vitest run reviewSheet` (PowerShell: `$env:UPDATE_REVIEW=1; npx vitest run reviewSheet; Remove-Item Env:UPDATE_REVIEW`). Kunci pembanding di `algebra/bank.test.ts` ikut diperbarui.
- **Untuk Langkah 3:** render segmen `parseRichText`; tampilkan `FEEDBACK[note]`; petunjuk koma desimal; tombol "Lewati"; pratinjau pecahan untuk ketikan `a/b`; UI soal 2D dan misi 2D.
- **Batas yang diketahui:** pesan "belum sederhana" hanya untuk pecahan berpenyebut angka; `2x+x` untuk `3x` dinilai salah tanpa pesan khusus. Jawaban berkurung (mis. `6(x−1)`) dinilai salah; instruksi soal meminta tanpa kurung.
- **Hasil tes:** `typecheck`, `lint`, `build` bersih; 257 tes unit. `test:rules` tidak dijalankan (rules tidak berubah).
- **Satu langkah berikutnya yang pasti:** pemilik meninjau `docs/REVIEW_SOAL_FASE8.md` dan menyetujui Langkah 3.

## 19. Fase 8 Langkah 3: UI latihan dan Mode 2D (2026-12-24)
- **Tinjauan soal pemilik:** 45 soal lolos dengan koreksi urutan pangkat; jawaban berkurung dinilai salah (setuju); `2x+x` tanpa pesan khusus (diterima).
- **Baru:** `components/practice/{PracticePanel,RichText}.tsx`, `learning/assessment/practice.ts`, `learning/questionBank/order.ts`, `game/quests/places2d.ts`, dan tesnya.
- **Diubah:** `Hub2D.tsx` (ditulis ulang), `GameCanvas.tsx` (tombol latihan; progres dimuat juga di 2D), `GuardianDialog.tsx` (teks), `controls/keyboard.ts`, `global.css`, soal Aljabar, `validate.ts`, `fraction.ts`, `reviewSheet.ts`, dokumen. Rules, `functions/`, `package.json`, `MASTER_SPEC.md` tidak diubah; `questJournal` tetap `false`.
- **Keputusan AI, mohon dicek:** 5 soal per sesi; satu kesempatan per soal; riwayat soal hanya selama tab terbuka; hasil ditampilkan sebagai jumlah (benar, belum tepat, dilewati), tanpa persentase. Soal `alj-operasi-2-01` kini `5x − 2x + 7 − 3` dan pernyataan `alj-model-1-03` kini `−n + 7`.
- **Belum:** uji perangkat nyata, deploy hosting, `submissions/` dan rules (Langkah 4).
- **Satu langkah berikutnya yang pasti:** pemilik menguji di HP, deploy hosting, lalu menyetujui Langkah 4.

## 20. Fase 8 Langkah 4: `submissions/` dan rules (2026-12-24)
- **Langkah 3 (laporan pemilik):** 265 tes lulus, hosting di-deploy, uji Redmi, laptop, dan Mode 2D lolos; 4 keputusan UI disetujui. Catatan untuk `alj-operasi-2-01` dan `alj-model-1-03` belum diisi.
- **Baru:** `learning/assessment/submission.ts`, `services/submissionStore.ts`, tes `submission.test.ts`, `submissionRules.test.ts`, `submissionStore.test.ts`.
- **Diubah:** `firestore.rules` (hanya menambah blok `submissions/`), `tests/rules/firestore.rules.test.ts`, `PracticePanel.tsx`, `GameCanvas.tsx`, `Hub2D.tsx`, `algebra/index.ts` (`BANK_VERSION`), dokumen. `database.rules.json`, `functions/`, `package.json`, `MASTER_SPEC.md` tidak diubah.
- **Batas yang diketahui:** rules tidak membatasi jumlah dokumen per siswa (klien nakal bisa menghabiskan kuota tulis); skor belum diverifikasi server; sesi tertutup di tengah tidak tersimpan; antrean tulis offline hilang bila tab ditutup.
- **Urutan uji dan deploy:** `npm run test:rules` (harapan 42 lulus), `firebase deploy --only firestore:rules`, lalu `npm run build` dan `firebase deploy --only hosting`. Rules dulu, agar simpan tidak ditolak.
- **Satu langkah berikutnya yang pasti:** pemilik menjalankan `test:rules` sebelum deploy.

## 21. Fase 8 Langkah 5: hasil untuk admin, penutup, rencana Fase 9 (2026-12-24)
- **Laporan pemilik (Langkah 4):** audit rules sesuai; 271/271 tes unit; `test:rules` 42/42 (Firestore 35, RTDB 7); deploy `firestore:rules` lalu `hosting`; uji cepat `submissions/` (sesi tersimpan, semua dilewati tidak menulis, offline memunculkan pesan lembut); 2 soal sesuai. Batas yang diketahui diterima.
- **Baru:** `components/admin/PracticeResults.tsx`, `services/submissionAdmin.ts`, `learning/assessment/submissionView.ts`, beserta tes. **Diubah:** `AdminPage.tsx`, dokumen. Rules, RTDB, `functions/`, `package.json`, `MASTER_SPEC.md` tidak diubah.
- **Kuota:** maks 20 dokumen per permintaan, indeks bawaan `createdAt`, nama dari daftar siswa yang sudah dimuat panel. Saringan di sisi klien agar tidak perlu indeks gabungan.
- **Exit gate Fase 8:** soal acak, umpan balik dan pembahasan, riwayat tersimpan, admin melihat hasil dasar. Terpenuhi setelah deploy `hosting` dan cek tab admin dengan data asli.
- **Ditunda (usul: Fase 10, saat bank soal dilengkapi):** seret-lepas, teka-teki interaktif, konstruksi diagram, pemodelan. Butuh skema, UI, dan mungkin revisi rules.

### Ringkasan rencana Fase 9 (XP, level, achievement, leaderboard): menunggu persetujuan, belum ada kode
Acuan: `MASTER_SPEC.md` bagian 8 dan Achievement Hall di Central Hub.
1. Mesin murni XP, level, dan achievement dari progres misi dan latihan, dengan tes.
2. Tampilan profil: XP, level, achievement (3D dan 2D).
3. Leaderboard kelas, angkatan, sekolah: hanya `publicUsername` dan avatar, tanpa menonjolkan peringkat bawah.
4. Koleksi publik leaderboard beserta rules dan tes emulator.
5. Achievement Hall di Hub, admin, dan penutup.

Keputusan sebelum mulai:
- **Kepercayaan skor:** tanpa Cloud Functions, XP dari klien bisa dipalsukan. Usul: leaderboard diberi label permainan, terpisah dari nilai, dan bisa dimatikan admin.
- **Sumber XP latihan:** `submissions/` bisa dibuat berulang. Usul: XP hanya sekali per soal yang pernah benar.
- **Privasi dan kuota:** dokumen leaderboard apa yang boleh dibaca siswa lain, dan batas bacanya.
- **Achievement awal:** beberapa (Angle Detective, Similarity Master, Data Investigator) bergantung pada kingdom Fase 11–12; usul tampil terkunci.

## 22. Fase 9 Langkah 1: mesin XP, level, achievement (2026-12-24)
- **Laporan pemilik:** Fase 8 ditutup (276/276, deploy `hosting`, tab "Latihan" lolos dengan Firestore asli, tag `fase8-selesai`); tipe soal lanjutan ke Fase 10 disetujui.
- **Terkunci:** leaderboard berlabel permainan, terpisah dari nilai; admin bisa mematikannya; hanya `publicUsername` (dan avatar, sesuai spesifikasi); Top 10–20, muat manual atau cache, tanpa listener terus-menerus; tidak membuka baca lintas `uid` pada `submissions/` dan `playerProgress/`.
- **Usulan AI, belum dikonfirmasi:** XP soal sekali per soal (5/10/15); ambang level 50·L(L−1)/2 (dengan konten sekarang maksimal level 5); Algebra Explorer = 5 soal benar di tiap subbab; lima achievement lain tampil terkunci.
- **Untuk Langkah 2:** dari mana daftar soal dikuasai dibaca. Membaca seluruh `submissions/` milik sendiri makin mahal seiring waktu; menyimpan ringkasan per siswa butuh revisi rules (tahan, jangan deploy sebelum `test:rules`).
- **Belum:** UI, penyimpanan, leaderboard, sakelar admin, Achievement Hall, reward inventory, kingdom mastery.

## 23. Fase 9 selesai di kode
Status terbaru ada di STATUS.md dan LEADERBOARD.md. Belum deploy.

## 24. Konversi Fase 9 ke Spark

Gunakan transaksi klien dan validasi silang rules. Pengujian emulator mencakup dua tab, dua slot, XP setelah batas, seluruh bank soal, akses privat dan sinkronisasi admin. Jalankan empat pemeriksaan dalam AGENTS.md saat mengubah alur ini. Langkah rilis berikutnya adalah menyiapkan indeks dan memeriksa statusnya sebelum merilis rules dan Hosting.

## 25. Fase 10 di Spark

Paket Kerajaan Aljabar digabungkan dengan transaksi Spark. Pertahankan dua slot per siswa, subbab dan tingkat. ID lama versi 1 tetap berlaku. Rules menerima 225 soal dan 2.310 XP termasuk misi Hub. Uji emulator menggunakan ID tambahan dan seluruh bank. Tinjau docs/REVIEW_SOAL_FASE10.md sebelum kegiatan kelas. Belum deploy.
