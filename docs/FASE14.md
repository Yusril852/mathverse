# QRIS sandbox di Creator Shop

Catatan gateway di bawah mendokumentasikan Fase 14. Build pilot memakai simulasi lokal dan tidak menampilkan Payment Link.

Pilih item berbayar, buka Keranjang, lalu coba simulasi lokal. Hasil simulasi hanya berlaku pada keranjang yang sedang terbuka. Alur ini tidak meminta persetujuan wali atau mengirim data siswa.

Untuk menguji gateway resmi, buat Payment Link di dashboard **Midtrans Sandbox**, aktifkan QRIS dan tetapkan nominal sesuai isi keranjang. Isi VITE_QRIS_SANDBOX_LINKS di .env.local kemudian jalankan ulang Vite atau build. Contoh struktur untuk satu item seharga Rp1.500:

    {"head_prism":{"amount":1500,"url":"https://app.sandbox.midtrans.com/payment-links/GANTI_DENGAN_ID"}}

Untuk kombinasi item, urutkan ID alfabetis dan gabungkan dengan tanda +. Merchant mengendalikan harga dan masa berlaku di halaman gateway. Tombol gateway hanya tampil untuk konfigurasi yang cocok. Gunakan simulator resmi untuk membayar QRIS uji pada halaman merchant. Kunci server tidak diperlukan di browser. Status gateway dilihat di halaman merchant dan dashboard sandbox. Proses ini tidak memberikan item atau XP. Firestore rules dan indeks sama dengan ZIP Fase 13.
