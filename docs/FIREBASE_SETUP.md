# Setup Firebase (paket Spark, gratis)

1. https://console.firebase.google.com: buat project.
2. Build > Authentication > Get started > Sign-in method > aktifkan **Google**. Isi email dukungan.
3. Authentication > Settings > **Authorized domains**: pastikan domain tempat app berjalan ada (localhost sudah ada; tambahkan domain hosting Anda).
4. Build > Firestore Database > Create database (lokasi `asia-southeast2` Jakarta, mode produksi).
5. Project settings > Your apps > tambah **Web app**; salin `firebaseConfig`.
6. `cp .env.example .env.local`, isi enam nilai `VITE_FIREBASE_*`.
7. `cp .firebaserc.example .firebaserc`, isi project ID.
8. Deploy aturan: `npx firebase-tools deploy --only firestore:rules`.
9. `npm run dev`, buka `/status`, tekan **Tes koneksi Firebase**.
10. Login dengan `ysril852@gmail.com` di `/login`. Anda masuk ke `/admin`.
11. Di `/admin` > **Roster**, pilih file `daftar_nama_siswa_kelas_7_2026_2027.txt` dari perangkat Anda, periksa pratinjau, tekan **Simpan ke Firestore**. File tidak disimpan di repo.
12. Siswa login dengan Google, mengisi onboarding, lalu masuk.

Tidak perlu paket Blaze, service account, atau skrip bootstrap.

## Emulator lokal
```bash
npm run emulators              # terminal 1 (butuh Java)
# .env.local: VITE_USE_FIREBASE_EMULATORS=true
npm run dev                    # terminal 2
npm run test:rules             # tes Security Rules
```
Di emulator Auth, login Google memakai akun tiruan; atur email dan centang terverifikasi di jendela emulator untuk menguji peran admin.

## Catatan keamanan
- Nilai `VITE_*` terlihat di browser; ini normal untuk Firebase. Keamanan ada di `firestore.rules`.
- Jangan commit `service-account*.json`, `.env*`, atau file `*daftar_nama*` (sudah di `.gitignore`).
- Siswa membuka dari browser WhatsApp kadang gagal login Google. Arahkan: titik tiga, Buka di Chrome.
