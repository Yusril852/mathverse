# HANDOFF — MATHVERSE VII

Dokumen estafet antar sesi dan antar akun AI (`Akun Claude 1` ↔ `Akun Claude 2`). Wajib dibaca sebelum mengubah kode dan wajib diperbarui di akhir setiap sesi.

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
- **Pending verifikasi pengguna:** persetujuan rencana Fase 7 (bagian 10 di bawah); uji ulang di HP tiap fase berikutnya (regresi); login siswa, onboarding, impor roster, dan nonaktifkan akun di produksi bila belum diulang.

## 4. Tugas Berikutnya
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
- **Satu langkah berikutnya yang pasti:** pemilik membaca rencana Fase 7 di balasan sesi ini dan menjawab keputusan yang diminta. **Tidak ada kode Fase 7 yang ditulis sebelum persetujuan.**
