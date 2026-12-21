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
- **Preset grafis:** tetap di `src/game/engine/quality.ts` sampai evaluasi/pemindahan pada Fase 5.
- **Keamanan `firestore.rules` (revisi-3):** aturan `allow` dipecah (admin vs pemilik), semua akses field memakai `.get()` berdefault, serta `existsAfter` sebelum `getAfter`. Hasil `npm run test:rules`: **19/19 lulus (`code 0`)**; seluruh aturan admin bersih, `evaluation error` hanya muncul pada tahap spekulatif emulator (`L66`, `L78`, `L81`) untuk `writeBatch`/`serverTimestamp` pemilik sementara evaluasi tahap akhir bersih `false`.
- **Dilarang masuk repo / ZIP:** `.env.local`, `.firebaserc`, `service-account*.json`, `*daftar_nama*`, `firestore-debug.log`, `node_modules/`, `dist/`.

## 3. Status Fase Terakhir
- **Fase 1:** selesai.
- **Fase 2 (Google Sign-In, onboarding 1 langkah, `publicUsername`, admin roster):** selesai di kode dan `firestore.rules` rev 3 lolos 19/19 tes.
- **Fase 3 (UI/UX & AppShell + PWA Manifest):** selesai di kode (`AppShell`, `routes.ts`, `featureFlags.ts`, `navigation.ts`, `Brand`, `AvatarPreview`, `useInstallPrompt`, `publicProfile.ts`, `manifest.webmanifest`, 6 ikon PWA, responsif `360px+`, 42 tes unit / 8 berkas lulus, build sukses) dan sudah disatukan ke repo utama.
- **Fase 4 (Core 3D Game Engine):** selesai di kode (fisika+tabrakan+lompat, kamera orang ketiga halus, avatar voxel + 9 slot, 6 animasi, interaksi tombol E, arena uji, fondasi presence RTDB belum tersambung, HUD, `?debug=1&q=`; 109 tes unit / 17 berkas, build sukses). Belum diuji di browser/HP nyata.
- **Produksi (laporan pemilik):** Fase 4 sudah di-deploy ke `https://mathverse-vii.web.app` (13 berkas di `dist`, release complete). Akun admin di laptop berfungsi baik. Redmi Note 10 Pro (Chrome Android): `/hub?debug=1&q=low` tampil normal, FPS diam stabil 60; `/login` dan `/admin` tidak terpotong; avatar belum bisa digerakkan (kontrol sentuh belum ada di Fase 4).
- **Fase 5 Langkah 1 (kontrol sentuh):** selesai di kode, belum di-deploy dan belum diuji di HP.
- **Pending verifikasi pengguna:** deploy Langkah 1 dan uji sentuh di HP; FPS saat memutar kamera; login siswa, onboarding, impor roster, dan nonaktifkan akun di produksi bila belum diulang.

## 4. Tugas Berikutnya
- **Fase 5 — Mobile Control & Performance Optimization** (Langkah 1 selesai; **jangan mulai Langkah 2–4 sebelum pemilik menguji sentuh di HP**):
  - Langkah 1: kontrol sentuh. Langkah 2: HUD mobile, petunjuk landscape, loading screen. Langkah 3: preset ke `src/config/`, pilihan Low/Medium/High, optimasi. Langkah 4: fallback 2D ringan.
  - Virtual joystick kiri, swipe kamera dengan sensitivitas, tombol jump/interact/sprint, mobile HUD, panduan landscape (tanpa memaksa fullscreen), preset grafis Low/Medium/High (pindahkan ke `src/config/`), optimasi tekstur/model, loading screen, **mode 2D alternatif** bila WebGL tidak ada.
  - Pakai `KeyboardInput` sebagai acuan antarmuka: tambahkan sumber input sentuh yang menghasilkan `MoveInput` + aksi yang sama; jangan ubah fisika di `game/engine/player.ts`.
  - Gunakan hasil uji FPS HP dari Fase 4 (`/hub?debug=1&q=low|medium|high`) untuk menentukan preset.
  - **Batas keras:** tetap 2 role; jangan membangun Central Hub penuh, NPC, atau kehadiran RTDB aktif (Fase 6).
  - Akhiri dengan laporan `typecheck`, `lint`, `test`, `build`, lalu perbarui dokumen ini.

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

## 7. Pembaruan sesi (Fase 5 Langkah 1)
- **Baru diubah:** `game/controls/touch.ts` + tes, `components/TouchControls.tsx`, `game/createGame.ts` (opsi `touch`), `components/GameCanvas.tsx`, kelas `hub` di `HubPage.tsx`, CSS kontrol sentuh. `player.ts`, `keyboard.ts`, dan `quality.ts` tidak diubah.
- **Perilaku:** joystick analog kiri (45% lebar layar), swipe kamera kanan, tombol Lompat, Aksi (hanya muncul dekat objek), Lari (sakelar), tombol sensitivitas 0.5×–2× (disimpan di `localStorage`). Animasi kemenangan (`V`) tidak diberi tombol sentuh.
- **Hasil tes terakhir:** `typecheck` dan `lint` bersih, 119 tes (18 berkas) lulus, `build` sukses. Uji multi-sentuh emulasi Chromium (393×873 dan 873×393) lulus; desktop (W dan seret mouse) normal. `test:rules` tidak dijalankan; rules tidak diubah.
- **Kendala terbuka:** `evaluation error` `L66`, `L78`, `L81`; Langkah 1 belum diuji di HP nyata.
- **Satu langkah berikutnya yang pasti:** pemilik menjalankan `npm run build` dan `npx firebase-tools deploy --only hosting`, menguji `/hub?debug=1&q=low` di Redmi Note 10 Pro, lalu melapor.
