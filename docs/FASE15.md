# Penyelesaian browser Spark

Buka Dasbor Admin, tab Latihan. Ringkasan mengikuti sesi yang dimuat serta saringan aktif. Gunakan Muat 20 lagi untuk memperluas laporan. CSV dibuka melalui Excel dengan encoding UTF-8. Rekomendasi mengutamakan subbab dengan kesalahan terbanyak. Riwayat dibatasi dua slot per subbab dan tingkat sesuai main, sehingga laporan menggambarkan slot yang tersimpan.

Build produksi menyimpan kerangka dan aset statis. Setelah membuka halaman utama secara daring, gunakan Latihan tanpa internet untuk belajar lokal. Hasil sesi luring tidak disimpan. Jalankan npm run build lalu npm run preview untuk uji service worker pada localhost.

Identitas dapat dikoreksi admin melalui pengelolaan siswa. Untuk penghapusan akun, operator memverifikasi permintaan siswa lewat sekolah, menonaktifkan akun, meninjau retensi, menghapus dokumen privat/publik, submission, ringkasan, inventaris, outfit, entri boardGroups dan leaderboard milik siswa, lalu menghapus akun pada Firebase Authentication. Dokumen dan ekspor sekolah perlu ditangani menurut kebijakan sekolah. Penghapusan otomatis dan peran guru belum tersedia pada paket ini.

Gunakan npm ci, npm run typecheck, npm test, npm run test:rules, npm run lint, npm run format:check dan npm run build. Build produksi memerlukan Firebase Auth, Firestore, RTDB dan Hosting sesuai konfigurasi main. Saat rilis disetujui, uji pada proyek Spark uji, terapkan rules dan empat indeks yang disertakan, kemudian unggah dist ke Hosting. Simpan versi sebelumnya untuk pemulihan.

Branch finishing memakai QA dan revisi jembatan/NPC di commit 88a13d6. Paket Fase 15 dipindahkan per file setelah memastikan enam file tersebut kompatibel. QRIS memakai Payment Link sandbox sesuai Fase 14. Laporan saat ini memakai akses admin yang sudah ada. Akses guru per kelas, alur permintaan privasi dan verifikasi penghapusan menyeluruh masih perlu dilengkapi.
