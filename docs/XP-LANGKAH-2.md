# XP Fase 9 di Spark

Panduan server lama telah digantikan oleh [arsitektur Spark](ARCHITECTURE.md) dan [prosedur rilis](LEADERBOARD.md). Jangan menjalankan migrasi maupun backfill di folder server.

Saat belum ada ringkasan, klien membaca misi lama milik siswa dari `playerProgress`. Penyimpanan pertama memakai `progressSummaries`. Riwayat latihan lama tetap tersedia untuk admin tanpa menghabiskan slot Spark. Hanya soal yang dikuasai dalam ringkasan dan soal baru yang dijawab benar yang memberi XP. Dua slot membatasi dokumen riwayat, bukan kesempatan berlatih.
