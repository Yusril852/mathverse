# Autentikasi dan hak akses (Fase 2, revisi)

Acuan: [MASTER_SPEC.md](MASTER_SPEC.md) bagian 10 dan 11. Peran `guardian` aktif di Fase 14; `teacher`/`school_admin` paling cepat Fase 15.

Google Sign-In di Firebase Spark (gratis). Tanpa Cloud Functions, tanpa custom claims, tanpa paket Blaze.

## Peran

| Peran | Siapa | Cara ditentukan |
| ----- | ----- | --------------- |
| `admin` | 1 master admin | Email Google terverifikasi `ysril852@gmail.com` (dibandingkan huruf kecil, `email_verified == true`) |
| `student` | Semua akun Google lain | Otomatis setelah onboarding |

Penentuan admin ada di dua tempat yang harus sama: `ADMIN_EMAIL` di `src/school/constants.ts` (tampilan) dan `isAdmin()` di `firestore.rules` (penegakan). Keamanan ada di rules, bukan di UI.

## Alur login

```
/login --Google--> sudah login?
  admin terverifikasi       -> /admin (profil admin minimal dibuat otomatis)
  tidak ada users/{uid}     -> /onboarding
  isActive == false         -> /inactive (layar akun dinonaktifkan + Keluar)
  onboardingCompleted != true -> /onboarding
  selain itu                -> /student
```
Logika ini satu fungsi murni: `resolveHome()` di `src/auth/permissions.ts` (ada tesnya). `/activate` dialihkan ke `/login`. Popup yang diblokir browser otomatis beralih ke redirect.

## Data

**`users/{uid}` (privat: pemilik dan admin)**
`uid, email, role, school, schoolType ("smpn3kaliwungu" | "other"), classId, fullName, isUnlistedName, publicUsername, isActive, onboardingCompleted, createdAt, updatedAt`

**`publicProfiles/{uid}` (dibaca semua pengguna login, untuk multiplayer dan leaderboard)**
`uid, publicUsername, avatarConfig, updatedAt`. Tidak boleh berisi email, nama asli, sekolah, kelas.

**`schoolRosters/smpn3kaliwungu` (baca: pengguna login; tulis: admin)**
`schoolName, academicYear, classes {"7A".."7F": string[]}, updatedAt`

## Onboarding (`/onboarding`)
Wajib sebelum masuk. SMPN 3 Kaliwungu: pilih kelas 7A-7F, lalu nama dari roster; centang "Nama saya tidak ada di daftar" (atau roster kosong) membuka input manual dan menandai `isUnlistedName: true`. Sekolah lain: sekolah, kelas, nama diketik. Simpan memakai satu `writeBatch` ke `users` dan `publicProfiles`. `publicUsername` dibuat otomatis, contoh `Aljabar-7K4M2` (`src/auth/publicUsername.ts`).

## Hak akses (firestore.rules)
- Siswa membuat `users/{uid}` dan `publicProfiles/{uid}` miliknya satu kali dengan bentuk yang dikunci (role harus `student`, field tidak boleh lebih atau kurang, email harus sama dengan email Google, `publicUsername` harus sama di dua dokumen).
- Setelah itu siswa tidak bisa mengubah `users/{uid}`. Di `publicProfiles` hanya `avatarConfig` dan `updatedAt`.
- Siswa tidak bisa membaca `users` siswa lain; bisa membaca `publicProfiles` siswa lain.
- Admin: membaca semua `users`, mengubah identitas dan status, menulis roster.
- Selain itu ditolak.

## Dashboard admin (`/admin`)
Ringkasan 6 kelas (`x / 32`, penyebut dari roster bila ada) dan Sekolah Lain; penanda nama manual dan duplikat (sekolah + kelas + nama sama pada akun aktif); impor roster `.txt`/`.json` dari perangkat admin dengan pratinjau; monitoring siswa dengan filter, pencarian, edit identitas, acak ulang `publicUsername`, aktif/nonaktif. Data dibaca sekali per muat (tanpa listener) untuk menghemat kuota Spark.

## Pengujian
- `npm run test`: parser roster, generator username, identitas admin, `resolveHome`, validasi onboarding, analitik duplikat.
- `npm run test:rules`: Security Rules dengan Firestore Emulator (butuh Java dan unduhan emulator; tidak bisa dijalankan di lingkungan pembuatan repo ini).

## Batasan
- `publicUsername` praktis unik, bukan dijamin unik (tanpa server). Admin dapat mengacak ulang.
- Kuota Spark: hindari listener berat pada koleksi `users`. Kehadiran multiplayer memakai RTDB (lihat ARCHITECTURE).
- Cloud Functions diparkir (`functions/README.md`).
