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
