# RC1 ? paket dan rollback

Keputusan: GO untuk uji penerimaan di HP fisik; bukan persetujuan deploy atau rilis produksi.

## Cakupan dan verifikasi

- Build pembelajaran normal, Creator Shop dengan 160 aset, pembayaran nonaktif; sandbox pembayaran terpisah.
- Firestore Emulator: dengan RTDB diblokir, siswa fiktif menyelesaikan misi Jelajah Hub; dokumen progressSummaries memuat penyelesaiannya dan misi Kristal Angka tersedia setelah reload.
- RTDB: Hub tetap berjalan sendiri saat koneksi diblokir. Multiplayer tidak tersedia ketika RTDB terputus; pesan inisialisasi ulang emulator pada Strict Mode masih perlu investigasi.
- Tes sebelumnya dan keterbatasan visual: lihat CREATOR-SHOP-ASSET-PILOT.md. Jalur gerbang Hub 3D mengacu pada bukti QA sebelumnya.

## Paket

Arsip sumber git menyertakan kode, aset, konfigurasi Firebase dan rules pilot. Bangun dari commit arsip dengan konfigurasi Firebase tujuan yang telah diverifikasi; jangan memasukkan kunci rahasia ke VITE_*. Build lokal sebelumnya tidak membuktikan konfigurasi proyek target dan bukan paket siap deploy.

## Sebelum deploy (menunggu persetujuan)

1. Identifikasi proyek Firebase dan target Hosting yang disetujui; catat ID dan versi Hosting yang sedang aktif, serta simpan salinan rules Firestore dan RTDB yang aktif. Jangan menebak versi dari branch git.
2. Arsipkan artefak build dan konfigurasi rilis aktif, pastikan akses pemulihan dan kompatibilitas rules lama dengan data yang akan dibuat oleh RC. Jangan menyalin data siswa ke paket uji.
3. Bangun RC dengan environment target, verifikasi pembayaran normal nonaktif dan file GLB di hasil build. Evaluasi rules pilot dan urutan penerapan pada proyek target. Deploy hanya setelah persetujuan eksplisit.
4. Pada HP fisik uji login siswa uji, 3D dan 2D, kontrol sentuh, equip/reload dan satu progres; catat hasil dan kondisi jaringan.

## Rollback (menunggu persetujuan)

1. Hentikan perluasan pilot dan catat gejala serta waktu. Pulihkan versi Hosting yang benar-benar aktif sebelum rilis menggunakan riwayat Hosting target yang dicatat di atas, atau artefak build yang telah diarsipkan.
2. Bandingkan rules aktif dengan rules tersimpan. Pulihkan rules sebelumnya hanya setelah menilai kompatibilitas data dan implikasi privasi; rollback Hosting saja tidak mengembalikan rules atau data.
3. Periksa login, akses sah, penyimpanan progres dan privasi pada target yang disetujui. Pertahankan data siswa; jangan hapus atau menimpa data sebagai langkah rollback.

Tidak ada deploy, perubahan rules produksi, transaksi pembayaran, atau merge main yang dilakukan saat menyiapkan paket ini.
