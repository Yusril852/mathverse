# Cloud Functions: DIPARKIR

Folder ini tidak dipanggil oleh frontend dan tidak ikut deploy (`firebase.json` tidak memuat bagian `functions`). Kode di `src/` adalah sisa Fase 2 versi awal (kode aktivasi, akun staf) dan **sudah tidak sesuai** dengan model 2 peran Google Sign-In.

Direncanakan dipakai lagi pada **Fase 14** (QRIS, webhook, validasi pembayaran), yang membutuhkan paket Blaze. Saat itu, tulis ulang sesuai model peran saat itu dan tambahkan kembali bagian `functions` di `firebase.json`.
