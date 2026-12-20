# Autentikasi, peran, dan hak akses (Phase 2)

## Model akun

| Peran | Login | Dibuat oleh | Akses data |
| ----- | ----- | ----------- | ---------- |
| Siswa | username + sandi (`username@siswa.mathverse.app` di Firebase Auth) | Aktivasi sendiri dengan kode dari guru | Profil sendiri, kelas sendiri |
| Guru | email + sandi | Admin sekolah | Kelas yang namanya ada di `teacherIds`, siswa di kelas itu |
| Admin sekolah | email + sandi | Skrip bootstrap atau admin lain | Semua kelas, guru, siswa di sekolahnya |
| Super admin | email + sandi | Skrip bootstrap | Lintas sekolah |
| Orang tua/wali | email + sandi | Guru pengampu atau admin | Anak yang ditautkan (`guardianUids`) |

Siswa tidak perlu email asli. Pakai nama panggilan, bukan nama lengkap. Label guru (`rosterLabel`) cukup nomor absen.

## Sumber kebenaran
- **Peran dan sekolah** ada di custom claim (`role`, `schoolId`) yang hanya ditulis Cloud Functions atau skrip bootstrap.
- **Kelas siswa** ada di `users/{uid}.classId`. **Guru pengampu** ada di `classes/{id}.teacherIds`.
- Klien hanya boleh mengubah `users/{uid}.nickname` (lihat `firestore.rules`). Role, kelas, XP: server saja.
- Setelah claim berubah (mis. akun dinonaktifkan), token lama dicabut oleh `revokeRefreshTokens`.

## Cloud Functions (`functions/src/accounts.ts`)
| Fungsi | Pemanggil | Fungsi |
| ------ | --------- | ------ |
| `createStudentInvites` | Guru pengampu, admin | Buat 1-50 kode aktivasi (berlaku 14 hari) untuk satu kelas |
| `activateStudent` | Siapa saja (tanpa login) | Tukar kode jadi akun siswa, menautkan ke kelas |
| `createAccount` | Admin (guru/admin), guru atau admin (wali) | Buat akun, kembalikan tautan atur sandi |
| `setAccountActive` | Guru pengampu (siswa), admin | Aktif/nonaktifkan akun |
| `resetStudentPassword` | Guru pengampu, admin | Ganti sandi siswa |

Semua aksi tulis dicatat di `auditLogs`.

## Alur
1. **Bootstrap**: jalankan `functions/scripts/bootstrapAdmin.mjs` sekali (lihat komentar di file) untuk sekolah pertama dan admin pertama.
2. Admin: login di tab *Admin*, buat kelas, buat akun guru, tugaskan guru ke kelas.
3. Guru: login di tab *Guru*, pilih kelas, buat kode aktivasi (satu baris per siswa), bagikan kode.
4. Siswa: buka `/activate`, isi kode, username, nama panggilan, sandi. Langsung masuk.
5. Wali: guru menekan *Akun wali* pada siswa, mengirim tautan atur sandi ke wali.

## Pengujian
- `npm run test`: validasi kredensial dan pemetaan peran (jalan tanpa Firebase).
- `npm run test:rules`: tes Security Rules dengan Firestore Emulator (butuh Java dan unduhan emulator). Cakupan: siswa tidak membaca siswa lain, siswa tidak bisa menaikkan XP atau mengubah peran, guru hanya melihat kelasnya, admin terisolasi per sekolah, wali hanya melihat anaknya, klien tidak bisa menulis kode aktivasi.
- Fungsi Cloud belum punya tes otomatis; uji lewat emulator (`npm run emulators`) sebelum produksi.

## Batasan yang diketahui
- Cloud Functions butuh paket **Blaze** di Firebase.
- Aktivasi tanpa login memakai kode 8 karakter; aktifkan **App Check** dan batasi laju sebelum dipakai luas.
- Tautan atur sandi (`resetLink`) memakai domain bawaan Firebase; sesuaikan template email di Console.
- Admin hanya dipercaya saat menugaskan `teacherIds`; Rules tidak memeriksa bahwa UID itu benar-benar guru.
- Tidak ada UI super admin; super admin dipakai lewat skrip.
