# Status fase

**100% Firebase Spark sampai akhir proyek.** Semua fase wajib berjalan tanpa akun penagihan. Dilarang menambahkan Cloud Functions, Cloud Build, Artifact Registry, atau layanan lain yang memerlukan Blaze.

## Fase 1 (Fondasi): selesai
Koneksi ke Firebase nyata diuji pemilik lewat `/status`.

## Fase 2 (Autentikasi dan pengguna), revisi Google Sign-In: selesai di kode, menunggu uji di Firebase

| Pekerjaan | Status |
| --------- | ------ |
| Login Google (popup + fallback redirect) | Kode selesai |
| 2 peran, admin terkunci pada email terverifikasi | Kode dan rules selesai |
| Onboarding wajib + `publicUsername` + `publicProfiles` | Kode selesai |
| Dashboard admin: ringkasan, impor roster, monitoring, aksi | Kode selesai |
| `firestore.rules` baru | Ditulis; belum dijalankan di emulator |
| Cloud Functions dilepas dari frontend | Selesai; folder `functions/` diparkir |
| Dokumentasi | Selaras |

Terverifikasi saat pembuatan: `typecheck`, `lint`, 33 tes unit, `build`. **Belum terverifikasi**: `npm run test:rules` (emulator tidak bisa diunduh di lingkungan pembuatan), login Google sungguhan, alur di HP.

Exit gate Fase 2 menurut [MASTER_SPEC](MASTER_SPEC.md): login di HP/desktop tanpa Blaze, onboarding wajib, `publicUsername` tampil, admin memantau 6 kelas, dan **100% uji `firestore.rules` lulus tanpa `evaluation error`**. Butir terakhir dan uji di HP masih menunggu pemilik (lihat di atas).

Hasil uji pemilik (lokal): `npm run test:rules` 19/19 lulus; login Google, impor roster, dan nonaktifkan akun lancar. Sisa: 5 tes penolakan menampilkan `evaluation error` di stderr (L24, L53, L63 pada rules lama). `firestore.rules` sudah dirapikan (pecah `||` jadi `allow` terpisah, semua akses field dan token memakai `get()`); **Hasil uji pemilik setelah perbaikan: 19/19 lulus (code 0); aturan admin bersih; sisa `evaluation error` hanya di jalur pemilik (L66, L78, L81) pada tahap spekulatif emulator.** Exit gate "tanpa evaluation error" belum sepenuhnya terpenuhi menurut spec; dicatat sebagai kendala terbuka di `HANDOFF.md`.

Keputusan pemilik: preset grafis semula di `src/game/engine/quality.ts`, sejak Fase 5 Langkah 3 ada di `src/config/quality.ts`; `publicUsername` tetap 5 karakter; Fase 3 mengikuti 2 peran (admin, student) dan tidak membuat shell Teacher/Guardian Dashboard.

Berikutnya: **Fase 3 (UI/UX & Main Interface)**, hanya setelah Fase 2 disetujui.

## Fase 3 (UI/UX & Main Interface): selesai di kode, menunggu uji tampilan di HP

| Pekerjaan | Status |
| --------- | ------ |
| Landing page | Selesai |
| Polesan Login, Onboarding, Inactive, Status | Selesai |
| Admin: tab Ringkasan, Roster, Siswa | Selesai |
| Student Dashboard dasar (avatar, Hub, identitas) | Selesai |
| Navigasi berbasis feature flag + `AppShell` | Selesai |
| Kerangka PWA (manifest, ikon, tombol Pasang) | Selesai; service worker menunggu Fase 15 |
| Responsif 360px ke atas | Gaya diterapkan; **belum diuji di perangkat** |
| Tanpa tombol mati/dekorasi | Audit statis bersih; tes tautan menuju rute yang ada |

Terverifikasi saat pembuatan: `typecheck`, `lint`, 42 tes unit, `build`. Belum: uji tampilan di HP/desktop (lihat `docs/UI_UX.md`), `npm run test:rules` setelah perbaikan rules (konfirmasi pemilik).

Menunggu: deploy produksi dan uji tampilan HP Fase 3 oleh pemilik.

## Fase 4 (Core 3D Game Engine): selesai di kode, menunggu uji di browser dan HP

| Pekerjaan | Status |
| --------- | ------ |
| Three.js scene + pencahayaan ringan (tanpa shadow map), bayangan bulat murah | Selesai |
| Kamera orang ketiga halus (peredam eksponensial, putar dengan seret mouse) | Selesai |
| Avatar voxel dasar + 9 slot aksesori (head, body, armor, costume, weapon, effect, mount, shoeL, shoeR) | Selesai |
| Gerak keyboard relatif kamera, jalan/lari, percepatan halus | Selesai |
| Tabrakan (kotak, lingkaran, tinggi), langkah-bawah-FPS tanpa menembus dinding | Selesai, teruji unit |
| Lompat, gravitasi, mendarat di atas kotak, melompati rintangan rendah | Selesai, teruji unit |
| 6 animasi: idle, walk, run, jump, interact, victory (transisi mulus) | Selesai |
| Interaksi objek dasar (tombol E, petunjuk, gerbang terkunci, kristal) | Selesai |
| Fondasi RTDB: tipe, throttling, interpolasi (belum tersambung) | Selesai, teruji unit |
| Parameter uji `?debug=1&q=...` untuk FPS di HP | Selesai |

Terverifikasi saat pembuatan: `typecheck`, `lint`, 109 tes unit (17 berkas), `build`. **Belum terverifikasi**: tampilan dan rasa permainan di browser sungguhan, FPS di HP (lingkungan pembuatan tanpa browser/GPU), `test:rules` pasca-Fase 3.

Di luar lingkup (sesuai batas): joystick, swipe kamera, preset UI, mode 2D (Fase 5); Central Hub penuh, NPC, kehadiran RTDB aktif (Fase 6). HP belum punya kontrol sentuh.

Menunggu: uji Fase 4 oleh pemilik, lalu persetujuan Fase 5.

## Produksi Fase 4 (laporan pemilik)
Di-deploy ke `https://mathverse-vii.web.app` (13 berkas, release complete). Laptop (akun admin): berfungsi baik. Redmi Note 10 Pro (Chrome Android): `/hub?debug=1&q=low` tampil normal, FPS diam stabil 60; `/login` dan `/admin` tidak terpotong; belum bisa bergerak (belum ada kontrol sentuh). Catatan "Menunggu" Fase 3 dan 4 di atas tentang deploy sudah usang.

## Fase 5 (Mobile Control & Performance): Langkah 1 dari 4 selesai di kode

| Pekerjaan | Status |
| --------- | ------ |
| Langkah 1: joystick, swipe kamera + sensitivitas, Lompat, Aksi, Lari, multi-touch | Selesai; **lulus uji di Redmi Note 10 Pro** (FPS putar 60 pada low/medium/high) |
| Langkah 2: HUD mobile, petunjuk landscape, loading screen | Selesai; **lulus uji di Redmi Note 10 Pro** |
| Langkah 3: preset ke `src/config/`, pilihan grafis Rendah/Sedang/Tinggi | Selesai di kode; belum diuji di HP |
| Langkah 4: mode 2D (otomatis tanpa WebGL atau saat dunia gagal, juga pilihan manual) | Selesai di kode; belum diuji di HP |

Fase 5 ditutup atas persetujuan pemilik.

## Fase 6 (Central Hub & World Navigation): Langkah 1 dari 4 selesai di kode

| Pekerjaan | Status |
| --------- | ------ |
| Langkah 1: layout Central Hub (area wajib, bangunan dan gerbang terkunci) | Selesai di kode; belum diuji di HP |
| Revisi Hub: 1 Pak Yusril, tanya-jawab pada benda, Math Guardian orb, draw call turun | Selesai di kode; belum diuji di HP |
| Langkah 2: RTDB sisi klien dan rules (kirim posisi sendiri) | Selesai; `test:rules` 26/26, deploy dan uji live dua akun lulus |
| Langkah 3: avatar pemain lain (instancing, batas per kualitas, label dekat) | Selesai; uji 2 akun di laptop dan Redmi lulus, FPS 60 di low/medium/high, draw call 50 |
| Langkah 4: uji rules RTDB, uji HP, dokumen | Selesai (`test:rules` 26/26, uji HP lulus, dokumen dan ZIP) |

Terverifikasi: `typecheck`, `lint`, 119 tes unit (18 berkas), `build`, uji sentuh emulasi Chromium. Angka tes dan emulasi di atas berlaku juga setelah Langkah 2.

**Fase 6 ditutup atas persetujuan pemilik.** Berikutnya Fase 7 (Quest & Interaction Engine), menunggu persetujuan rencana.

## Fase 7 (Quest & Interaction Engine): selesai

| Pekerjaan | Status |
| --------- | ------ |
| Langkah 1: mesin misi murni, definisi 3 misi pengantar, `sanitizeProgress`, tes | Selesai di kode (204 tes lulus); tanpa UI, belum perlu uji HP |
| Langkah 2: dialog NPC misi dan Kristal Angka di dunia | Selesai; deploy dan uji Redmi: 60 FPS (low/medium/high), draw call maks 50 |
| Langkah 3: Quest Journal dan HUD tujuan | Selesai; deploy dan uji Redmi serta laptop lulus (FPS 60, draw call maks 54) |
| Langkah 4: `playerProgress/{uid}`, `firestore.rules` revisi-4, checkpoint | Selesai; `test:rules` 36/36, deploy `firestore:rules,hosting`, 7 butir uji HP dan laptop lolos (60 FPS, draw call 54) |
| Langkah 5: unlock berbasis data, perapian teks, dokumen | Selesai di kode (224 tes unit); perlu deploy hosting |

Catatan: mode 2D belum punya misi. Berikutnya Fase 8 (rencana di `HANDOFF.md` bagian 16), menunggu persetujuan.

## Fase 8 (Question Bank & Assessment Engine): Langkah 1 dari 5 selesai di kode

| Pekerjaan | Status |
| --------- | ------ |
| Langkah 1: skema soal, pengacakan, penilaian murni | Selesai di kode (243 tes unit); tanpa UI, tidak perlu deploy |
| Langkah 2: draf 45 soal Aljabar dan pembahasan | Belum |
| Langkah 3: UI soal 3D dan 2D, termasuk misi di mode 2D | Belum |
| Langkah 4: riwayat `submissions/` dan rules | Belum |
| Langkah 5: jenis soal lain, hasil untuk admin, penutup | Belum |

### Langkah 2: selesai di kode, menunggu tinjauan pemilik
45 soal Aljabar dengan pembahasan (`docs/REVIEW_SOAL_FASE8.md`), urutan baku ketat, pecahan bersusun. `typecheck`, `lint`, `build` bersih; 257 tes unit. `test:rules` tidak dijalankan (rules tidak berubah). Belum ada UI; tidak perlu deploy.

### Langkah 3: selesai di kode, menunggu uji di HP dan deploy
UI latihan dan pembahasan (3D dan 2D), misi pengantar di Mode 2D. `typecheck`, `lint`, `build` bersih; semua tes unit lulus. Emulasi potret, lanskap, desktop lolos; belum diuji di Redmi Note 10 Pro. Langkah 4 (`submissions/`, rules) belum dimulai.

### Langkah 4: selesai di kode, rules belum diuji
`typecheck`, `lint`, `build` bersih; 271 tes unit. `test:rules` belum dijalankan (emulator tidak bisa diunduh di lingkungan AI); diharapkan 42 tes. Belum deploy `firestore:rules` dan `hosting`.

## Fase 8 selesai di kode (2026-12-24)
- **Live:** Langkah 1–4. Verifikasi pemilik: 271/271 tes unit (45 file), `test:rules` 42/42, deploy `firestore:rules` + `hosting`.
- **Langkah 5 (belum di-deploy):** tab admin "Latihan". Lokal: `typecheck`, `lint`, `build` bersih; 276 tes unit. Cukup deploy `hosting`.
- **Ditunda:** seret-lepas, teka-teki interaktif, konstruksi diagram, pemodelan interaktif.
- **Berikutnya:** Fase 9, menunggu persetujuan; belum ada kode.

## Fase 9 selesai di kode, belum deploy

Beranda dan Jurnal Misi menampilkan progres. Menu Prestasi dan podium Aula Prestasi di Hub 3D atau 2D menampilkan lencana, koleksi hadiah, dan penguasaan kerajaan. Setiap misi selesai memberi satu medali. Koleksi dihitung ulang dari ringkasan privat. Penguasaan Aljabar dihitung dari jumlah soal unik benar dibandingkan dengan bank aktif. Geometri, Statistika, dan lima lencana menunggu materi. Inventaris kosmetik tetap di Fase 13.

Klien memakai transaksi Firestore untuk dua slot riwayat, ringkasan XP dan papan peringkat. Riwayat lama tetap terbaca. Empat indeks komposit perlu siap sebelum merilis Hosting. Gunakan `firebase.json` dan ikuti [panduan Spark](LEADERBOARD.md). Perubahan belum dirilis ke produksi.

## Fase 10 · Kerajaan Aljabar

Masuk dari Beranda siswa, kios Portal Utama atau pilar Aljabar. Peta 2D menyediakan tiga area dan tombol untuk masuk mode 3D. Gunakan joystick atau WASD, dekati robot lalu tekan Interaksi atau E.

- Variable Factory bersama Vara. Susun ekspresi dengan seret atau ketuk.
- Algebra Laboratory bersama Sigma. Seimbangkan koefisien dengan penggeser.
- Equation Bridge bersama Delta. Bangun diagram panjang jembatan dan model persamaannya.

Eksperimen memberi umpan balik lokal tanpa XP. Misi Repair the Algebra Machine memakai lima soal dasar pertama tiap subbab. Setelah semua 15 ID pernah benar, medali Teknisi Aljabar muncul di koleksi. ID lama dalam ringkasan progres ikut dihitung. Latihan bebas memakai seluruh 225 soal. Bank versi 1 tetap kompatibel dengan ID terdahulu. XP maksimal 2.310 termasuk tiga misi Hub.

180 soal tambahan memakai 36 pola dengan lima variasi tiap pola. Periksa REVIEW_SOAL_FASE10.md sebelum dipakai di kelas. Rilis perlu pembaruan rules Firestore dan Hosting pada Spark. Belum deploy.
