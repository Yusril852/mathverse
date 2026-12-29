# Fase 14 — Checklist finishing

Checkpoint awal `f422b93` sudah diverifikasi di `origin/feature/phase14-cloudflare`. Bukti QA Fase 14C tetap tersedia di [runbook](README.md). Fase finishing memakai fixture sintetis di worktree pembayaran dan mempertahankan pembelian nonaktif di pilot sekolah.

## Konfigurasi yang masih diperlukan

- [ ] **Midtrans.** Di dashboard merchant pilih **Sandbox → Settings → Access Keys → Payment**. Gunakan Server Key Sandbox dengan izin tulis Core API. Jika refund diuji melalui dashboard, izin API refund pada key Worker tidak diperlukan. Edit file lokal `payments/.dev.vars.development` dan isi satu baris untuk `MIDTRANS_SERVER_KEY` serta satu baris untuk `MIDTRANS_SIGNATURE_SECRET_KEY`, dalam format `NAMA=nilai`. Gunakan nilai Signature Secret Key di dashboard untuk webhook. Merchant lama dapat menampilkan nilai yang sama pada keduanya. File ini diabaikan Git dan kedua nama dimuat sebagai binding secret Worker. Beri kabar saat file siap tanpa mengirim nilainya. [Midtrans Access Keys](https://docs.midtrans.com/docs/access-keys)
- [ ] **Cloudflare.** Login CLI lokal melalui `npm exec --prefix payments -- cf auth login` dari root worktree pembayaran. Pilih akun Workers Free yang akan dipakai untuk satu Worker QA `mathverse-payments-qa-phase14c` dan satu D1 khusus QA. Deployment ditunda sampai semua prasyarat lengkap. [Cloudflare CLI](https://developers.cloudflare.com/cf/projects/)
- [ ] **Firebase.** Siapkan project Firebase **Spark** khusus dengan ID `mathverse-payments-qa` atau nama QA bersufiks yang sama. Aktifkan Auth email/password, daftarkan satu Web App QA, dan gunakan satu akun penguji dewasa sintetis. Konfigurasi Web App dipakai hanya untuk build `payments-qa`. Operator QA mengatur UID penguji melalui `PAYMENTS_QA_ADULT_UID` pada konfigurasi Worker. Gunakan ID project tersebut dan ID D1 QA untuk binding mode `sandbox-qa`. [Firebase Spark](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)

## Gerbang penerimaan merchant dan CPU

1. Buat satu checkout QRIS dengan persetujuan wali dan selesaikan transaksi dengan simulator resmi Midtrans Sandbox. Verifikasi webhook HTTPS dari merchant, status resmi dan nominal IDR, replay serta duplikasi, satu entitlement, pemakaian kosmetik setelah reload, dan pencabutan entitlement pada full refund. Pulihkan konfigurasi webhook merchant dan tutup endpoint QA setelah pengujian. [Simulator Sandbox](https://docs.midtrans.com/docs/testing-payment-on-sandbox) · [Webhook](https://docs.midtrans.com/docs/https-notification-webhooks) · [Full refund](https://docs.midtrans.com/reference/refund-transaction)
2. Pada Worker QA yang sama, catat versi, jendela pengujian, jumlah request, p50, p95, maksimum CPU, dan outcome `exceededCpu` untuk checkout, webhook, serta inventaris. Bandingkan dengan batas Free 10 ms/request dan rerata JavaScript lokal sebelumnya, 0,38 ms checkout, 0,22 ms webhook, dan 0,15 ms inventaris. Workers Logs membulatkan CPU ke bawah dalam milidetik. [Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/) · [Batas Workers](https://developers.cloudflare.com/workers/platform/limits/)

## Keputusan

**GO untuk QA lokal dengan fixture. NO-GO untuk integrasi final** sampai alur merchant Sandbox, webhook autentik, dan CPU platform terverifikasi.

D1 menjadi sumber entitlement di Creator Shop Sandbox. Firestore pilot memakai inventory tersendiri dan menolak pembuatan, perubahan, dan penghapusan kepemilikan oleh klien. QA menyamakan penggunaan SKU `head_prism` di kedua jalur. Pemakaian entitlement Sandbox dalam avatar pilot di luar Creator Shop memerlukan keputusan arsitektur dan persetujuan terpisah untuk sinkronisasi server-side.

## Bukti finishing pada checkpoint 36198e0

| Status | Pemeriksaan |
| --- | --- |
| PASS | Typecheck dan build Worker dengan dua binding secret. Webhook berhenti jika Signature Secret Key belum diisi. |
| PASS | Fixture Worker memeriksa signature, nominal, identitas transaksi, mata uang, fraud status, settlement, serta full refund. |
| PASS | Chrome dan D1 lokal memverifikasi satu charge setelah dua retry, webhook duplikat, satu entitlement, render Mahkota Prisma setelah reload, dan pencabutan saat refund. Webhook fixture yang ditandatangani Server Key API ditolak. |
| PASS | Dua tes rules Creator Shop memverifikasi pembatasan outfit dan penolakan perubahan inventory, termasuk penambahan SKU ke dokumen yang sudah ada. |
| NOT RUN | Checkout, notifikasi HTTPS autentik, dan refund merchant Midtrans Sandbox. Kedua secret merchant belum tersedia. |
| NOT RUN | CPU pada Workers Free. CLI belum terautentikasi dan Firebase QA terpisah belum terlihat saat pemeriksaan. |

Untuk mengulang tes browser, siapkan build demo dan build Worker sesuai runbook. Pasang `playwright-core@1.66.1` di folder terabaikan `payments/.cloudflare/browser-qa`. Jalankan perintah di bawah dari root worktree saat port 5100, 9199, dan 8787 tersedia. Set `PAYMENTS_QA_BROWSER_PATH` jika Chrome berada di luar lokasi default Windows.

```powershell
npm install --prefix payments/.cloudflare/browser-qa --no-save --package-lock=false playwright-core@1.66.1
node_modules/.bin/firebase.cmd emulators:exec --only auth,hosting --project demo-mathverse-payments 'node payments/test/avatar.browser.mjs'
```

## QA satu akun dewasa

Mode Worker `sandbox-qa` wajib menerima `PAYMENTS_QA_ADULT_UID` dari operator, bersama ID project Firebase Spark QA dan ID D1 QA. Worker membandingkan UID dengan token Firebase bertanda tangan. Sesi akun lain ditolak sebelum membaca inventaris atau checkout. Build frontend `payments-qa` menampilkan checkout satu SKU untuk akun tersebut. Jalur wali dua akun tetap tersedia pada demo lokal, dan pembelian pilot sekolah tetap nonaktif.

Sebelum provisioning, cocokkan UID dari **Firebase QA → Authentication → Users** dengan akun penguji dewasa yang akan dipakai untuk login. Konfirmasi Workers Free pada akun Cloudflare yang dituju. Uji settlement dengan simulator resmi Midtrans Sandbox. Saat membuktikan pengiriman webhook, muat ulang daftar order dan inventaris tanpa menekan tombol rekonsiliasi. Setelah QA, pulihkan URL webhook merchant dan tutup endpoint QA.

| Status | Pemeriksaan |
| --- | --- |
| PASS | CLI Cloudflare terautentikasi. Kedua binding secret tersedia di file lokal yang diabaikan Git. |
| PASS | GET status baca-saja ke Midtrans Sandbox untuk order yang tidak ada mengembalikan HTTP 200 dengan kode bisnis 404. Recovery menerima bentuk ini. |
| PASS | Build frontend `payments-qa` dengan konfigurasi fixture. Regresi lokal memverifikasi checkout dewasa allowlisted, penolakan UID lain, replay, settlement sebelum rekonsiliasi, dan refund fixture. |
| NOT RUN | Verifikasi project dan UID Firebase QA merchant. Daftar project dari sesi CLI belum menampilkan ID QA yang sesuai, dan UID penguji belum terkonfigurasi. |
| NOT RUN | Deployment Worker/D1 QA, QRIS simulator merchant, webhook autentik, Chrome dengan merchant, refund merchant, dan CPU Workers Free. |

**NO-GO integrasi final** sampai QA merchant lengkap. Hak kosmetik QA tetap berada di D1 Creator Shop Sandbox. Inventaris dan avatar game utama tetap terpisah.

## Deployment QA terisolasi

Set `PAYMENTS_FIREBASE_PROJECT_ID` ke `mathverse-payments-qa`, dengan UID yang terverifikasi pada Firebase Auth project tersebut. Dari mode `sandbox-qa`, `PAYMENTS_QA_WEBHOOK_URL` harus menunjuk ke `/v1/webhooks/midtrans` pada subdomain Worker QA. `PAYMENTS_QA_EXPIRES_AT` adalah akhir jendela QA dalam epoch milidetik. Setelah tenggat, handler mengembalikan 404.

Charge QA memakai header `X-Override-Notification` per transaksi. URL notifikasi default di dashboard Midtrans tetap berlaku bagi transaksi lain. Saat tes, jalankan checkout dari frontend `payments-qa` yang disajikan pada loopback, login dengan akun penguji, dan gunakan [simulator QRIS Sandbox](https://simulator.sandbox.midtrans.com/v2/qris/index). Cek order dan entitlement di D1 sebelum memicu rekonsiliasi. Setelah QA, nonaktifkan subdomain publik Worker. [Webhook per transaksi](https://docs.midtrans.com/docs/https-notification-webhooks)

## Hasil sesi Worker QA

Worker `mathverse-payments-qa-phase14c`, versi `6b4a47e8-fa40-4d26-bf56-db5213bf9a40`, memakai satu D1 QA terpisah. Web App menggunakan project Firebase Auth `mathverse-payments-qa`. Project, satu Web App, serta UID penguji aktif dengan provider password terverifikasi melalui login CLI QA. Konfigurasi Web App dan file secret hanya tersimpan di state lokal yang diabaikan Git.

| Status | Pemeriksaan |
| --- | --- |
| PASS | Deployment Worker dan dua migrasi D1 QA. Inventaris menolak akses tanpa login (401), origin lokal diizinkan pada preflight (204), dan origin lain ditolak (403). |
| PASS | Checkout dan settlement QRIS merchant Sandbox. Zirah Berlian `armor_prism` senilai Rp2.000 menjadi `settled` dengan tepat satu entitlement dan `sync_after = 0`, sehingga pemberian berasal dari webhook sebelum rekonsiliasi manual. |
| PASS | Dua replay dari respons bertanda tangan merchant menerima HTTP 200. Nominal salah menerima HTTP 409. D1 tetap menunjukkan satu order dan satu entitlement untuk SKU tersebut. |
| FAIL | Full refund merchant Sandbox untuk Jaket Aurora Rp1.500 ditolak HTTP 403. D1 tetap `settled`, sehingga tidak ada pencabutan hak berdasarkan refund yang gagal. |
| FAIL | Sampel webhook aktual melampaui target CPU 10 ms meski tidak ada `exceededCpu` pada sampel. |
| NOT RUN | Konfirmasi manual equip/reload di browser dengan entitlement merchant masih ditunggu. Bukti render dan reload dengan fixture lokal tetap tercatat. |

Sampel HTTP 200 menurut Workers Logs, dalam milidetik. Sampel mencakup webhook dari merchant dan replay terkontrol.

| Jalur | n | p50 | p95 | Maksimum |
| --- | ---: | ---: | ---: | ---: |
| Checkout | 3 | 6 | 7 | 7 |
| Webhook | 8 | 4 | 16 | 16 |
| Inventaris | 22 | 1 | 2 | 3 |

**NO-GO integrasi final.** Target CPU webhook perlu diverifikasi lagi dan refund merchant belum lulus. Hak kosmetik Sandbox di D1 tetap terpisah dari inventaris dan avatar pada game utama.

Endpoint QA dan preview telah dinonaktifkan dan HTTP 404 terverifikasi. URL webhook default merchant tidak berubah karena checkout memakai override per transaksi. D1 QA disimpan untuk bukti. Hosting QA lokal dihentikan.

## Tindak lanjut CPU webhook dari `315bd6d`

Audit Workers Logs menemukan dua webhook HTTP 200 masing-masing 16 ms pada 29 Desember 2026 pukul 11.39.31 dan 11.44.20 UTC. Satu permintaan rekonsiliasi juga mencapai 16 ms. Ketiganya berakhir dengan outcome `ok`. Log mencatat CPU per invokasi tanpa menunjukkan fungsi yang memakai CPU tersebut. Webhook dan rekonsiliasi berbagi jalur GET Status Midtrans dan penerapan perubahan di D1. Audit tidak dapat mengaitkan lonjakan dengan salah satu tahap. Optimisasi runtime ditahan karena belum ada bagian yang terbukti menyebabkan lonjakan.

| Sampel Workers Free | n | p50 | p95 | Maksimum | exceededCpu |
| --- | ---: | ---: | ---: | ---: | ---: |
| Webhook historis, HTTP 200 | 8 | 4 ms | 16 ms | 16 ms | 0 |
| Replay webhook dengan tanda tangan merchant, HTTP 200 | 48 | 4 ms | 7 ms | 9 ms | 0 |

Pengukuran ulang memakai Worker QA versi `29c809e2-61bf-441f-9185-f182adbef1e6` dari kode `315bd6d`. Dari 11.59.29 sampai 12.00.16 UTC, empat kelompok berisi 12 permintaan berurutan memakai dua transaksi merchant Sandbox yang sudah `settled`. Semua permintaan tercatat di lokasi SIN. Distribusi CPU terukur dalam milidetik adalah 3 × 21, 4 × 15, 5 × 8, 6 × 1, 7 × 2, dan 9 × 1. Persentil memakai nearest rank. Sampel ini mengukur replay sah dan tetap memanggil GET Status Midtrans pada tiap webhook. Pengukuran settlement pertama lintas lokasi dan saat beban berubah masih terbuka. [Batas CPU Workers Free](https://developers.cloudflare.com/workers/platform/limits/) · [Pengukuran CPU Workers](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/)

## Usulan integrasi D1 ke avatar game utama

1. Gunakan Firebase ID token dari proyek yang diizinkan untuk membaca entitlement milik sendiri lewat Worker. Validasi proyek dan UID di server. D1 tetap menjadi sumber kepemilikan kosmetik berbayar.
2. Pada avatar pemain sendiri, gabungkan SKU D1 dengan kosmetik gratis dan inventaris Firestore yang sudah berlaku. Jalankan sanitasi slot dan SKU dari katalog sebelum meneruskan penampilan ke renderer yang sudah dipakai game. Bila Worker tidak tersedia, gunakan penampilan dasar dan kosmetik Firestore yang sah.
3. Simpan pilihan kosmetik berbayar per UID di D1 lewat Worker. Validasi entitlement aktif saat menyimpan dan membaca penampilan. Setelah refund, hapus SKU tersebut saat penampilan dibaca ulang. Aturan Firestore untuk inventaris dan outfit pilot tetap diberlakukan.
4. Mulai dengan satu akun sintetis dan flag tersendiri. Uji equip, reload, akun lain, dan pencabutan akibat refund pada avatar game. Tampilan untuk pemain lain memerlukan verifikasi kepemilikan tersendiri. Pembelian pilot sekolah tetap nonaktif dan tidak ada akses ke roster, nilai, atau layanan Firebase Blaze.

Usulan ini menunggu persetujuan terpisah. Avatar game utama masih membaca inventaris dan outfit dari Firestore, sedangkan Creator Shop Sandbox membaca hak kosmetik dari D1.

## Refund merchant dan pencabutan entitlement

**PASS.** Refund penuh Jaket Aurora (`body_prism`) melalui Midtrans Dashboard Sandbox tercatat di GET Status sebagai `refund` dengan satu refund sebesar Rp1.500. Pada 12.05.52 UTC, dua webhook mendapat HTTP 200 dengan CPU 5 ms dan 4 ms, keduanya outcome `ok`. D1 menunjukkan order `refunded`, entitlement turun dari satu menjadi nol, dan waktu rekonsiliasi manual tetap sama. Zirah Berlian (`armor_prism`) tetap `settled` dengan satu entitlement.

HTTP 403 pada percobaan API sebelumnya tetap tercatat. Midtrans mendokumentasikan 403 untuk API yang tidak diizinkan oleh Server Key. Respons sebelumnya tidak memuat kode provider untuk memastikan penyebab spesifiknya. Izin pada key Worker tetap sama. [Izin Access Keys](https://docs.midtrans.com/docs/access-keys) · [Refund lewat dashboard](https://docs.midtrans.com/docs/how-can-i-refund-transaction)

## Equip dan penutupan QA

| Status | Pemeriksaan |
| --- | --- |
| PASS | Refund merchant melalui Dashboard Sandbox dan pencabutan entitlement D1. |
| PASS | 48 replay bertanda tangan memenuhi ambang 10 ms. Penyebab dua lonjakan historis 16 ms belum terverifikasi. |
| FAIL | Pada pemeriksaan merchant pertama, penguji melaporkan Zirah Berlian tidak bertahan setelah reload. D1 tetap mencatat satu entitlement. |
| PASS | Build frontend `payments-qa`, typecheck, dan regresi Chrome dengan entitlement sintetis yang sengaja ditunda. Shop menunggu hak kosmetik sebelum merender avatar. Setelah reload, kartu Zirah Berlian bertanda **Terpasang**, dan zirah terlihat pada kanvas 3D. Melepas zirah mengubah render. [Bukti visual fixture](qa-armor-reload-fixture.png) |
| NOT RUN | Verifikasi visual status **Terpasang** dan render 3D setelah reload dengan entitlement merchant pada build perbaikan. Konfirmasi umum sesi QA dan refund diterima. Bukti visual sesi merchant untuk pemeriksaan ini tidak tersedia. |

Perbaikan terbatas pada Creator Shop Sandbox. Shop sebelumnya merender dengan daftar kepemilikan kosong hingga permintaan Worker selesai. Tampilan tersebut dapat menyembunyikan sementara kosmetik yang tersimpan. Shop kini menunggu inventaris pertama yang berhasil dimuat. Tampilan menyediakan percobaan ulang jika pemuatan gagal. Aturan kepemilikan D1 dan cara penyimpanan pilihan avatar tetap sama.

Worker publik dan preview dinonaktifkan, HTTP 404 dikonfirmasi, dan Hosting lokal dihentikan. Tidak ada checkout baru atau perubahan URL webhook default Midtrans. D1 QA dipertahankan sebagai bukti.

**NO-GO untuk integrasi final.** Refund dan pencabutan hak merchant sudah lulus. Bukti visual merchant untuk equip/reload pada build perbaikan belum tersedia. Pengukuran CPU replay memenuhi target, sementara penyebab lonjakan historis dan CPU pada settlement pertama masih terbuka. Integrasi avatar game utama memerlukan persetujuan terpisah.

## Avatar pemain sendiri pada game 3D QA

Implementasi dari `b16e12a` menambahkan `GET` dan `POST /v1/avatar-outfit`. Worker mengambil UID dari Firebase ID token. Simpan outfit berbayar dengan mencocokkan slot katalog dan entitlement aktif dalam satu pernyataan D1. Referensi order pada pilihan equip mencegah outfit dari order yang direfund muncul lagi, termasuk setelah SKU yang sama dibeli ulang. Outfit gratis QA tetap di penyimpanan browser dan menjadi fallback jika Worker gagal. Flag frontend `VITE_PAYMENTS_QA_AVATAR` berlaku pada build pembayaran QA. Flag Worker `PAYMENTS_QA_AVATAR_ENABLED` membuka endpoint outfit dan menutup checkout selama QA avatar.

Game QA memakai engine 3D, avatar pemain, Central Hub, dan portal kerajaan yang dipakai game. Pemain mulai di depan portal Aljabar untuk QA. Pilihan berbayar dibaca ulang saat membuka game, reload, berpindah dunia, atau kembali ke tab. Jalur ini tidak memuat progres, inventaris sekolah, roster, nilai, atau presence. Rules Firebase tetap sama dan pembelian pilot sekolah tetap nonaktif. Tampilan pemain lain berada di luar lingkup.

| Status | Pemeriksaan lokal |
| --- | --- |
| PASS | Worker typecheck dan build. Regresi baru Miniflare menguji flag, blokir checkout, isolasi UID, validasi slot, penggantian atomik, refund, pembelian ulang, dan pelepasan outfit. |
| PASS | Typecheck, 335 unit test aplikasi, build utama, build `payments-qa`, dan 59 tes rules pada emulator. Bukti QA lama dipertahankan. |
| PASS | Chrome memakai engine game 3D dengan jaringan sintetis. Zirah terlihat setelah reload di Central Hub dan setelah interaksi portal Aljabar. Saat Worker tidak tersedia, zirah berbayar hilang dari tampilan dan avatar dasar tetap berjalan. [Reload di Central Hub](qa-avatar-reload-fixture.png) · [Setelah portal Aljabar](qa-avatar-portal-fixture.png) |

### CPU settlement pertama dari riwayat merchant

Midtrans GET Status mencatat waktu settlement Zirah Berlian 29 Desember 2026 pukul 18.45.41 WIB. Pada detik yang sama, webhook historis HTTP 200 pukul 11.45.41.782 UTC memakai **2 ms CPU**, outcome `ok`. D1 mencatat `sync_after = 0` dan entitlement diberikan sebelum rekonsiliasi manual. Ini satu sampel historis yang dikorelasikan berdasarkan waktu, dengan resolusi waktu Midtrans satu detik. Log Worker historis tidak mencatat ID order. Dua invokasi 16 ms bertepatan dengan jendela checkout, sebelum settlement terkait. Dataset replay 48 permintaan tetap terpisah. Pengukuran settlement pertama pada versi Worker terbaru **NOT RUN**, sesuai persetujuan yang hanya mencakup endpoint QA. [Waktu pada GET Status Midtrans](https://docs.midtrans.com/docs/get-status-api-requests)

### Hasil merchant dan penutupan endpoint

**PASS avatar game 3D.** Worker QA versi `9eeb58a2-d75a-4edd-af4c-eadf4f6595a3` memakai migrasi `0003_avatar_outfits.sql` di D1 QA. Worker menerima `POST /v1/avatar-outfit` (HTTP 204) dan pembacaan berikutnya berhasil (HTTP 200). D1 menunjukkan Zirah Berlian dari order merchant `settled` dengan tepat satu entitlement dan pilihan equip yang menunjuk ke order tersebut. Jaket Aurora berstatus `refunded` dengan nol entitlement dan nol equip.

Penguji mengonfirmasi Zirah Berlian terlihat pada avatar di game 3D setelah reload dan setelah masuk portal Aljabar. Jaket Aurora tidak tersedia. Bukti merchant berupa konfirmasi visual penguji yang dicocokkan dengan Worker Logs dan D1. Tangkapan layar di atas berasal dari uji Chrome sintetis.

Endpoint publik dan preview QA dinonaktifkan. HTTP 404 terverifikasi dan Hosting lokal dihentikan. Tidak ada checkout baru dan URL webhook default merchant tetap sama. D1 QA dipertahankan untuk bukti.

**GO untuk integrasi avatar pemain sendiri di QA. NO-GO untuk rilis final.** Sebelum rilis, ukur settlement pertama pada build tujuan dengan checkout Sandbox baru yang disetujui terpisah. Pisahkan sampel settlement pertama dari pending, replay, dan refund. Laporkan p50, p95, maksimum, serta `exceededCpu` setelah sampel memadai. Persetujuan wali yang diverifikasi server dan batas aktivasi pilot sekolah tetap merupakan syarat rilis. Penggunaan Firebase tetap Spark.
