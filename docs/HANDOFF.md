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
- **Pending verifikasi pengguna:** deploy produksi `npm run build` + `npx firebase-tools deploy --only hosting,firestore:rules`, uji login Google & tampilan HP di `https://mathverse-vii.web.app` (termasuk impor roster di `/admin` dan uji nonaktifkan akun).

## 4. Tugas Berikutnya
- **Fase 4 — Core 3D Game Engine:**
  - Scene Three.js, kamera third-person mulus, avatar 3D voxel dasar (dengan anchor/slot kustomisasi siap untuk Fase 13), kontrol keyboard desktop, collision akurat, lompat, 6 animasi (`idle`, `walk`, `run`, `jump`, `interact`, `victory`), pencahayaan, dan interaksi objek dasar.
  - Gunakan `prototype/` sebagai acuan gameplay dan pertahankan pemisahan `publicProfiles/{uid}` agar siap dihubungkan ke presence multiplayer RTDB di fase berikutnya.
  - **Batas keras:** tetap 2 role; jangan melompat ke Fase 5 (virtual joystick, camera swipe, preset grafis ke `src/config/`, mode 2D alternatif) atau Fase 6 (Central Hub penuh).
  - Akhiri fase dengan laporan `typecheck`, `lint`, `test`, `build`, lalu perbarui dokumen ini.

## 5. Aturan Komunikasi Antar Akun
- Jangan mengasumsikan riwayat chat sebelumnya. Seluruh konteks berasal dari `docs/HANDOFF.md`, `docs/MASTER_SPEC.md`, `docs/STATUS.md`, `docs/CHANGELOG.md`, `docs/ARCHITECTURE.md`, `docs/UI_UX.md`, dan `docs/CODING_STANDARDS.md`.
- Saat selesai atau mendekati limit, selalu perbarui `docs/HANDOFF.md` dengan: apa yang baru diubah, hasil tes terakhir, kendala terbuka, dan satu langkah berikutnya yang pasti.

## 6. Pembaruan sesi (HANDOFF dipasang ke repo)
- **Baru diubah:** `docs/HANDOFF.md` ditambahkan (bagian 1-5 persis dari pemilik); `STATUS.md`, `CHANGELOG.md`, `CODING_STANDARDS.md`, `README.md` disesuaikan. Tidak ada perubahan kode.
- **Hasil tes terakhir (lingkungan pembuatan, tanpa emulator):** `typecheck` bersih, `lint` bersih, 42 tes unit lulus (8 berkas), `build` sukses. `test:rules`: 19/19 lulus di lokal pemilik; tidak bisa dijalankan di lingkungan pembuatan.
- **Kendala terbuka:**
  1. Sisa `evaluation error` di `L66`, `L78`, `L81` pada `firestore.rules` (semuanya `allow` jalur pemilik). Spec Fase 2 menuntut stderr bersih; saat ini hanya dicatat sebagai tahap spekulatif emulator, penyebab pastinya belum dibuktikan.
  2. Deploy produksi dan uji tampilan HP Fase 3 belum dilaporkan.
- **Satu langkah berikutnya yang pasti:** pemilik melaporkan hasil deploy dan uji HP Fase 3 serta menyetujui; setelah itu mulai Fase 4 sesuai bagian 4.
