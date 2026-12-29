# MATHVERSE VII · The Lost Nexus

Cerita berjalan di RC1 dengan Seragam Harian. Central Hub memakai tiga misi pengantar yang sudah ada. Jurnal membuka rute belajar apa pun. Monumen menunggu Kristal Angka dan tiga Core sebelum membuka pemulihan.

- The Equation Forge memakai tiga sesi misi Vara, Sigma, dan Delta dengan lima soal per subbab.
- Prism Skylands memakai tiga sesi Arka, Skala, dan Tria. Perbaikan ketiga lokasi tetap memakai efek dunia yang mengikuti hasil latihan.
- Data Discovery Islands memakai enam sesi Riset, Bara, Pia, dan Dara. Dua sesi Riset dan dua sesi Bara berbagi lokasi. Penanda lokasi menyala sesuai hasil masing-masing sesi.
- Monumen memeriksa tiga tahap produksi, konstruksi, dan distribusi. Epilog memberikan gelar serta pin medali pada avatar di Central Hub. Tautan semua kerajaan tetap terbuka.

Kemajuan inti berasal dari ID soal unik dalam ringkasan siswa. Setiap konfigurasi Firestore mengatur akses ke `nexusStories/{uid}` dan hanya mengizinkan tahap berikutnya jika prasyarat dan jawaban cocok. Gelar dan pin diturunkan dari tahap final sehingga percobaan ulang tidak menggandakan hadiah. Penyimpanan ini tidak mengubah XP atau leaderboard dan tidak memerlukan indeks tambahan. Build normal tetap kompatibel dengan Spark dan pembayaran tetap nonaktif. Rilis cerita perlu memakai Hosting bersama konfigurasi rules Firestore yang sesuai dengan target.

## Backlog visual dan penerimaan

- Periksa clipping pin dan koleksi GLB pada semua kombinasi baju, zirah, serta kostum.
- Sesuaikan posisi dan skala halo tiga portal untuk beberapa rasio layar dan kualitas grafis.
- Perluas perayaan Pak Yusril dan animasi monumen menjadi arak-arakan NPC serta lalu lintas kapal.
- Uji layar kecil dan performa di HP fisik. QA browser menggunakan akun dan data sintetis.
