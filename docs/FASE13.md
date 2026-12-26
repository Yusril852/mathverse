# Creator Shop di Firebase Spark

Buka Creator Shop dari navigasi siswa atau Toko Item di Hub 2D dan 3D. Pilih Coba untuk melihat model tanpa menyimpan. Pakai dan Lepas menyimpan pilihan lintas perangkat. Kostum menggantikan baju dan zirah. Avatar sendiri memakai pilihan ini di Hub dan tiga kerajaan 3D. Profil publik, avatar pemain lain dan papan peringkat tetap memakai tampilan dasar.

- Delapan item gratis tersedia otomatis. Delapan item premium bisa dicoba. Keranjang hanya simulasi selama halaman terbuka. Angka dukungan nol karena belum ada transaksi.
- Katalog lokal dan harga simulasi tidak digunakan untuk penagihan. Sebelum membuka pembayaran, server wajib menentukan harga, ketersediaan, persetujuan dan pengiriman. Tidak ada checkout, Cloud Functions atau perubahan paket.
- Firestore membatasi pembacaan dokumen pribadi ke siswa aktif pemiliknya. Hanya proses tepercaya dapat mengisi daftar ID premium di `inventory/{uid}.items`. Dokumen ini opsional. Klien hanya boleh menyimpan peta slot ke ID yang sah di `outfits/{uid}`. Saat menambah model, perbarui daftar izin di Firestore Rules dan tes terkait.
- Terapkan rules baru bersama aplikasi saat siap rilis. Tidak perlu migrasi. Setiap pemuatan koleksi membaca profil publik, hak milik dan tampilan sekali. Pemeriksaan rules dapat menambah bacaan. Tidak ada listener baru.
