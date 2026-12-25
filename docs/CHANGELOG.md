# Changelog

Format: tanggal, fase, perubahan. Terbaru di atas.

## Fase 9 Langkah 1: mesin XP, level, achievement (2026-12-24)
- Modul murni `learning/progression/`. Belum ada UI, penyimpanan, atau perubahan rules.
- Fase 8 ditutup pemilik: tag `fase8-selesai`, 276/276 tes, `hosting` di-deploy, tab admin "Latihan" diuji dengan data asli.

## Fase 8 Langkah 5: hasil latihan untuk admin, penutup Fase 8 (2026-12-24)
- Langkah 4 diverifikasi pemilik: 271/271 tes unit, `test:rules` 42/42 (Firestore 35, RTDB 7), deploy `firestore:rules` lalu `hosting`.
- Tab admin "Latihan": 20 sesi terbaru per permintaan, saringan kelas, subbab, tingkat. Rules tidak berubah. 276 tes unit.
- Jenis soal lanjutan ditunda ke fase berikutnya.

## Fase 8 Langkah 4: riwayat latihan `submissions/` (2026-12-24)
- Satu dokumen per sesi selesai; pesan lembut bila lambat atau gagal. Blok rules `submissions/` (hanya-tambah) dan 6 tes emulator baru. Rules belum diuji dan belum di-deploy.

## Fase 8 Langkah 3: UI latihan 3D dan 2D (2026-12-24)
- Koreksi urutan baku di soal dan pembahasan; validator memeriksa urutan suku di seluruh teks.
- Panel "Latihan soal" (Hub 3D dan Mode 2D), pecahan bersusun HTML/CSS, Lewati, umpan balik khusus.
- Mode 2D menjalankan tiga misi pengantar dan menyimpan `playerProgress` seperti Hub 3D.
- Perbaikan: kontrol keyboard tidak lagi menelan huruf saat mengetik di input. Belum deploy.

## Fase 8 Langkah 2: 45 soal Aljabar dan lembar tinjauan (2026-12-23)
- Urutan suku baku ketat dengan umpan balik; umpan balik "belum sederhana"; markup pecahan bersusun dan validasinya.
- 45 soal (`questionBank/algebra/`), `docs/REVIEW_SOAL_FASE8.md`, tes akurasi kunci. Tes menjadi 257. Belum ada UI, belum perlu deploy.

## Fase 8 Langkah 1: skema soal, pengacakan, penilaian (2026-12-23)
- `src/learning/questionBank` (skema, validasi) dan `src/learning/assessment` (normalisasi isian, penilaian, pemilihan acak). Tes menjadi 243.

## Fase 7 selesai (2026-12-23)
- Langkah 4 terverifikasi pemilik: `test:rules` 36/36, deploy `firestore:rules,hosting`, 7 butir uji HP dan laptop lolos.
- Langkah 5: teks usang diperbaiki, tes unlock berbasis data ditambahkan (224 tes unit), rencana Fase 8 ditulis.

## Fase 7 Langkah 4: progres tersimpan dan rules revisi-4 (2026-12-23)
- `playerProgress/{uid}`: muat saat masuk Hub, simpan dengan jeda 3 detik lewat transaksi gabung, coba lagi saat gagal.
- Checkpoint posisi ditulis hanya saat ada progres dan divalidasi saat dimuat.
- `firestore.rules`: blok baru `playerProgress/{uid}`; 10 uji emulator baru. Tes unit menjadi 222.

## Fase 7 Langkah 3: Jurnal Misi dan HUD tujuan (2026-12-23)
- Jurnal Misi (Aktif/Tersedia/Selesai, XP tercatat) dan penanda tujuan di HUD (tombol pembukanya; `J` di desktop).
- Sapaan Pak Yusril mengikuti status Selamat Datang; honorifik ganda "Bapak Pak Yusril" diperbaiki.
- Tombol dialog tetap di bawah, isi bergulir; toast tidak menimpa bilah debug; posisi toast dan petunjuk rotasi disesuaikan.
- Dialog misi mengarahkan ke Jurnal Misi. Tes menjadi 212.

## Fase 7 Langkah 2: dialog misi dan Kristal Angka (2026-12-23)
- Dialog Math Guardian (tawarkan, progres, serahkan); Pak Yusril dan 8 benda info menampilkan catatan misi. Teks tetap, tanpa kotak pertanyaan bebas.
- 5 Kristal Angka (instancing, redup sebelum misi diambil, petunjuk saat didekati) dan posisinya bebas pohon.
- Kejadian `talk|interact|visit|collect` tersambung; `visit` dikirim ulang saat misi diambil. Progres sementara di memori tab (`services/questSession.ts`).
- Kalimat dialog "Jurnal Misi" diganti karena jurnal belum ada. Tes menjadi 209.

## Fase 7 Langkah 1: mesin misi murni (2026-12-23)
- `game/quests` (tipe, mesin, sanitasi), `content/quests` (3 misi pengantar, 4 area, 5 Kristal Angka). Tes menjadi 204.

## Fase 6 selesai (2026-12-23)
- Uji live 2 akun lulus (laptop dan Redmi Note 10 Pro); draw call 50, FPS 60 di semua preset; `test:rules` 26/26. Dokumen ditutup dan ZIP `mathverse-vii-fase6-selesai.zip` dikemas.

## Fase 6 Langkah 3: avatar pemain lain (2026-12-21)
- `RemoteRoster`, `RemoteCrowd` (instancing, 6 draw call), cache profil publik, langganan RTDB yang berhenti saat tab tersembunyi, detak 30 dtk dan pembuangan hantu. Tes menjadi 171.

## Fase 6 Langkah 2: kehadiran RTDB sisi klien (2026-12-21)
- `database.rules.json`, `PresencePublisher`, `services/presence.ts`, `onDisconnect`, interval 200 ms. Menampilkan pemain lain menyusul di Langkah 3. Tes menjadi 150.

## Fase 6: revisi Hub (2026-12-21)
- Satu Pak Yusril beranimasi dekat spawn; tanya-jawab dipindah ke 8 benda dengan penanda "?"; Math Guardian menjadi orb melayang; benda statis digabung (draw call maks 123 menjadi 52). Tes menjadi 144.

## Fase 6: Pak Yusril (2026-12-21)
- Guru "Pak Yusril" (tinggi dewasa, baju dinas biru tua), dialog tanya-jawab teks tetap, `setPaused` saat dialog.

## Fase 6 Langkah 1: Central Hub (2026-12-21)
- Main Portal, Quest Board, NPC Math Guardian, Community Plaza, Aula Prestasi dan Toko Item (terkunci); gerbang kerajaan terkunci. Tes menjadi 130.

## Fase 5 Langkah 4: mode 2D (2026-12-21)
- `config/mode.ts` dan `Hub2D`: otomatis saat tanpa WebGL atau galat dunia, atau dipilih dari menu Grafis; `?mode=` diutamakan. Tes menjadi 126.

## Fase 5 Langkah 3: pilihan grafis (2026-12-21)
- Preset dipindah ke `src/config/quality.ts`. Menu "Grafis" (Rendah/Sedang/Tinggi) disimpan di `localStorage`; `?q=` tetap diutamakan. Default Rendah untuk RAM ≤ 2 GB. Tes menjadi 123.

## Fase 5 Langkah 2: layar muat dan HUD HP (2026-12-21)
- Layar muat, pesan gagal muat, petunjuk landscape yang bisa ditutup, safe-area dan tata letak HUD.

## Fase 5 Langkah 1: kontrol sentuh (2026-12-21)
- `game/controls/touch.ts` dan `TouchControls`: joystick analog, swipe kamera dengan sensitivitas, Lompat, Aksi, Lari, pelacakan `pointerId` terpisah.
- Area Hub menolak gulir, zoom, dan seleksi teks. Kontrol desktop tidak berubah. Tes menjadi 119.

## Fase 4: Core 3D Game Engine
- Engine: fisika pemain (gerak, lari, lompat, gravitasi) dengan sub-langkah ≤1/60 s, tabrakan kotak/lingkaran bertinggi, pijakan di atas objek.
- Kamera orang ketiga halus; kontrol keyboard; avatar voxel dengan 9 slot aksesori; 6 animasi dengan transisi mulus.
- Arena uji (gerbang kerajaan, tangga kotak, rintangan, pohon, kristal interaktif), interaksi tombol E, HUD petunjuk.
- Fondasi presence RTDB (tipe, throttling, interpolasi) tanpa koneksi; kontrak di ARCHITECTURE.
- Parameter URL `?debug=1&q=` untuk uji FPS. Tes bertambah menjadi 109. `createAvatar` lama diganti `createAvatarRig`.

## Dokumentasi: HANDOFF
- Menambahkan `docs/HANDOFF.md` (estafet antar sesi dan akun). Wajib diperbarui di akhir setiap sesi.

## Fase 3: UI/UX dan antarmuka utama
- Landing page, `AppShell` (merek, navigasi, akun, Keluar), `Brand`, `AvatarPreview`.
- Navigasi berbasis feature flag (`featureFlags.ts`, `navigation.ts`, `routes.ts`); fitur belum jadi disembunyikan.
- Dasbor siswa dasar; dasbor admin dengan tab Ringkasan, Roster, Siswa.
- Kerangka PWA: manifest, ikon, apple-touch-icon, tombol Pasang kondisional. Service worker ditunda ke Fase 15.
- Tes: navigasi tanpa tautan mati, manifest dan ikon valid (total 42 tes).
- `AccountBar` dihapus (diganti `AppShell`). Tidak ada shell Teacher/Guardian.

## Fase 2 (revisi): Google Sign-In dan fondasi multiplayer
- Rapikan `firestore.rules`: `allow` dipisah per kondisi, helper `validStudentDoc`/`validPublicProfile`, akses field dan token via `get()` untuk menghilangkan `evaluation error` di stderr; tambah batas panjang teks.
- Ganti sistem lama (email/sandi, 5 peran, kode aktivasi, Cloud Functions) dengan Google Sign-In di Firebase Spark.
- RBAC 2 peran: `admin` (`ysril852@gmail.com` terverifikasi) dan `student`.
- Onboarding wajib (`/onboarding`), `publicUsername` acak, pemisahan `users` (privat) dan `publicProfiles` (publik).
- Dashboard `/admin`: ringkasan 6 kelas, impor roster `.txt`/`.json`, monitoring, edit identitas, acak username, aktif/nonaktif.
- `firestore.rules` ditulis ulang; tes rules disiapkan (`npm run test:rules`), belum dijalankan di emulator.
- `/activate` dialihkan ke `/login`; Cloud Functions diparkir hingga Fase 14.
- Menambahkan `docs/MASTER_SPEC.md` sebagai acuan tunggal.

## Fase 2 (versi awal, digantikan)
- Login email/sandi, kode aktivasi siswa, manajemen kelas, 5 peran, Cloud Functions.

## Fase 1: Fondasi
- React + Vite + TypeScript strict, Three.js (engine, preset grafis, avatar dan hub dasar), Firebase, struktur modular, ESLint/Prettier/EditorConfig, dokumentasi awal.
