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
- **Pending verifikasi pengguna:** deploy dan uji Fase 5 Langkah 3 dan 4 serta Hub Fase 6; login siswa, onboarding, impor roster, dan nonaktifkan akun di produksi bila belum diulang.

## 4. Tugas Berikutnya
- **Fase 5 ditutup** atas persetujuan pemilik. Langkah 1 dan 2 lulus uji di Redmi Note 10 Pro; Langkah 3 dan 4 (pilihan grafis, mode 2D) selesai di kode dan menunggu uji HP bersama Langkah berikutnya.
- **Fase 6 — Central Hub & World Navigation** (rencana 4 langkah; **kerjakan satu per satu dengan persetujuan pemilik**):
  1. **Selesai di kode:** layout Central Hub (Spawn, Main Portal, Quest Board, Community Plaza, NPC Math Guardian, 3 gerbang kerajaan terkunci, Achievement Hall dan Item Shop terkunci) dan **Pak Yusril** di 9 tempat (permintaan pemilik). Math Guardian dan objek lain tetap pesan singkat; dialog NPC umum dan misi menunggu Fase 7.
  2. Kehadiran RTDB, sisi klien: `database.rules.json`, `firebase.json`, `databaseURL` di env, publikasi posisi lewat `game/net/presence.ts` (kontrak sudah ada), `onDisconnect`. Pemilik perlu mengaktifkan Realtime Database di Firebase Console (Spark).
  3. Render avatar pemain lain dengan `publicUsername` dan avatar dari `publicProfiles`, interpolasi, batas jumlah pemain terlihat.
  4. Uji rules RTDB di emulator, uji HP, dokumen.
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
- **Satu langkah berikutnya yang pasti:** pemilik menjalankan `npm run dev`, mencoba `/hub` di desktop (WASD, Spasi, E, V, seret mouse), lalu mengukur FPS HP lewat `/hub?debug=1&q=low`, melaporkan hasil, dan menyetujui Fase 5.

## 7. Pembaruan sesi (Fase 6 Langkah 1 + permintaan Pak Yusril)
- **Permintaan pemilik:** guru bernama display **Pak Yusril** ada di setiap tempat (titik awal, Portal Utama, Papan Misi, Plaza Komunitas, Aula Prestasi, Toko Item, tiga gerbang). Lebih tinggi dari pemain (skala 1,3 terhadap avatar ±3,1 satuan), baju dinas biru tua dengan lencana emas dan papan nama; label nama melayang di atas kepala. Ajak bicara (E atau tombol Aksi) membuka dialog tanya-jawab.
- **Batas yang disengaja:** jawaban adalah **teks tetap** per tempat di `game/npc/teacherData.ts` (tiap tempat punya 3–4 pertanyaan), bukan AI dan bukan pesan ke guru sungguhan. Isi hanya fakta yang sudah ada di spesifikasi; tidak ada pertanyaan yang dikirim ke server. Pertanyaan bebas ke guru (kotak masuk Firestore) butuh keputusan pemilik soal moderasi dan privasi anak sebelum dibuat.
- **Diubah:** `game/npc/teacherData.ts`, `teacherModel.ts` (satu mesh gabungan per guru), `teacher.test.ts`, `components/TeacherDialog.tsx`, `GameCanvas.tsx`, `game/createGame.ts` (opsi `onTalk`, `setPaused`: pemain diam saat dialog), `game/interaction.ts`, `game/world/hubWorld.ts`, `world.test.ts`, CSS.
- **Hasil tes:** `typecheck` dan `lint` bersih, 137 tes lulus, `build` sukses. Emulasi Chromium: Pak Yusril muncul di titik awal, dialog berjalan, pemain diam saat dialog dan bergerak lagi setelah ditutup, tanpa galat.
- **Perhatian:** Math Guardian (±2,3 satuan) lebih pendek dari pemain; belum diubah karena tidak diminta. Performa Hub di Redmi belum diukur (mesh Hub belum digabung; guru sudah digabung).
- **Kendala terbuka:** `evaluation error` `L66`, `L78`, `L81`; Fase 5 Langkah 3 dan 4 belum diuji di HP.
- **Satu langkah berikutnya yang pasti:** pemilik deploy, menguji Hub dan Pak Yusril di HP (FPS `q=low|medium|high`), lalu menyetujui Langkah 2 (RTDB).
