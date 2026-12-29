# Fase 14B — Backend QRIS Sandbox

Worktree `mathverse-payments` menggunakan branch `feature/phase14-cloudflare` dari `716cfba`. Worker memakai Firebase Auth untuk identitas dan D1 untuk pesanan serta kepemilikan kosmetik. Integrasi memakai Midtrans Core API di `https://api.sandbox.midtrans.com`. Katalog Creator Shop pada commit dasar menjadi sumber SKU dan harga server. Satu checkout membeli satu SKU berbayar.

## Jalankan lokal

Gunakan Node.js 24 LTS dan Java untuk Firebase Emulator Suite. Semua port berikut memakai `127.0.0.1`.

| Layanan | Port |
| --- | ---: |
| Hosting | 5100 |
| Firebase Auth | 9199 |
| Firestore | 8180 |
| Realtime Database | 9100 |
| Worker | 8787 |
| Hub dan logging emulator | 4401 dan 4501 |
| WebSocket Firestore dan inspector Worker | 9250 dan 9229 |

Jalankan perintah berikut dari root worktree.

```powershell
npm ci
npm --prefix payments ci
npm run build:payments-demo
npm --prefix payments run migrate:local
npm run emulators
```

Di terminal lain, jalankan `npm --prefix payments run dev`. Hosting dan Auth menggunakan project `demo-mathverse-payments` dan `firebase.json`. D1 lokal disimpan di direktori `payments/.cloudflare/`. Mode Firebase Emulator menerima token sintetis dari project demo di loopback. Simpan server key dari dashboard Midtrans **Sandbox** hanya di `payments/.dev.vars` dengan nama `MIDTRANS_SERVER_KEY` jika akan menguji gateway. Tanpa key sandbox, endpoint pembayaran mengembalikan `503 sandbox_unconfigured`. Suite otomatis memakai fixture dan tidak memerlukan key tersebut. [Cloudflare CLI dan secrets lokal](https://developers.cloudflare.com/cf/projects/)

## Kontrak API

| Metode dan path | Perilaku |
| --- | --- |
| `POST /v1/checkout` | Kirim ID token Bearer, `Idempotency-Key` unik, dan JSON `{"sku":"head_prism"}`. Mengembalikan order ID, nominal IDR, status, dan URL PNG QRIS saat pending. |
| `GET /v1/orders/{orderId}` | Baca status D1 milik akun sendiri. |
| `POST /v1/orders/{orderId}/refresh` | Minta status aktual dari Midtrans jika notifikasi belum tiba. Request ulang dibatasi satu per 15 detik per order. |
| `GET /v1/entitlements` | Mengembalikan `{"skus":[...]}` untuk akun yang terautentikasi. |
| `POST /v1/webhooks/midtrans` | Verifikasi signature SHA-512 dan nominal notifikasi. Worker mengambil status dari Midtrans dan memeriksa order, transaksi, nominal, mata uang, metode QRIS, serta status fraud sebelum settlement. |

Mode bertanda tangan memverifikasi JWT RS256 terhadap kunci publik Google dan project Firebase yang dikonfigurasi. Worker memakai UID dari token, tanpa kredensial Admin SDK. D1 menyimpan UID, SKU, nominal, status, ID transaksi, dan kunci retry. Endpoint pembayaran tidak memiliki binding atau izin Firestore dan RTDB. Pemeriksaan pencabutan token dan penonaktifan akun online di luar emulator masih perlu dirancang sebelum checkout dibuka untuk pengguna nyata. [Verifikasi Firebase ID token](https://firebase.google.com/docs/auth/admin/verify-id-tokens)

Gunakan `Idempotency-Key` dan SKU yang sama sampai order memperoleh status akhir. Respons `202 creating` dapat dicoba ulang setelah 15 detik. Bila charge sudah diterima tetapi respons hilang, Worker mencari status dengan order ID yang sama terlebih dahulu. Saat ada order aktif untuk SKU yang sama, `409 checkout_in_progress` menyertakan order ID untuk dilanjutkan. Status `failed` dan `expired` memungkinkan percobaan baru dengan key baru. Entitlement unik per UID dan SKU dibuat dalam operasi D1 yang sama dengan settlement. Full refund terverifikasi mencabut entitlement terkait. Status yang belum dipetakan, termasuk partial refund, memerlukan rekonsiliasi sebelum penggunaan nyata. [Charge QRIS](https://docs.midtrans.com/reference/qris) · [Status transaksi](https://docs.midtrans.com/reference/get-transaction-status) · [Notifikasi Midtrans](https://docs.midtrans.com/docs/https-notification-webhooks)

## QA lokal

| Pemeriksaan | Hasil |
| --- | --- |
| `npm run typecheck` | Lulus. |
| `npm test` | 332 tes lulus. |
| `npm run build` dan `npm run build:payments-demo` | Kedua build Vite berhasil. |
| `npm run test:rules` | 59 tes Firestore dan RTDB lulus dengan data sintetis. |
| Worker typecheck, build, dan migrasi D1 lokal | Lulus. Bundle JS sekitar 49 kB. |
| `npm run test:payments` | 7 tes integrasi. Mencakup settlement, penolakan dan kedaluwarsa, signature palsu, nominal berbeda, identitas tidak sah, akses lintas akun, webhook bersamaan, entitlement tunggal, refund, dan pemulihan setelah respons charge hilang. |
| Smoke test proses lokal | Hosting 200, pendaftaran Auth demo 200, dan inventaris Worker 200 dengan token yang diterbitkan Auth demo. |

Jalankan `npm run test:payments` dari root ketika emulator reguler berhenti, agar CLI dapat memulai Auth demo sendiri. Jika Auth demo sudah berjalan, gunakan `npm --prefix payments test`. Kedua perintah membangun bundle sebelum tes.

### CPU dan kuota Cloudflare

Pengukuran Workerd lokal di Windows menggunakan 30 request per jalur dengan fixture Midtrans dan token uji. Profiler V8 menghitung sampel stack bundle Worker pada interval 100 µs. Workerd tail melaporkan nol pada semua request lokal, sehingga nilai tail belum memberi pengukuran CPU per request yang bisa dipakai untuk memvalidasi batas platform.

| Jalur | Estimasi rerata JavaScript handler | Rerata CPU seluruh proses emulator |
| --- | ---: | ---: |
| Checkout | 0,28 ms | 16,15 ms |
| Webhook settlement | 0,23 ms | 23,96 ms |
| Inventaris | 0,12 ms | 10,94 ms |

Rerata profiler belum mencakup seluruh pekerjaan native dan waktu CPU request individual. Angka proses juga mencakup router emulator, D1 lokal, dan pengumpulan tail. Set `PAYMENTS_MEASURE_PROCESS_CPU=1` di PowerShell untuk menyertakan angka proses dalam tes. Batas Workers Free adalah 10 ms CPU per request dan 100.000 request per hari. D1 Free menyediakan 5 juta row read dan 100.000 row write per hari. Checkout baru memakai dua statement D1 pada jalur normal. Klien dapat membaca status lokal dengan backoff dan berhenti polling setelah status akhir. Verifikasi p95 dan kegagalan batas CPU dari telemetry Workers pada tahap integrasi sandbox yang diotorisasi. [Batas Workers](https://developers.cloudflare.com/workers/platform/limits/) · [Kuota D1](https://developers.cloudflare.com/d1/platform/pricing/)

## Persetujuan wali sebelum penggunaan nyata

1. Gunakan sesi akun wali terpisah dengan verifikasi hubungan melalui proses pilot. Worker menerima ID akun wali dan ID penerima berupa UID opak, tanpa akses ke roster atau nilai.
2. Wali melihat SKU, nominal, mata uang, dan ketentuan yang sedang berlaku. Layanan persetujuan mencatat UID wali, UID penerima, SKU, nominal, versi persetujuan, masa berlaku, serta waktu persetujuan atau pencabutan.
3. Gate server menolak pembuatan charge sampai persetujuan aktif tersedia. Penulisan order dan konsumsi persetujuan sekali pakai harus atomik di D1. Retry memakai order dan persetujuan yang sama. QR ditampilkan di sesi wali.
4. Uji pencabutan sebelum charge, persetujuan kedaluwarsa, penggantian nominal, konsumsi serentak, dan refund. Batasi akses ke riwayat persetujuan dan tetapkan masa retensi bersama pengelola pilot.

## Handoff integrasi

1. Jalankan QA Midtrans Sandbox terhubung dengan merchant sandbox untuk memastikan QR PNG, settlement, expiry, notifikasi autentik, dan pemulihan status. QA fase ini memakai respons Midtrans sintetis.
2. Hubungkan UI Creator Shop ke kontrak Worker pada branch integrasi terpisah. Gunakan Firebase ID token dan satu kunci retry per checkout. Segarkan inventaris setelah status D1 menjadi `settled`.
3. Selesaikan gate wali, rekonsiliasi dan pembatasan trafik sebelum penggunaan nyata. Konfigurasi saat ini hanya menerima key sandbox dan hanya mengarah ke host Sandbox.
