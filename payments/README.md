# Creator Shop dan QRIS Sandbox

Fase 14C melanjutkan `3e490fa` di worktree `mathverse-payments`. Build pilot menampilkan katalog, pratinjau, dan inventaris gratis serta outfit yang sudah tersimpan. Build QA terpisah menggunakan SKU katalog yang sama, Firebase Auth untuk akun sintetis, dan D1 untuk pasangan akun, persetujuan, transaksi, dan hak kosmetik. Pilihan outfit QA disimpan di browser per UID dan dibersihkan saat hak kosmetiknya berubah.

## Jalankan lokal

Gunakan Node.js 24 LTS, Java, dan project emulator `demo-mathverse-payments`. Semua layanan pengujian menggunakan loopback.

| Layanan | Port |
| --- | ---: |
| Hosting | 5100 |
| Auth | 9199 |
| Firestore | 8180 |
| Realtime Database | 9100 |
| Worker | 8787 |
| Hub, logging, WebSocket Firestore, dan inspector Worker | 4401, 4501, 9250, 9229 |

Dari root worktree, siapkan build dan emulator.

```powershell
npm ci
npm --prefix payments ci
$env:VITE_PAYMENTS_SANDBOX = 'true'
npm run build:payments-demo
npm --prefix payments run migrate:local
npm run emulators
```

Setelah emulator siap, gunakan terminal lain dari root yang sama.

```powershell
npm --prefix payments run seed:local
$env:PAYMENTS_SANDBOX_ENABLED = 'true'
npm --prefix payments run dev
```

Buka Hosting pada `http://127.0.0.1:5100`. Script seed memasangkan `recipient.qa@example.test` dan `guardian.qa@example.test` di D1 lokal. Keduanya memakai kata sandi fixture yang didefinisikan di `seed-local-qa.mjs`. Gunakan dua profil browser untuk menguji peran terpisah.

Untuk QA gateway, simpan Server Key dan Signature Secret Key dari merchant Sandbox sebagai `MIDTRANS_SERVER_KEY` dan `MIDTRANS_SIGNATURE_SECRET_KEY` di `payments/.dev.vars.development`, lalu restart Worker. File tersebut diabaikan Git dan diblokir dari penyajian Vite. `VITE_*` bersifat publik dan hanya memuat flag serta URL Worker. Tanpa Server Key, checkout berhenti dengan `sandbox_unconfigured`. Tanpa Signature Secret Key, webhook berhenti dengan `sandbox_signature_unconfigured`. Checkout mengarah ke `https://api.sandbox.midtrans.com`. [Variabel development dan secrets Cloudflare](https://developers.cloudflare.com/cf/projects/) · [QRIS Core API Sandbox](https://docs.midtrans.com/reference/qris)

## Persetujuan dan checkout

1. Operator QA mendaftarkan pasangan UID sintetis di `qa_guardian_pairs`. Penetapan pasangan berlangsung di luar browser. API memakai ID token Firebase serta pasangan aktif di D1 untuk memverifikasi peran.
2. Penerima mengajukan SKU. Server merekam UID penerima dan wali, SKU, nominal IDR, versi ketentuan, dan batas waktu satu jam. Wali yang terpasang menyetujui nominal dan SKU yang ditampilkan melalui sesi akun terpisah.
3. Penyisipan order memeriksa persetujuan aktif di statement D1 yang sama, dengan indeks unik satu order per persetujuan. Wali bisa mencabut permintaan sebelum order dibuat. QR hanya disajikan ke wali. Checkout ulang memakai ID persetujuan yang sama sebagai kunci idempotensi.
4. Webhook memverifikasi signature dan nominal lalu mengambil status dari API Midtrans untuk memastikan transaksi, status, mata uang, metode QRIS, dan pemeriksaan fraud. Settlement dan pembuatan entitlement berjalan dalam operasi D1 yang sama. Full refund mencabut entitlement terkait. Route status membaca D1 dan dapat meminta rekonsiliasi provider setiap 15 detik per order. [Notifikasi Midtrans](https://docs.midtrans.com/docs/https-notification-webhooks) · [Status transaksi](https://docs.midtrans.com/reference/get-transaction-status)

| Endpoint | Akses |
| --- | --- |
| `POST /v1/consents` dengan `{"sku":"head_prism"}` | Penerima pada pasangan QA aktif. |
| `GET /v1/consents` | Permintaan dan order untuk akun yang terpasang pada pasangan terkait. |
| `POST /v1/consents/{id}/approve` atau `/revoke` | Wali terkait, dengan SKU, nominal, dan versi yang ditampilkan. |
| `POST /v1/checkout` dengan SKU dan `Idempotency-Key` berisi ID persetujuan | Wali terkait setelah keputusan disetujui. |
| `GET /v1/orders/{id}` dan `POST /v1/orders/{id}/refresh` | Penerima atau wali terkait. |
| `GET /v1/entitlements` | Akun terautentikasi membaca inventaris sendiri. |
| `POST /v1/webhooks/midtrans` | Notifikasi merchant yang lolos signature dan pencocokan transaksi. |

## Deployment QA sementara yang ditunda

Gunakan mode `sandbox-qa` di Cloudflare dengan satu Worker Free `mathverse-payments-qa-phase14c`, ID D1 baru khusus QA, dan satu project Firebase Spark khusus dengan ID `mathverse-payments-qa-<suffix>`. Verifikasi paket Free dan akses akun sebelum provisioning. Isi `PAYMENTS_D1_DATABASE_ID`, `PAYMENTS_FIREBASE_PROJECT_ID`, dan `PAYMENTS_APP_ORIGIN` di environment lokal. Mode ini menolak ID D1 lokal, project pilot, dan origin yang tidak sesuai. Tetapkan `PAYMENTS_QA_ADULT_UID` ke UID penguji dewasa sintetis dan `PAYMENTS_SANDBOX_ENABLED=true` setelah UID serta project QA terverifikasi. Mode deployment memakai allowlist satu akun. Pasangan wali berlaku pada demo lokal. Build frontend terpisah memakai mode `payments-qa`, Firebase Web config QA, flag publik, dan URL `workers.dev` Worker QA. Dari folder `payments/`, gunakan `npm exec -- cf deploy --mode sandbox-qa --secrets-file .dev.vars.development` setelah CLI login dan akses, binding, serta akun QA terverifikasi. [Panduan proyek Cloudflare](https://developers.cloudflare.com/cf/projects/)

Catat URL notifikasi merchant Sandbox yang sedang digunakan sebelum mengganti ke endpoint HTTPS Worker QA. Gunakan simulator resmi Midtrans untuk settlement, lalu konfirmasi webhook diterima dan hanya satu entitlement muncul. Uji duplikat dan kegagalan atau kedaluwarsa pada order berbeda. Untuk pemulihan, gunakan status aktual dari gateway dan ulangi checkout dengan ID persetujuan yang sama ketika respons charge hilang. Pulihkan URL sebelumnya dan tutup endpoint serta secret sementara setelah bukti QA tercatat. [Pengujian pembayaran Midtrans Sandbox](https://docs.midtrans.com/docs/testing-payment-on-sandbox)

Untuk perbandingan CPU, rekam versi Worker dan jendela waktu QA. Filter Workers Logs ke Worker QA dan kelompokkan checkout, webhook, serta inventaris. Catat jumlah request, p50, p95, maksimum `$workers.cpuTimeMs`, dan jumlah `exceededCpu`. Workers Logs membulatkan CPU ke bawah ke milidetik utuh. Laporkan hasil platform terpisah dari estimasi V8 lokal dan bandingkan dengan 10 ms/request Workers Free. [Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/) · [Batas Workers Free](https://developers.cloudflare.com/workers/platform/limits/)

## Status pengujian

Jalankan `npm run typecheck`, `npm test`, `npm run build`, `npm run test:rules`, dan `npm run test:payments` dari root. Hentikan suite emulator yang sedang berjalan sebelum menjalankan `test:payments`. Jika Auth demo sudah berjalan, `npm --prefix payments test` menggunakan emulator yang sama.

Typecheck, build pilot dan demo, 332 unit test aplikasi dan 3 tes simulasi historis yang dipulihkan, 59 tes rules, build mode Cloudflare QA dengan binding fixture, dan migrasi D1 lokal lulus. Smoke test Chrome lulus untuk outfit gratis yang tetap tersimpan, alur persetujuan dua akun, QR yang dibatasi ke wali, dan perlindungan file berpola secret.

Suite Worker menjalankan 8 skenario dengan fixture Midtrans dan Auth Emulator. Rerata CPU JavaScript handler lokal untuk 30 request per jalur adalah 0,38 ms checkout, 0,22 ms webhook, dan 0,15 ms inventaris. Tail Workerd lokal melaporkan nol untuk semua sampel. Pemeriksaan D1 pascainterupsi tidak menemukan migrasi tertunda dan `PRAGMA quick_check` mengembalikan `ok`. Transaksi gateway Sandbox merchant, webhook autentik, serta CPU Workers Free masih menunggu konfigurasi akses dan secret merchant pada saat runbook ini disusun.

Lihat [checklist finishing](FINISHING.md) untuk prasyarat merchant dan deployment QA.
