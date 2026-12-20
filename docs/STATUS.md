# Status fase

## Phase 1 (Fondasi): selesai
Project React + Vite + TypeScript, Three.js, Firebase (kode), env, standar coding, dokumentasi. Koneksi ke proyek Firebase nyata diuji pemilik lewat `/status`.

## Phase 2 (Autentikasi dan manajemen pengguna)

| Pekerjaan | Status | Catatan |
| --------- | ------ | ------- |
| Login siswa, guru, admin, wali | Selesai (kode) | `/login` dengan 4 tab; tab dicocokkan dengan claim peran |
| Aktivasi akun siswa | Selesai (kode) | `/activate` + `activateStudent` |
| Akun orang tua/wali | Selesai (kode) | `createAccount` dari halaman guru/admin |
| Role-based access | Selesai (kode) | Custom claims, `RequireRole`, `firestore.rules` |
| Manajemen profil | Selesai | Siswa ubah nama panggilan; aturan melarang field lain |
| Manajemen kelas | Selesai (kode) | Admin: buat kelas, tugaskan guru |
| Guru hanya kelasnya | Selesai (kode) | `teacherIds` di Rules dan di Functions |
| Terverifikasi di Firebase nyata | Menunggu pemilik | Deploy rules dan functions, jalankan bootstrap, uji alur |
| Tes Security Rules dijalankan | Menunggu pemilik | File tes ada; emulator tidak bisa diunduh di lingkungan pembuatan |

Terverifikasi di lingkungan pembuatan: typecheck, lint, 10 tes unit, build frontend, dan kompilasi Cloud Functions.
