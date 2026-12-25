# Fase 9 · Langkah 2

Ringkasan privat siswa aktif ada di `progressSummaries/{uid}`. Klien membaca satu dokumen saat memuat misi. Hanya Admin SDK menulisnya. `mastered` berisi ID soal unik dan `quests.completed` menyimpan ID serta waktu selesai dari server. Mesin Langkah 1 menghitung ulang XP, level dan achievement. Belum ada leaderboard atau tampilan XP baru.

Callable `recordProgress` di asia-southeast2 memeriksa UID token, akun siswa aktif, versi bank, kelompok soal dan jawaban. Jawaban mentah dikirim ke server hanya untuk penilaian, tidak disimpan dalam riwayat. Riwayat bertanda `verified: true` ditulis dalam transaksi yang sama dengan ringkasan. Pengiriman ulang dapat menambah riwayat sesi, tetapi XP tetap satu kali per soal. Misi memakai urutan aksi, syarat buka, tujuan dan ID kristal resmi. Checkpoint tidak menentukan XP.

Klien lama masih dapat menulis riwayat tanpa tanda verifikasi dan playerProgress sesuai rules lama. Keduanya tidak memberi XP otomatis. Kunci latihan ada di aplikasi untuk pembahasan lokal. Server tidak membuktikan siapa yang menjawab atau apakah avatar benar-benar bergerak. Otomatisasi jawaban dan aksi valid tetap mungkin. Jangan gunakan XP untuk nilai akademik.

## Uji lokal

Gunakan Node 22 dan Java 21 dari akar proyek.

```sh
npm ci
npm ci --prefix xp-server
npm --prefix xp-server run build
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
npm run test:rules
npx firebase emulators:exec --only firestore --project mathverse-rules-test "node xp-server/integration.mjs"
```

Untuk aplikasi lokal, aktifkan emulator aplikasi sesuai .env.example dan gunakan konfigurasi firebase.xp.json untuk Functions, Firestore dan Auth. Folder functions lama tidak dipakai. Build layanan memerlukan dependensi akar untuk membundel kode bersama. Sebelum merilis klien, aktifkan layanan XP dan rules baru di proyek yang sama. Tanpa layanan, penyimpanan progres baru gagal. Sesi latihan tidak memiliki antrean offline permanen.

## Migrasi dan pemulihan

Gunakan kredensial Admin SDK lokal yang sah, satu UID per proses. Simpan berkas persetujuan di luar repositori. Contoh awal untuk pratinjau

```json
{"projectId":"PROJECT","uid":"UID","quests":[],"mastered":[]}
```

```sh
node xp-server/lib/migrate.js PROJECT UID /path/approval.json
```

Pratinjau membaca riwayat siswa dan melaporkan ID lama. Periksa dengan bukti independen sebelum memasukkan ID lama ke daftar persetujuan. Klaim lama tidak memiliki jawaban asli atau urutan aksi. Bila bukti tidak tersedia, biarkan daftar kosong dan minta siswa mengulang. Untuk misi, sertakan prasyarat yang sudah dikonfirmasi. Ulangi pratinjau dan periksa hasil. Tambahkan --apply hanya saat siap menulis. Proses menggabungkan ID dengan ringkasan terkini secara transaksional. Riwayat terverifikasi versi bank saat ini dipulihkan otomatis. Migrasi tidak mengimpor misi aktif atau checkpoint lama. Tanpa migrasi, akun lama mulai dengan ringkasan kosong dan data lama tetap tersimpan.
