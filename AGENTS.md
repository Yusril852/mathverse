# Mathverse VII

**100% Firebase Spark sampai akhir proyek.** Semua fase wajib berjalan tanpa akun penagihan. Dilarang menambahkan Cloud Functions, Cloud Build, Artifact Registry, atau layanan lain yang memerlukan Blaze.

- Gunakan Firebase Authentication, Firestore, Realtime Database dan Hosting dalam kuota Spark. Rancang pembacaan dan listener dengan memperhatikan kuota.
- Pertahankan `functions/`, `xp-server/` dan `firebase.xp.json` sebagai arsip. Jangan hubungkan ke klien, build, emulator utama atau deployment. Gunakan `firebase.json`.
- Gunakan mesin murni di `src/learning/progression/`. Sinkronkan ID soal, bobot XP, misi, indeks dan pengujian rules bila konten berubah. XP hanya untuk permainan.
- Jalankan `npm run typecheck`, `npm test`, `npm run build` dan `npm run test:rules` untuk perubahan alur data. Jangan gunakan data produksi untuk tes.
