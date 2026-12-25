# Fase 9 Langkah 4

Menu Papan Peringkat menampilkan hingga 10 siswa aktif dengan XP positif dari seluruh sekolah. Skor seri berbagi posisi. Bila ada seri pada batas kueri, Firestore memilih entri berdasarkan urutan dokumen. Halaman mengambil data saat dibuka dan saat pengguna menekan Muat ulang.

## Privasi dan akses

- Dokumen leaderboard/{idAcak} hanya memuat publicUsername, avatar (preset, skin, shirt) dan xp. Pemetaan UID ke ID acak di leaderboardKeys hanya dapat diakses server. Nama samaran harus sesuai generator aplikasi.
- Tiga pemicu Firestore pada users, publicProfiles dan progressSummaries membaca ulang keadaan terbaru dalam transaksi. Perubahan terlihat setelah pemicu selesai dan halaman dimuat ulang. Siswa nonaktif, tanpa profil yang cocok atau tanpa XP dikeluarkan.
- Siswa aktif dan admin dapat meminta maksimal 10 dokumen per kueri. Batas ini tidak mencegah permintaan berulang atau paginasi. Tidak ada akses tulis dari klien ke entri peringkat.
- Sakelar admin menyimpan enabled di settings/leaderboard. Default aktif. Saat dimatikan, rules memblokir kueri baru. Halaman yang sudah terbuka dapat menampilkan hasil sebelumnya hingga dimuat ulang. Sinkronisasi server tetap berjalan.

## Pengoperasian

Ikuti persiapan dependensi di XP-LANGKAH-2.md, lalu jalankan npm --prefix xp-server run build. Konfigurasi firebase.xp.json memuat layanan XP beserta pemicu peringkat. Untuk produksi, rules dan layanan harus tersedia sebelum klien baru digunakan.

Untuk mengisi skor lama setelah pemicu aktif, administrator dengan kredensial Admin SDK dapat menjalankan perintah berikut dari akar proyek setelah memeriksa ID proyek.

```sh
node xp-server/lib/backfill.js PROJECT_ID --apply
```

Perintah menyelaraskan ulang pemetaan dan ringkasan yang ada. Perintah ini membaca dan menulis Firestore. Migrasi progres lama yang belum terverifikasi tetap mengikuti panduan Langkah 2. Pengujian lokal menggunakan npm run test:rules dan perintah integrasi emulator di XP-LANGKAH-2.md.

## Cakupan akhir Fase 9

Siswa bisa memilih Semua, Kelas, Angkatan atau Sekolah. Admin mengatur sakelar global. Fungsi scopedBoard menentukan kelompok dari akun pemanggil. Angkatan memakai tingkat kelas dalam sekolah yang sama karena belum ada tahun masuk. Kelas tanpa tingkat dikenali sebagai kelas 7. Nama sekolah manual harus konsisten.

Indeks boardGroups dan pemetaan leaderboardKeys hanya diakses server. Dokumen publik tetap tiga kolom. Jalankan pengisian skor lama di atas setelah layanan baru aktif agar akun lama masuk ke kelompok yang sesuai.
