# Estafet MATHVERSE VII · The Lost Nexus

## Mulai di sini

Gunakan `release/mathverse-vii-final-candidate`. Build yang diuji berasal dari `5fd6f05`. Commit dokumentasi sesudahnya memuat bukti, tanpa perubahan runtime. Baca [laporan penerimaan](FINAL-CANDIDATE-REPORT.md) untuk matriks, uji HP, dan urutan pemulihan. Hosting terakhir yang diperiksa masih `ccb1e65`. Belum ada persetujuan merge atau deploy.

- Pertahankan Firebase Spark, `firebase.json`, `pilot/firestore.rules`, `firestore.indexes.json` dan `database.rules.json`. Rules Firestore di akar hanya untuk jalur pengujian lama. Biarkan `functions/`, `xp-server/` dan `firebase.xp.json` sebagai arsip.
- Gunakan akun sintetis dan satu Master Admin terverifikasi di emulator. Pertahankan undangan satu kali, batas akses kelas, nama samaran dan isolasi UID. Jangan impor data sekolah ke fixture, log, atau tangkapan layar.
- Pertahankan ID dan versi bank, bobot XP serta prasyarat. Mesin murni di `src/learning/progression/` menangani hadiah. XP hanya untuk permainan. Perubahan materi perlu pemeriksaan kunci, pembahasan, diagram, uji replay dan rules.
- Pertahankan toko pilot gratis atau item yang telah dimiliki. [Catatan QA pembayaran](../payments/FINISHING.md) mendokumentasikan bukti Sandbox dan penutupan endpoint. Jangan nyalakan mode pembayaran untuk build sekolah.

## Uji lokal terisolasi

Pasang dependensi dengan `npm ci`. Jalankan `npm run emulators:candidate` di terminal pertama. Gunakan PowerShell baru untuk terminal kedua.

```powershell
$env:VITE_USE_FIREBASE_EMULATORS = "true"
$env:VITE_CANDIDATE_PORTS = "true"
$env:VITE_PAYMENTS_SANDBOX = "false"
npm run dev -- --host 127.0.0.1 --port 15372 --strictPort
```

Proyek demo `demo-mathverse-payments` memakai Auth 19199, Firestore 18180 dan RTDB 19100. Konfigurasi sementara dihasilkan oleh `scripts/emulator-config.mjs`. `npm run test:rules` memakai offset berbeda. Mulai terminal bersih untuk build. Gunakan `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:rules`, `node scripts/audit-glb.mjs` dan `npm run build` sesuai cakupan perubahan. Jangan menjalankan pengujian akun terhadap paket Hosting yang menunjuk proyek nyata.

## Riwayat keputusan

[Fondasi sampai fase 10](https://github.com/Yusril852/mathverse/blob/ccb1e65458f8fbd8485dc75b533b2baa282ada8a/docs/HANDOFF.md) juga tersedia melalui `git show ccb1e65:docs/HANDOFF.md`. Lanjutkan dengan [fase 11](REVIEW_SOAL_FASE11.md), [fase 12](REVIEW_SOAL_FASE12.md), [fase 13](FASE13.md), [fase 14](FASE14.md), [fase 15](FASE15.md), [pilot](PILOT-VERIFIKASI.md), [RC1](RC1-RELEASE-ROLLBACK.md), [kosmetik](CREATOR-SHOP-ASSET-PILOT.md) dan [Nexus](THE-LOST-NEXUS.md). Gunakan [status terkini](STATUS.md) untuk keputusan rilis. Perbarui estafet ini bila baseline atau prosedur berubah.
