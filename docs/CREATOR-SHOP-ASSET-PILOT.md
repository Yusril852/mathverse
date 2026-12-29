# Creator Shop: catatan pilot aset

- 160 model GLB terdaftar dari lima tema, masing-masing mencakup delapan slot. Struktur GLB diperiksa secara otomatis; pemeriksaan ini tidak menggantikan pengamatan visual di browser.
- Item impor gratis selama pilot karena sumber tidak menyertakan harga. Pembayaran pada shop dinonaktifkan.
- Skala dan titik pasang disesuaikan secara umum. Periksa clipping, orientasi, animasi sepatu dan efek, serta ukuran setiap item secara visual setelah pilot; beberapa model mungkin membutuhkan penyesuaian individual.
- Integrasi dengan branch finishing dan Cloudflare memerlukan penyelesaian konflik serta pengujian ulang. Jangan aktifkan pembayaran tanpa persetujuan.

## Smoke emulator RC1

- Aset Iket Penabuh dipakai dan tetap terpasang setelah reload.
- Mode 2D: misi Selamat Datang selesai dan misi berikutnya tersedia setelah reload. Dialog tiga gerbang terbuka; kunjungan dunia belum diuji.
- Kontrol sentuh muncul; gerak dan aksi belum diverifikasi.
- Lihat pilot-evidence/gameplay-rc1.png. Clipping dan animasi per item tetap backlog.
- Emulator RTDB mencatat kesalahan inisialisasi ulang pada React Strict Mode; Hub tetap terbuka. Investigasi kehadiran diperlukan.

## Pemeriksaan lanjutan RC1

- Ketiga gerbang dibuka melalui Hub 2D; masing-masing dunia 3D dimuat dan kembali ke Hub melalui peta. Jalur interaksi gerbang dari Hub 3D sendiri belum diuji.
- Dalam emulasi sentuh, tombol Aksi membuka dialog dan joystick memindahkan koordinat dari (0, 0, 8) ke (0, 0, 2.92).
- Ketika koneksi RTDB diblokir, Hub 3D tetap dirender dan avatar dapat bergerak. Firestore dan Auth tetap memakai emulator; progres offline RTDB tidak diuji ulang. Kehadiran multiplayer tidak tersedia saat RTDB terputus. Pesan inisialisasi emulator berulang di Strict Mode tetap perlu investigasi untuk multiplayer.
- Bukti world-algebra.png, world-geometry.png, world-statistics.png dan touch-offline.png tersedia di pilot-evidence.
