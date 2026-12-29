# Verifikasi lokal pilot Mathverse VII

## Inspeksi Firebase live dari PowerShell

Jalankan dari root checkout yang berisi skrip ini dan commit `7cf342b`. Skrip menggunakan sesi login lokal dari `firebase-tools` yang terpasang di repo. Jika commit belum ada di laptop, ambil objek Git dengan `git fetch origin finishing/mathverse-vii`. Jika dependensi belum terpasang, jalankan `npm.cmd ci`.

Jika tiga file kandidat sudah diambil langsung dari commit tersebut, gunakan `--candidate-dir <folder>`. Folder harus berisi `firestore.rules`, `database.rules.json`, dan `firestore.indexes.json`. Skrip memeriksa SHA-256 setiap file sebelum membaca Firebase.

```powershell
$pilotReport = Join-Path $env:TEMP 'mathverse-firebase-live-report.json'
node .\scripts\verify-firebase-live.cjs | Tee-Object -FilePath $pilotReport
$pilotAuditExit = $LASTEXITCODE
```

Tempel hanya JSON dari `Get-Content -LiteralPath $pilotReport -Raw`. Ringkasan berisi hasil per pemeriksaan, hash rules, metadata indeks, dan ID Hosting. Stderr menunjukkan folder sementara tempat menyimpan rules live, rules kandidat, dan unified diff bila berbeda. Isi folder itu untuk peninjauan di laptop. Skrip hanya membaca metadata berikut dari Firebase dengan GET. [Rules API](https://firebase.google.com/docs/reference/rules/rest), [RTDB Rules via REST](https://firebase.google.com/docs/database/rest/app-management), [Firestore Indexes API](https://cloud.google.com/firestore/docs/reference/rest/v1/projects.databases.collectionGroups.indexes/list), [Hosting Channels API](https://firebase.google.com/docs/reference/hosting/rest/v1beta1/sites.channels).

- Firestore `(default)`. Skrip mengikuti ruleset dari release bernama `cloud.firestore/(default)` dan mencoba nama lama `cloud.firestore` saat API mengembalikan 404. Perbandingan terhadap kandidat dan `pilot/firestore.rules` menyeragamkan akhir baris LF dan menambahkan satu newline akhir bila perlu.
- RTDB regional `asia-southeast1`. Skrip membaca `/.settings/rules.json`. Diff mengurutkan kunci JSON sehingga perubahan format tidak terlihat sebagai perubahan rules. Hash live dihitung dari dokumen JSON yang disimpan oleh skrip. Hash kandidat dari byte di Git.
- Composite index Firestore untuk `(default)`. `all` berisi setiap halaman dan status setiap indeks. `leaderboard` memeriksa empat definisi kandidat. `extraLivePreserve` berisi indeks live tambahan untuk dipertahankan. Tinjau daftar itu sebelum perubahan indeks.
- Hosting `live`. `expectedVersion` adalah `801302028bea67be` dari `88a13d6`. `versionId` berasal dari release channel saat inspeksi. Pembacaan versi terpisah memeriksa apakah versi sebelumnya `ec25f1da84f5d4e4` masih berstatus `FINALIZED`.

Kode keluar `0` berarti rules live cocok dengan kandidat, versi aktif Hosting cocok, versi Hosting sebelumnya masih final, dan keempat indeks leaderboard siap. Kode `2` berarti ada perbedaan atau komponen belum siap. Kode `1` berarti ada pembacaan yang gagal. Hasil perbandingan varian pilot tercatat terpisah di `firestoreRules.pilot`.

### Kompatibilitas skrip Hosting lama

Salinan `Mathverse-Hosting-88a13d6.cjs` tidak tersedia di checkout ini. Kedua perbaikannya tersedia sebagai helper. Jika skrip lama ada di root repo, gunakan fungsi berikut pada bagian pembacaan release dan enumerasi asetnya.

```js
const { hostingVersionId, walkAssetFiles } = require("./scripts/verify-firebase-live.cjs");

const versionId = hostingVersionId(release.version?.name);
if (!versionId) throw new Error("Format version.name Hosting tidak dikenal.");

const assetFiles = [...walkAssetFiles(path.join("dist", "assets"))];
// Gunakan assetFiles pada loop yang membaca atau menghitung hash file.
```

Fungsi menerima `sites/mathverse-vii/versions/…` dan `projects/mathverse-vii/sites/mathverse-vii/versions/…`. Cek enumerasi lokal dengan `node .\scripts\verify-firebase-live.cjs --assets`.

## Rules privasi pilot

Varian aktif untuk rilis ada di [pilot/firestore.rules](../pilot/firestore.rules), dirujuk langsung oleh [firebase.json](../firebase.json). Dasarnya adalah rules kandidat SHA-256 `caa3f3635d15011e30760f8099d084261ce3af88381337053934f962e5c67cb8`. `npm.cmd run test:rules` menjalankan pengujian undangan, privasi, dan regresi fitur lama pada rules rilis dengan data sintetis.

Varian pilot menolak delete dari Master Admin pada semua jalur purge siswa. Ia juga menolak pembuatan dan perubahan `privacyDeletions/{uid}`, termasuk batch yang menonaktifkan siswa sekaligus membuat penanda. Admin tetap dapat melakukan penonaktifan biasa. Penanda yang sudah ada tetap bisa dibaca admin dan masih mengunci akun terkait. Di kandidat, tombol mutasi privasi dibatasi ke emulator dengan ID proyek berawalan `demo-`. Rules pilot menegakkan batas izin di Firestore.

### Roster historis

Pada kandidat `7cf342b`, blok `match /schoolRosters/{schoolId}` di sekitar baris 146 memberi `allow read: if isSignedIn();`. Itu mengizinkan `get` dan `list` atas setiap dokumen, termasuk roster historis dan sesi Auth anonim bila tersedia. Pemeriksaan login berlaku tanpa cek sekolah, kelas, tahun ajaran, atau status siswa. Satu dokumen berisi peta nama untuk seluruh kelas.

- [Layanan roster](../src/services/roster.ts#L7) membaca dokumen sekolah tetap, `schoolRosters/smpn3kaliwungu`. [Onboarding](../src/pages/OnboardingPage.tsx#L27) memuat seluruh dokumen lalu memilih nama kelas di browser. Bila rules menolak pembacaan, UI beralih ke input nama manual dan menetapkan `isUnlistedName: true` untuk SMPN 3.
- [Halaman admin](../src/pages/admin/AdminPage.tsx#L28) membaca roster untuk ringkasan kapasitas kelas dan impor roster. Dengan varian pilot, Master Admin terverifikasi tetap bisa membaca, membuat, dan memperbarui roster. Penghapusan dokumen roster juga diblokir. Nama input manual bisa masuk antrean koreksi admin, sehingga angka nama di luar daftar dapat bertambah.

Onboarding pilot langsung membuka input nama manual. Aplikasi siswa tidak mengambil roster.

### Undangan dan verifikasi identitas

1. Master Admin mencocokkan identitas dengan catatan sekolah dan mencari akun lama di tab **Siswa**, termasuk dengan alamat email lama bila diketahui. Bila profil yang sah sudah ada, gunakan akun tersebut. Akun lama yang sudah menyelesaikan onboarding tidak memerlukan undangan.
2. Untuk siswa baru, di tab **Undangan** masukkan ID siswa yang stabil dari catatan sekolah dan email akun Google yang telah disetujui. Email pribadi diperbolehkan. Gunakan ID yang sama untuk orang yang sama. Firestore mencegah penerbitan ulang untuk ID atau email yang sama. Periksa kembali keduanya sebelum menerbitkan karena data undangan yang sudah terbit tidak dapat ditimpa dari dasbor.
3. Siswa masuk dengan akun beremail terverifikasi itu dan mengisi identitas secara manual. Klaim undangan, pembuatan profil privat, dan pembuatan profil publik harus berhasil dalam satu batch. Siswa dapat membaca undangannya sendiri berdasarkan email terverifikasi. Daftar undangan dan registri ID siswa tidak dapat dibaca oleh siswa.
4. Di tab **Siswa → Perlu Dicek**, cocokkan profil dengan catatan sekolah. Pencocokan nama hanya membantu triase. Untuk dua akun yang terkonfirmasi milik orang yang sama, pertahankan akun yang sah bersama operator sekolah, simpan koreksi identitas pada akun tersebut, dan nonaktifkan akun ganda. Riwayat akun ganda tetap tersimpan. Kesalahan email undangan yang sudah diterbitkan perlu ditangani sebagai koreksi operasional sebelum siswa bersangkutan ikut pilot.

### Rollback Hosting

Target rollback pertama adalah `801302028bea67be` dari `88a13d6`. Pertahankan rules Firestore pilot saat rollback Hosting. Uji browser dengan sumber `88a13d6` dan emulator memastikan siswa lama yang profilnya aktif dan lengkap bisa masuk serta roster tetap privat. Batch onboarding klien lama tidak menyertakan klaim undangan, sehingga rules menolak pendaftaran baru tanpa menghabiskan undangan. Jeda onboarding saat rollback dan lanjutkan dengan build yang mendukung undangan. `ec25f1da84f5d4e4` masih tersedia menurut inspeksi live. Revisi sumbernya belum teridentifikasi dan kompatibilitasnya belum teruji.

## Batas pilot

Paket **Spark** sudah dikonfirmasi oleh pemilik di Firebase Console. Checkout pilot hanya menjalankan simulasi lokal dan build pilot tidak membaca `VITE_QRIS_SANDBOX_LINKS`. Rencana QRIS uang asli ditunda hingga pilot selesai.
