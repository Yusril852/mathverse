# Papan peringkat Fase 9 di Spark

**100% Firebase Spark sampai akhir proyek.** Semua fase wajib berjalan tanpa akun penagihan. Dilarang menambahkan Cloud Functions, Cloud Build, Artifact Registry, atau layanan lain yang memerlukan Blaze.

Klien menulis satu baris per UID dalam transaksi dengan progres. Papan menampilkan nama samaran, avatar dan XP. Baris siswa nonaktif atau tanpa XP diberi visible = false. Gunakan aplikasi admin untuk mengubah nama samaran, kelas, sekolah atau status agar transaksi ikut memperbarui baris. Edit langsung di Console tidak memicu sinkronisasi.

Kueri memerlukan visible = true, urutan xp menurun dan maksimal 10 entri. Untuk lingkup tertentu tambahkan satu filter kesamaan room, grade atau school. Keempat indeks ada di `firestore.indexes.json`. Angkatan mengikuti tingkat kelas di sekolah yang sama. Kelas tanpa tingkat dikenali sebagai kelas 7. Kunci kelompok berupa SHA-256 dari teks baku lewat Web Crypto. Gunakan HTTPS atau localhost. Hash mengurangi paparan teks asli, tetapi kelompok masih bisa ditebak. UID terlihat pada ID dokumen dan dapat dikaitkan dengan profil publik. Filter lingkup membantu navigasi, bukan batas privasi antar sekolah.

Siswa aktif dan admin dapat meminta daftar saat `settings/leaderboard.enabled` aktif atau dokumen belum ada. Hanya admin dapat mengubah sakelar. Menonaktifkan papan menghentikan kueri daftar baru. Penulisan progres serta koreksi admin tetap berjalan. Entri acak lama tidak memiliki visible dan tidak tampil. Baris Spark muncul ketika progres berikutnya disimpan.

## Pemeriksaan dan rilis

Dari akar proyek jalankan `npm run typecheck`, `npm test`, `npm run build` dan `npm run test:rules`. Emulator tidak menguji kesiapan indeks produksi. Periksa proyek tujuan dan indeks yang sudah ada agar tidak menghapus indeks lain. Perintah rilis manual menggunakan konfigurasi utama.

```powershell
npx firebase deploy --project mathverse-vii --config firebase.json --only firestore:indexes
```

Tunggu sampai empat indeks siap. Rilis rules dan Hosting dalam jendela pembaruan yang sama. Minta pengguna memuat ulang tab lama.

```powershell
npx firebase deploy --project mathverse-vii --config firebase.json --only firestore:rules
npx firebase deploy --project mathverse-vii --config firebase.json --only hosting
```

RTDB tidak berubah. Jangan menjalankan backfill atau trigger lama. Pantau kuota Spark, terutama pembacaan transaksi, pembacaan rules dan listener progres.
