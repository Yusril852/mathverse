# Fase 14 — Checklist finishing

Checkpoint awal `f422b93` sudah diverifikasi di `origin/feature/phase14-cloudflare`. Bukti QA Fase 14C tetap tersedia di [runbook](README.md). Fase finishing memakai fixture sintetis di worktree pembayaran dan mempertahankan pembelian nonaktif di pilot sekolah.

## Konfigurasi yang masih diperlukan

- [ ] **Midtrans.** Di dashboard merchant pilih **Sandbox → Settings → Access Keys → Payment**. Gunakan Server Key Sandbox dengan izin tulis Core API. Jika refund diuji melalui dashboard, izin API refund pada key Worker tidak diperlukan. Edit file lokal `payments/.dev.vars.development` dan isi satu baris untuk `MIDTRANS_SERVER_KEY` serta satu baris untuk `MIDTRANS_SIGNATURE_SECRET_KEY`, dalam format `NAMA=nilai`. Gunakan nilai Signature Secret Key di dashboard untuk webhook. Merchant lama dapat menampilkan nilai yang sama pada keduanya. File ini diabaikan Git dan kedua nama dimuat sebagai binding secret Worker. Beri kabar saat file siap tanpa mengirim nilainya. [Midtrans Access Keys](https://docs.midtrans.com/docs/access-keys)
- [ ] **Cloudflare.** Login CLI lokal melalui `npm exec --prefix payments -- cf auth login` dari root worktree pembayaran. Pilih akun Workers Free yang akan dipakai untuk satu Worker QA `mathverse-payments-qa-phase14c` dan satu D1 khusus QA. Deployment ditunda sampai semua prasyarat lengkap. [Cloudflare CLI](https://developers.cloudflare.com/cf/projects/)
- [ ] **Firebase.** Siapkan project Firebase **Spark** khusus dengan ID `mathverse-payments-qa-<suffix>`. Aktifkan Auth email/password, daftarkan satu Web App QA, dan buat dua akun sintetis berbeda untuk penerima dan wali. Konfigurasi Web App dipakai hanya untuk build `payments-qa`. Operator QA memasangkan kedua UID di D1 QA. Gunakan ID project tersebut dan ID D1 QA untuk binding mode `sandbox-qa`. [Firebase Spark](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans)

## Gerbang penerimaan merchant dan CPU

1. Buat satu checkout QRIS dengan persetujuan wali dan selesaikan transaksi dengan simulator resmi Midtrans Sandbox. Verifikasi webhook HTTPS dari merchant, status resmi dan nominal IDR, replay serta duplikasi, satu entitlement, pemakaian kosmetik setelah reload, dan pencabutan entitlement pada full refund. Pulihkan konfigurasi webhook merchant dan tutup endpoint QA setelah pengujian. [Simulator Sandbox](https://docs.midtrans.com/docs/testing-payment-on-sandbox) · [Webhook](https://docs.midtrans.com/docs/https-notification-webhooks) · [Full refund](https://docs.midtrans.com/reference/refund-transaction)
2. Pada Worker QA yang sama, catat versi, jendela pengujian, jumlah request, p50, p95, maksimum CPU, dan outcome `exceededCpu` untuk checkout, webhook, serta inventaris. Bandingkan dengan batas Free 10 ms/request dan rerata JavaScript lokal sebelumnya, 0,38 ms checkout, 0,22 ms webhook, dan 0,15 ms inventaris. Workers Logs membulatkan CPU ke bawah dalam milidetik. [Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/) · [Batas Workers](https://developers.cloudflare.com/workers/platform/limits/)

## Keputusan

**GO untuk QA lokal dengan fixture. NO-GO untuk integrasi final** sampai alur merchant Sandbox, webhook autentik, dan CPU platform terverifikasi.

D1 menjadi sumber entitlement di Creator Shop Sandbox. Firestore pilot memakai inventory tersendiri dan menolak pembuatan, perubahan, dan penghapusan kepemilikan oleh klien. QA menyamakan penggunaan SKU `head_prism` di kedua jalur. Pemakaian entitlement Sandbox dalam avatar pilot di luar Creator Shop memerlukan keputusan arsitektur dan persetujuan terpisah untuk sinkronisasi server-side.

## Bukti finishing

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
