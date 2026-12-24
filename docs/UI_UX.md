# UI/UX dan antarmuka utama (Fase 3)

## Peta halaman
| Rute | Siapa | Isi |
| ---- | ----- | --- |
| `/` | Semua | Landing: tagline, tiga kerajaan (label "Segera hadir", bukan tombol), cara mulai, tombol Masuk/Lanjutkan |
| `/login` | Belum login | Masuk dengan Google |
| `/onboarding` | Siswa baru | Sekolah, kelas, nama; hasil: `publicUsername` |
| `/student` | Siswa | Dasbor: avatar, Central Hub, identitas privat |
| `/hub` | Siswa, admin | Arena 3D yang bisa dimainkan (kontrol keyboard; Hub penuh di Fase 6) |
| `/admin` | Admin | Tab Ringkasan, Roster, Siswa |
| `/inactive` | Akun nonaktif | Pemberitahuan + Keluar |
| `/status` | Semua (menu hanya admin) | Tes env dan koneksi Firebase |

Daftar rute ada di `src/app/routes.ts`. Hanya 2 peran; tidak ada halaman Teacher/Guardian.

## Navigasi dan feature flag
- `src/app/featureFlags.ts`: fitur yang belum dibangun bernilai `false` (quest, prestasi, papan peringkat, Creator Shop). Item menunya tersembunyi, sehingga tidak ada tombol mati.
- `src/app/navigation.ts`: `visibleNav(role)` menyaring menu menurut peran dan flag. Tes memastikan setiap item yang tampil menuju rute yang ada dan menu siswa/admin tidak tercampur.
- **Aturan mengaktifkan fitur**: ubah flag ke `true` hanya bersama rute, halaman, dan tes yang sudah ada.
- `AppShell` dipakai halaman setelah login: merek, navigasi geser horizontal di HP, nama akun, Keluar, dan tombol Pasang (hanya muncul bila browser menawarkan instalasi).

## PWA (kerangka)
- `public/manifest.webmanifest`, ikon 192/512, maskable 512, apple-touch-icon, favicon; ditautkan di `index.html`.
- **Belum ada service worker**: caching dan offline dasar dijadwalkan Fase 15. Ketersediaan tombol "Pasang" bergantung pada browser.
- Ikon dibuat dari `public/icons/icon.svg` (kubus voxel navy, cyan, ungu, emerald, aksen emas).

## Responsif (target 360px ke atas)
Halaman memakai lebar fluid, grid `auto-fill`, navigasi yang bisa digeser, tombol minimal 40px, teks panjang dipatah (`word-break`). Area aman notch lewat `env(safe-area-inset-*)`.

## Daftar uji manual di HP (wajib)
Hasil pemilik di Redmi Note 10 Pro (Chrome Android), produksi Fase 4: `/login` dan `/admin` tidak ada elemen terpotong; `/hub?debug=1&q=low` tampil normal, FPS diam 60. Butir lain di bawah belum dilaporkan.

Uji di Android Chrome lebar 360px, potret dan lanskap:
1. `/` terbaca penuh, tombol Masuk terjangkau ibu jari, tidak ada geser horizontal.
2. Login Google, lalu onboarding: dropdown mudah dipilih, pesan galat terbaca.
3. `/student`: avatar, kartu Hub, identitas tampil; tombol Central Hub membuka dunia 3D; Kembali berfungsi.
4. `/admin`: tiga tab muat di layar; filter siswa bisa digeser; tombol aksi tidak terpotong; email panjang tidak melebar.
5. Menu navigasi bisa digeser; item aktif bergaris emas.
6. Menu Chrome > Pasang aplikasi / Tambahkan ke layar utama: ikon dan nama benar, aplikasi terbuka tanpa bilah alamat.
7. Ulangi di desktop (lebar >1000px).
Catat halaman atau perangkat yang bermasalah sebagai bahan perbaikan sebelum Fase 4.

## Kontrol dan uji performa Hub (Fase 4)
Desktop: `WASD`/panah gerak, `Shift` lari, `Spasi` lompat, `E` interaksi (muncul saat dekat objek), `V` animasi kemenangan (uji), seret mouse untuk memutar kamera.
Layar sentuh (Fase 5 Langkah 1): joystick analog di kiri, swipe di kanan untuk kamera, tombol Lompat, Aksi (muncul dekat objek), Lari (ketuk untuk nyala/mati), dan "Kamera 1×" (ketuk untuk ganti sensitivitas).

Uji sentuh di HP (Langkah 1 lulus di Redmi Note 10 Pro, FPS 60 pada ketiga preset; butir 5 tidak dilaporkan), potret dan lanskap:
1. Geser joystick sedikit (jalan pelan) dan penuh (cepat); lepas, avatar berhenti.
2. Joystick + swipe + Lompat bersamaan.
3. Geser ke bawah dari atas layar: tidak boleh refresh, gulir, atau zoom; tahan lama tidak memilih teks.
4. Dekati kristal atau gerbang, tekan Aksi.
5. Pindah aplikasi saat joystick ditahan, lalu kembali: avatar diam.
6. Catat FPS saat memutar kamera (`q=low`, `medium`, `high`).

Parameter URL untuk uji performa (tanpa menu tambahan):
- `?debug=1`: tampilkan FPS, jumlah draw call, dan segitiga.
- `?q=low|medium|high`: pilih preset grafis (default `medium`).
Contoh: `https://mathverse-vii.web.app/hub?debug=1&q=low`.

Uji performa di HP (bagian dari exit gate Fase 4):
1. Buka alamat di atas di Android Chrome, login dulu bila diminta.
2. Catat FPS diam dan saat memutar tampilan, untuk `q=low`, `medium`, `high`. Target spec: ≥30 FPS di HP kelas bawah, 45-60 FPS di kelas menengah ke atas.
3. Laporkan tipe HP, preset, FPS, draw call, dan segitiga sebagai bahan Fase 5.

## Pilihan grafis (Fase 5 Langkah 3)
Tombol "Grafis: Sedang" di HUD membuka tiga pilihan (Rendah, Sedang, Tinggi) dan berlaku langsung. Uji di HP (belum dijalankan): pilih tiap level; muat ulang, pilihan bertahan; `?q=low` mengalahkan pilihan tersimpan; joystick dan tombol tetap lancar; di desktop Spasi tetap lompat setelah memilih.

## Mode 2D (Fase 5 Langkah 4)
Halaman ringan tanpa WebGL; berisi penjelasan, dan konten misi menyusul di Fase 7–8. Uji di HP (belum dijalankan): menu Grafis lalu "Mode 2D (ringan)"; muat ulang, mode bertahan; "Coba dunia 3D" mengembalikan dunia; `/hub?mode=2d` dan `/hub?mode=3d` bekerja; halaman bisa digulir di lanskap.

## Central Hub (Fase 6 Langkah 1)
Uji di HP (belum dijalankan): jalan ke Main Portal, Papan Misi, Math Guardian, Plaza Komunitas, Aula Prestasi, Toko Item, dan tiga gerbang; tiap tombol Aksi memunculkan pesan singkat tanpa tombol mati; avatar tidak tersangkut; catat FPS `q=low|medium|high` (draw call kini sekitar 134).

## Pak Yusril, benda info, dan orb (Fase 6, revisi)
Uji di HP (belum dijalankan):
1. Masuk Hub: Pak Yusril dan orb terlihat dari spawn; tombol Aksi muncul di dekat Pak Yusril, ia menoleh dan melambai, dialog menyebut orb.
2. Dekati orb (±5 satuan): orb turun, menoleh, cincin lebih cepat; Aksi memunculkan pesan, ikon "!" meredup.
3. Delapan benda info: kios portal, Papan Misi, papan aturan plaza, podium, etalase, tiga pilar gerbang; petunjuk HUD muncul saat dekat dan dialog terbaca penuh di 360 px.
4. Avatar diam saat dialog; setelah "Tutup" joystick bekerja; tidak tersangkut di benda.
5. FPS `q=low|medium|high` dan bandingkan dengan sebelum revisi (di emulasi: draw call maks 123 turun menjadi 52); pastikan `q=low` tanpa kerucut cahaya.

## Kehadiran RTDB (Fase 6 Langkah 2)
Uji (belum dijalankan): setelah RTDB dibuat dan URL diisi, buka `/hub` di dua perangkat berbeda akun. Di Console > Realtime Database > Data, node `presence/hub/{uid}` muncul saat Hub 3D terbuka, nilainya berubah saat bergerak (hanya x, y, z, rotY, anim, t), berhenti berubah saat diam, hilang saat tab ditutup atau dipindah ke latar belakang, dan tidak ada nama atau email. Tanpa `VITE_FIREBASE_DATABASE_URL`, Hub tetap berjalan normal.

## Pemain lain di Hub (Fase 6 Langkah 3)
Uji dua akun, satu di HP (**lulus**, laptop dan Redmi Note 10 Pro; draw call 50, FPS 60 di low/medium/high; `?mode=2d` tanpa koneksi RTDB). Daftar uji:
1. Buka `/hub` di dua perangkat, akun berbeda. Masing-masing melihat avatar lain bergerak halus (tanpa melompat-lompat), dengan animasi jalan, lari, lompat sesuai gerak asli.
2. Nama samaran (mis. `Aljabar-7K4M2`) muncul di atas avatar saat dekat (≤ 14 satuan) dan tidak untuk yang jauh; tidak ada nama asli atau email.
3. Warna kulit dan kaus sama dengan pilihan pemain tersebut; sebelum profil termuat tampil warna bawaan.
4. Tutup tab satu perangkat: avatarnya hilang di perangkat lain (maks beberapa detik). Pindah ke aplikasi lain 10 detik lalu kembali: avatar tetap benar.
5. Catat FPS `q=low|medium|high` dengan dua akun, dan (bila ada) dengan banyak tab/akun uji; draw call tetap sekitar 40 sampai 52 di emulasi.
6. Mode 2D (`?mode=2d`) tidak membuka koneksi RTDB (cek tab Network atau Console).

## Fase 7 Langkah 1
Tidak ada perubahan tampilan; tidak ada butir uji HP baru. Uji HP dimulai lagi di Langkah 2 (dialog NPC dan Kristal Angka) dan 3 (Quest Journal).

## Fase 7 Langkah 2: dialog misi dan Kristal Angka
- **Math Guardian** (tombol Aksi/E): kartu misi berisi ucapan, daftar tujuan (○/✓, hitungan), hadiah XP; tombol "Terima misi" / "Serahkan misi"; "Nanti saja" / "Tutup". Keterangan bahwa progres masih sementara.
- **Pak Yusril dan benda info:** tanya-jawab tetap, ditambah catatan misi (progres atau arahan ke Math Guardian).
- **Kristal Angka:** prisma magenta melayang dengan angka 1-5 menghadap kamera. Sebelum misi diambil: redup, tanpa lingkaran, petunjuk HUD saat dekat (tanpa tombol Aksi). Saat aktif: terang, berputar, lingkaran lantai; dipungut dengan berjalan menembusnya (radius 1,4). Sesudah terkumpul: hilang.
- Pesan HUD singkat untuk tujuan tercapai, misi diambil, dan misi selesai.

Uji di HP (belum dijalankan):
1. Jalankan ketiga misi berurutan sampai selesai; tombol dialog terjangkau di potret dan lanskap, dialog bisa digulir.
2. Kristal: redup sebelum misi, terang sesudah diambil, tiap kristal terhitung sekali, angka terbaca.
3. FPS `q=low|medium|high` di dekat kristal aktif (`?debug=1`).
4. `/hub?mode=2d` tetap tampil tanpa galat.
5. Muat ulang halaman: progres kembali kosong (perilaku yang diharapkan sampai Langkah 4).

## Fase 7 Langkah 3: Jurnal Misi dan HUD tujuan
- **Penanda tujuan** (kiri atas, di bawah "Kembali"): judul misi aktif, tujuan berikutnya, hitungan. Tanpa misi aktif bertuliskan "Jurnal Misi". Ketuk (atau `J`) membuka jurnal. Disembunyikan saat dialog atau jurnal terbuka.
- **Jurnal Misi:** lembar penuh (maks 560 px), safe-area, tab Aktif/Tersedia/Selesai dengan jumlah, XP tercatat, catatan Fase 9 dan progres sementara. Tutup: tombol, Escape, ketuk luar, atau `J`. Pemain diam selama terbuka.
- **Dialog:** isi bergulir, tombol aksi tetap terlihat di bawah.
- **Sapaan Pak Yusril:** belum diambil menyebut orb; aktif dan Papan Misi belum dibaca mengarahkan ke Papan Misi; siap serah mengarahkan ke orb; selesai sapaan biasa.

Uji di HP (belum dijalankan):
1. Potret dan lanskap: penanda tidak menimpa Grafis, petunjuk rotasi, joystick, atau tombol.
2. Jurnal: ketiga tab, gulir, Tutup; joystick bekerja sesudahnya.
3. Sapaan Pak Yusril pada keempat status.
4. Tombol dialog terlihat di lanskap; `?debug=1` toast tidak menimpa bilah.

## Fase 7 Langkah 4: progres tersimpan
- Catatan di dialog Math Guardian dan Jurnal Misi mengikuti status: tersimpan, akan disimpan, gagal dimuat, atau gagal disimpan. Gagal simpan juga memunculkan satu pesan HUD singkat.
- Layar "Memuat dunia…" menunggu progres (paling lama 10 detik).

Uji setelah deploy rules dan hosting (**semua lolos** di Redmi Note 10 Pro dan laptop; 60 FPS, draw call 54; `test:rules` 36/36):
1. Selesaikan satu misi, tunggu 5 detik, muat ulang: progres dan XP kembali, avatar mulai di posisi progres terakhir.
2. Console Firestore: `playerProgress/{uid}` berubah hanya saat ada progres, tidak saat berjalan saja.
3. Mode pesawat lalu ambil misi: pesan gagal simpan muncul; nyalakan internet tanpa menutup tab: status menjadi tersimpan.
4. Dua perangkat, akun sama: progres di satu perangkat tidak terhapus oleh perangkat lain.
5. Ubah `checkpoint.x` menjadi 500 di Console, muat ulang: avatar mulai di spawn.
6. `/hub?mode=2d`: tanpa galat dan tanpa permintaan `playerProgress`.
7. FPS `low|medium|high` dan draw call.

## Fase 7 Langkah 5: penutup
Hanya teks yang berubah. Uji setelah deploy hosting (belum dijalankan): tanya-jawab Papan Misi, Plaza, dan podium Aula Prestasi terbaca penuh di 360 px; `/hub?mode=2d` menampilkan keterangan baru.

## Fase 8 Langkah 3: latihan soal dan Mode 2D
- **Hub 3D:** tombol "Latihan soal" di samping "Kembali"; panel menutupi layar (maks 560 px), isi bergulir, tombol aksi tetap di bawah, pemain diam.
- **Alur:** pilih subbab dan tingkat, 5 soal, umpan balik dan pembahasan tiap soal, ringkasan. Label "Latihan mandiri, bukan nilai akademik" selalu terlihat. "Lewati" terpisah dari "Periksa"; soal dilewati dihitung tersendiri. Hasil tidak disimpan.
- **Isian:** petunjuk koma desimal, pratinjau bersusun untuk `a/b`, Enter sama dengan "Periksa".
- **Mode 2D:** tombol latihan, Math Guardian, Jurnal Misi, daftar tempat di Hub, dan Kristal Angka (muncul saat misinya aktif). Progres disimpan ke `playerProgress` (catatan Fase 7 "tanpa permintaan playerProgress" tidak berlaku lagi).

Uji di HP (belum dijalankan):
1. Potret dan lanskap: keyboard layar tidak menghalangi mengetik; Enter/"Periksa" terjangkau.
2. `?debug=1`: draw call sama sebelum dan sesudah membuka latihan.
3. `/hub?mode=2d`: tiga misi selesai berurutan, muat ulang, progres kembali.
4. Akun yang sama di 3D dan 2D: progres tidak saling menghapus.

## Fase 8 Langkah 4: status simpan riwayat
Menggantikan catatan "hasil tidak disimpan". Layar ringkasan menampilkan satu baris status: menyimpan, tersimpan, tertunda (koneksi), gagal, atau tidak disimpan (semua dilewati). Status tidak memblokir pembahasan atau sesi berikutnya. Sesi yang ditutup sebelum selesai tidak disimpan. Belum ada layar untuk melihat riwayat.

## Fase 8 Langkah 5: tab admin "Latihan"
- Label "Latihan mandiri, bukan nilai akademik" di atas daftar. Data dibaca saat tab pertama kali dibuka; "Muat 20 lagi" dan "Muat ulang hasil" manual.
- Saringan kelas, subbab, tingkat hanya pada sesi yang sudah dimuat (tertulis di layar).
- Tiap sesi: nama dan kelas, waktu, subbab, tingkat, benar, dilewati, dan rincian soal yang bisa dibuka. Akun di luar daftar siswa (mis. admin) tampil sebagai "Akun lain".
