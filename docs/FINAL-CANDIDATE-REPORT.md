# MATHVERSE VII · The Lost Nexus

**Kandidat pilot pembelajaran tertutup, 1 Januari 2027 WIB.** Siap diperiksa pemilik. Tidak ada P0 terbuka dalam cakupan yang diuji. Tahan merge dan deploy sampai checklist HP selesai dan pemilik menyetujui SHA rilis. Pembelian pilot tetap mati. Tidak ada penulisan ke data produksi, perubahan webhook, atau transaksi baru.

| Acuan | Nilai |
| --- | --- |
| Repositori dan branch | [Yusril852/mathverse](https://github.com/Yusril852/mathverse/tree/release/mathverse-vii-final-candidate) · `release/mathverse-vii-final-candidate` |
| Sumber build | `5fd6f059a49375543df07785c288962ebccfdd23`. Commit sesudahnya hanya memuat dokumentasi dan bukti. SHA tip disimpan pada manifes serah terima. |
| Main saat audit | `30c6841fa889a9c0e4929ffb0f1c05ed93f5e37e`, tertinggal 37 commit dari Nexus sebelum pekerjaan ini |
| Baseline dan rollback | `feature/the-lost-nexus` di `ccb1e65458f8fbd8485dc75b533b2baa282ada8a` |
| Bukti | [Cuplikan tes](candidate-evidence/results.txt) · [Halaman awal](candidate-evidence/landing.png) · [Epilog setelah reload](candidate-evidence/epilogue.png) · [Perbandingan terhadap main](https://github.com/Yusril852/mathverse/compare/main...release/mathverse-vii-final-candidate) |

## Perubahan yang diterima untuk pengujian

**Materi, `c7dcdce`.** Memperjelas pengali skala dan perbandingan proyeksi, persentase dan acuan tabel dalam soal data, serta urutan sisi pada konstruksi finale. [Review geometri](REVIEW_SOAL_FASE11.md) dan [review statistika](REVIEW_SOAL_FASE12.md) diperbarui. Tidak ada penggantian bank, ID, versi, kunci, bobot XP, atau reset progres.

**Dunia dan stabilitas, `e2b4fff`.** Seragam Harian, peta dan urutan cerita dipertahankan. Gerak pemain, respons NPC, cahaya, partikel restorasi, petunjuk quest dan navigasi sentuh diperhalus. [Hub 2D](candidate-evidence/hub-light.png) memberi jalur langsung ke materi yang sama dengan [Hub 3D](candidate-evidence/hub3d.png). Empat lokasi Statistika menghitung enam sesi dengan target 10, 10, 5 dan 5 soal. [Lihat progres](candidate-evidence/map2.png).

| Dunia | Musik asli yang dibuat dengan Sound | Bukti visual |
| --- | --- | --- |
| Central Hub | `hub.mp3`, orkestra hangat dan megah | [Kontrol suara](candidate-evidence/mix.png) |
| The Equation Forge | `forge.mp3`, ritme mekanis dan industrial | [Aljabar](candidate-evidence/desktop-Aljabar.png) |
| Prism Skylands | `sky.mp3`, kristal dan fantasi ringan | [Geometri](candidate-evidence/desktop-Geometri.png) |
| Data Discovery Islands | `islands.mp3`, perkusi tropis dan ekspedisi | [Statistika](candidate-evidence/desktop-Statistika.png) |

Empat loop stereo sekitar 31 detik, 32 kHz, 96 kbps, total 1.493.172 byte. Web Audio menunggu interaksi, memuat musik per dunia, membatalkan permintaan lama, melakukan crossfade, dan menangguhkan audio ketika tab tersembunyi. Suasana tiap dunia dan efek langkah, portal, NPC, jawaban, quest, kenaikan level, equip dan pemulihan disintesis. Isyarat finale dipertahankan. Tiga volume dan mute tersimpan di perangkat. Kegagalan audio tidak mengunci materi.

Koneksi RTDB memakai inisialisasi tunggal, pembatalan saat keluar, pembersihan presence dan penghentian kiriman posisi ketika offline. Firestore dapat berjalan mandiri. Status simpan mengikuti konfirmasi server dan latihan menawarkan [coba simpan lagi](candidate-evidence/offline.png). Profil lama dengan `avatarConfig: null` kembali memakai tampilan bawaan. Seragam dan alas kaki tetap tersedia jika model gagal. Preview menghindari render terus-menerus ketika diam dan pemuatan ulang model saat diputar.

**Paket, `5fd6f05`.** Halaman awal kini menunjukkan tiga kerajaan yang tersedia beserta jalur undangan. Cache shell diperbarui ke `mathverse-shell-nexus-1`. Regresi penuh dijalankan pada `e2b4fff`. Setelah perubahan terbatas ini, build, audit GLB, alur cerita lengkap dan pemeriksaan shell offline dijalankan kembali.

## Bukti akademik dan batas penggunaan

Pemetaan semester 2 mengikuti [spesifikasi proyek](MASTER_SPEC.md) dan bank lokal. CP ditetapkan per fase. Urutan semester perlu dicocokkan guru dengan ATP sekolah. [Pengertian CP dari Kemendikdasmen](https://pusatinformasi.rumahpendidikan.kemendikdasmen.go.id/hc/id/articles/52513313951257-Pengertian-Capaian-Pembelajaran-CP) dan [Panduan Matematika](https://repositori.kemendikdasmen.go.id/33608/1/5.%20Final%20Panduan%20Mata%20Pelajaran%20Matematika_12_09_2025_Revisi%203.pdf).

| Jalur | Subbab dan pemeriksaan | Bank | Misi cerita |
| --- | --- | ---: | ---: |
| Aljabar | Unsur, operasi, pemodelan. Bentuk ekuivalen dan arti variabel. | 225 | 3 × 5 |
| Geometri | Sudut, kesebangunan, segitiga. Pasangan sisi, skala, panjang dan satuan. | 225 | 3 × 5 |
| Statistika | Investigasi, jenis data, diagram data, batang, lingkaran, pemilihan diagram. Total, proporsi dan label. | 450 | 6 × 5 |

- 12 subbab × 3 tingkat × 25 soal. [Uji referensi](../src/learning/questionBank/candidate.test.ts) memeriksa 855 kunci varian, melengkapi 45 soal dasar aljabar. Pemeriksaan pembahasan dan diagram mencakup struktur dan sampel konteks. Belum ada penelaahan pedagogis mandiri oleh guru atas semua butir.
- Simulasi 180 sesi, serialisasi, pemuatan kembali dan replay menghasilkan 900 ID unik, 9.000 XP latihan, medali terbuka dan tiga Core. Sesi ganda tidak menambah hadiah. Dua subbab Statistika yang berbagi lokasi tidak boleh terlewat. [Contoh latihan](candidate-evidence/latihan0.png).
- Alur browser menyelesaikan tiga quest pengantar, mendapat Kristal Angka dan 60 XP, lalu 60 soal misi bernilai 300 XP. Monumen menunggu ketiga Core. Produksi memberi 8 paket, konstruksi 16 dan 20 satuan, distribusi 10, 6 dan 4 sesuai diagram. Epilog Guardian, pin dan akses kerajaan tersedia setelah reload. XP adalah penghargaan permainan, bukan nilai rapor.

## Matriks QA

Chrome headless dengan SwiftShader, emulator Firebase lokal dan akun sintetis. Lebar sentuh 360–390 px, pemeriksaan tambahan 320 px dan desktop 1120 px. Screenshot berasal dari beberapa tahap penerimaan. Hasil berikut tidak mengukur FPS perangkat fisik.

| Pemeriksaan | Status | Bukti dan cakupan |
| --- | --- | --- |
| Instalasi, typecheck, lint, build | PASS | `npm ci --offline`, TypeScript, Vite. ESLint 0 galat dan 2 peringatan ref lama di `SandboxShop.tsx` baris 157 dan 169. |
| Regresi aplikasi | PASS | `npm test`, 68 berkas, 346 tes dalam 30,50 detik. |
| Rules dan privasi | PASS | `npm run test:rules`, 62 tes dalam 42,97 detik. 44 umum, 9 pilot, 7 RTDB, 2 Nexus. Uji negatif menghasilkan penolakan dan sebagian pesan evaluasi emulator. Tidak ada rules dilonggarkan. |
| Kontrol akses | PASS | Master Admin tunggal, klaim undangan bersamaan, batas roster dan UID, akses anonim, larangan tulis entitlement, prasyarat dan replay. Siswa tidak masuk admin. |
| Misi 2D dan finale | PASS | Alur penuh saat RTDB diblokir, 12 misi, 3 Core, 60 ID dan 360 XP setelah reload. |
| Portal 3D dan navigasi | PASS | Ketiga kerajaan, joystick, NPC sentuh, tombol E dari posisi uji dekat gerbang dan kembali ke 2D. Penyelesaian 60 soal diuji lewat alur bersama di 2D. |
| Multiplayer | PASS | Dua klien bersamaan. Node hilang saat menutup tab atau beralih 2D, muncul kembali saat kembali ke 3D. Strict Mode tidak menggandakan inisialisasi pada uji ini. |
| Remedial dan admin | FAIL awal → PASS | Profil lama bernilai null memicu layar kosong. Setelah perbaikan dan uji regresi, siswa menyelesaikan remedial dari 4/5 menjadi 5/5 dan admin membaca hasil. |
| Jaringan dan autentikasi | PASS | Salah satu jawaban salah, putus jaringan saat menyimpan, coba ulang menyimpan 4 ID. Login gagal atau dibatalkan tetap tertutup dan dapat dicoba lagi. |
| Paket offline | PASS | Server lokal untuk `dist`, cache shell terpasang, reload tanpa jaringan, 12 subbab dan mulai latihan bebas. Latihan tamu tidak memberikan XP atau menyimpan hasil. Jangan tutup hasil akun yang belum mendapat konfirmasi simpan. |
| Audio dan aksesibilitas | PASS | Empat trek diperiksa, mute bertahan setelah reload, Escape, gerak terbatas, MP3 diblokir tanpa menghentikan latihan. |
| Model dan katalog | PASS | `node scripts/audit-glb.mjs`, 160/160. GLB gagal tetap menampilkan avatar. Iket Penabuh bertahan setelah reload. Tidak ada checkout di jalur pilot. |
| HP kelas menengah/bawah, Google nyata, uji panjang satu kelas | NOT RUN | Emulasi tidak mencakup kebijakan audio OS, termal, RAM atau kuota pada beban kelas penuh. |
| Validasi guru dan semua kombinasi pakaian | NOT RUN | Pemeriksaan otomatis dan sampling tercakup. Persetujuan kurikulum sekolah dan penilaian visual menyeluruh belum dilakukan. |
| Merchant Sandbox | PASS historis | Acuan QA di bawah. Tidak diulang. |
| Settlement pertama build terbaru | NOT RUN | Perlu sesi Sandbox baru dengan persetujuan terpisah. |
| Produksi, termasuk transaksi riil | NOT RUN | Di luar izin. Pembayaran produksi NO-GO. |

## Aset dan backlog

[Preview sepuluh kombinasi kritis](candidate-evidence/glb.png) mencakup gamelan, mikrokosmos, rasi-bintang, samudrav2 dan sekolahv2. Dua pose per tema memakai tampak depan baju dengan zirah dan posisi berjalan miring dengan kostum. Audit memeriksa hubungan katalog dan file, 5 tema × 8 slot × 4 varian, header, buffer gambar tertanam, geometri, ukuran serta pasangan sepatu. Dekode tekstur browser dan pemeriksaan pemasangan, orientasi, skala dan clipping dilakukan pada sampel.

- **P2** Sesuaikan dudukan beberapa topi gamelan dan sekolahv2, pin yang tertutup zirah, serta properti rasi-bintang yang dapat menutupi wajah saat berjalan. Item tetap bisa dipakai.
- **P2** Tinjau kedalaman soal penalaran C4 Statistika dan variasi pembahasan dengan guru. Pertahankan ID saat memperbaiki redaksi. Amati memori dan kuota ketika pilot diperluas.
- **P3** Rapikan dua peringatan cleanup React di QA Sandbox dan tambah cakupan pose pada preview.
- **Laporan siswa** Buka Beranda Siswa → **Laporkan masalah ke guru**. Sampaikan versi, dunia, mode, langkah dan hasil lewat saluran sekolah. Hindari nama, email, sandi, kode undangan dan foto data teman. Guru menyamarkan bukti dan meneruskan masalah akses, data hilang, privasi atau transaksi sebagai P0. Hentikan perluasan pilot jika P0 ditemukan.

## Integrasi pembayaran

Acuan [bukti merchant](../payments/FINISHING.md) dan sumber `payments/` tetap sama dengan `935000d`. Audit mencakup katalog, penetapan harga di server, verifikasi signature dan status Midtrans, duplikat order, pemberian serta pencabutan hak di D1, pemeriksaan equip dan fallback Worker offline. Bukti historis QRIS Sandbox, webhook autentik, retry, refund dan avatar menunjukkan satu entitlement Zirah Berlian settled dan nol untuk Jaket Aurora refunded. Uji offline memakai fixture. Endpoint QA terakhir dicatat sudah ditutup.

Build sekolah hanya menyajikan item gratis atau dimiliki. Komponen toko bersama masih memuat teks QA. Mode build normal dan flag Sandbox mati menutup jalur checkout. Tidak ada perubahan Worker, D1, webhook merchant atau checkout baru. Angka CPU 2 ms berasal dari korelasi historis satu webhook. Pengukuran settlement pertama terbaru tetap **NOT RUN**. Sebelum rilis pembayaran terpisah, ukur settlement awal terpisah dari pending, replay dan refund. Catat p50, p95, maksimum dan `exceededCpu` ketika sampel memadai. Wajib ada persetujuan wali terverifikasi, pembatasan belanja di server, perlindungan data anak, proses sengketa dan refund yang jelas, serta persetujuan pemilik khusus transaksi.

## Audit dan konsolidasi

Delapan head origin saat audit awal berada dalam riwayat Nexus. Selain main dan Nexus, cabang itu meliputi `feature/creator-shop-assets` (62e6546), `feature/phase14-cloudflare` (935000d), `finishing/mathverse-vii` (716cfba), `release/hosting-hub-npc-avatar` (88a13d6), `release/mathverse-vii-rc1` (42a289d) dan `release/qa-mode-hosting` (30e7d3b). Tidak diperlukan merge untuk mengambil fitur. Satu commit lokal di luar garis itu, `merge/fase12-spark` (a6259b1), adalah snapshot lama dengan perubahan arsip xp-server. Implementasi fase 12 Spark sudah masuk melalui `009c6c8`. Snapshot tersebut dibiarkan terpisah.

- Worktree Nexus detached, payments dan RC1 bersih saat diperiksa. Worktree `mathverse-vii` memuat file pilot lokal tidak terlacak, termasuk dokumentasi, skrip, rules dan tes. Salinan `.finishing-pilot` memiliki perubahan Shop dan alat QA lokal. Filter gratis atau dimiliki diadaptasi tanpa menimpa file lokal. Salinan bersarang `mathverse-hub-release` dan `phase/mathverse-qa-release` bersih. Tidak ditemukan konflik yang membutuhkan resolusi pada candidate.
- Worktree baru `mathverse-final` berasal dari `ccb1e65`. Graphify dijalankan di salinan sumber awal terpisah, 260 file, 1.470 simpul, 3.314 relasi dan 80 komunitas. Pencarian teks dan pembacaan langsung melengkapi 27 file tanpa simbol. Instruksi lama di HANDOFF dan STATUS kini dirujuk sebagai arsip di Git.
- [Cara uji lokal](HANDOFF.md) memisahkan emulator browser dan rules. Firestore dan RTDB untuk tes rules memakai port 19180 dan 20100. Firebase Spark dipertahankan tanpa Cloud Functions atau layanan Blaze.

## Satu checklist penerimaan HP untuk pemilik

Gunakan satu HP kelas menengah atau bawah dan akun undangan sintetis di lingkungan terisolasi. Untuk Android melalui USB, jalankan lingkungan di [HANDOFF](HANDOFF.md), teruskan tiap port 15372, 19199, 18180 dan 19100 dengan `adb reverse tcp:PORT tcp:PORT` memakai nomor yang sesuai. Buka `http://127.0.0.1:15372` di Chrome. Gunakan emulator Auth dan undangan uji. Jangan memakai akun siswa. Login Google nyata tetap memerlukan lingkungan uji yang diizinkan terpisah.

- [ ] Catat model, OS, browser dan SHA. Masuk, periksa tampilan potret, putar layar, gerakkan joystick, bicara ke NPC dan pindah ke 2D.
- [ ] Buka tiga portal, dengarkan perubahan musik, atur volume, kunci layar, kembali dan cek mute setelah reload. Amati panas, jeda, layar kosong atau tab tertutup.
- [ ] Selesaikan satu sesi. Putuskan koneksi ke emulator Firestore saat menyimpan, sambungkan kembali, pilih coba simpan lagi, lalu reload. Pastikan ID, XP dan progres bertambah satu kali.
- [ ] Pasang item gratis, cek setelah reload dan pastikan tidak ada tombol beli. Catat PASS atau FAIL tiap langkah. Laporkan P0 sebelum memberikan konfirmasi rilis.

## Paket, merge, deploy dan rollback

Berkas di folder serah terima memuat `dist/` dan salinan konfigurasi yang dilacak Git. Gunakan berkas terpisah untuk tiap versi. Cocokkan SHA-256 dengan `SHA256SUMS.txt`. Jangan mencampur dua folder `dist`.

| Paket | SHA-256 ZIP |
| --- | --- |
| `hosting-5fd6f05.zip` | `23F79AD8D204BF31EC1AD76E40D826889C531140B0BB7A9E085BD5A13D0461A8` |
| `rollback-ccb1e65.zip` | `044C4A99833872900D2B1DC0A4CE0EBB1F77389C88A9A1A4FAB4F555BE143715` |

Paket candidate menggunakan build biasa `npm run build`, konfigurasi web publik proyek `mathverse-vii`, `VITE_BUILD_VERSION=5fd6f05`, emulator dan Sandbox mati. Ada 184 file dist sebesar 9.094.738 byte sebelum kompresi. SHA-256 `assets/index-MNf9IroO.js` adalah `5D4B506FCA67AFECC4708D9FC744D1F8E2FD6623411F687A7F154287BB1EF46C`.

Pembacaan publik [Hosting](https://mathverse-vii.web.app) menunjukkan `assets/index-BG4AWsoZ.js` dengan SHA-256 `ADA3C3E5324FE1BD95DC938CAF44121FD7EF333D703B4FD2B3CC1C19DFB55786`, sama dengan salinan rollback. Perbandingan ini hanya membuktikan kecocokan bundel utama. Rules dan indeks Git identik dengan Nexus. Konfigurasi aktif di server belum dibaca.

**Langkah berikut hanya setelah persetujuan pemilik.**

1. Ambil ulang refs. Bandingkan SHA candidate dengan manifes dan `main` dengan baseline. Tinjau `diff-main.txt` dan `diff-main.patch` yang mencakup seluruh selisih dari main. Jika riwayat tetap linear, gunakan fast-forward sesuai proteksi branch. Jika ada divergensi atau perubahan runtime, selesaikan review dan uji ulang bagian terdampak sebelum rilis.
2. Pastikan target `mathverse-vii` dan simpan ID versi Hosting yang sedang aktif serta salinan rules dan indeks aktif. Periksa kompatibilitas dua versi dan kuota Spark. Gunakan `firebase.json` dengan SPA rewrite ke `index.html`, `pilot/firestore.rules`, `database.rules.json` dan `firestore.indexes.json`. Jangan gunakan rules Firestore akar atau konfigurasi XP arsip.
3. Jika konfigurasi aktif sudah cocok, lewati deploy rules dan indeks. Jika ada selisih tak terduga, hentikan dan tinjau. Untuk penambahan indeks yang disetujui jalankan `firebase deploy --project mathverse-vii --config firebase.json --only firestore:indexes` tanpa menghapus indeks aktif. Tunggu siap. Hanya jika diperlukan dan lolos review, jalankan `firebase deploy --project mathverse-vii --config firebase.json --only firestore:rules,database`.
4. Dari paket terverifikasi jalankan `firebase deploy --project mathverse-vii --config firebase.json --only hosting`. Periksa HTML, hash JS, aset audio, versi cache dan halaman tamu. Jangan menjalankan tes penulisan terhadap data siswa. Tidak ada langkah deployment Worker atau migrasi data.
5. Jika akses, privasi, simpan progres atau navigasi inti gagal, hentikan rollout. Kembalikan versi Hosting sebelumnya dari konsol Firebase atau gunakan paket rollback dengan perintah Hosting saja. Verifikasi bundel lama dan reload klien setelah pembaruan service worker. Rollback Hosting tidak memulihkan rules. Bila rules ikut berubah, pulihkan salinan aktif terdahulu yang sudah dipastikan kompatibel dan aman. Jangan menghapus data, mereset progres atau melakukan force-push.
