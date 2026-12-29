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

## Realtime Database (kehadiran multiplayer, Fase 6 Langkah 2)
Opsional: tanpa ini Hub tetap jalan, hanya tanpa pemain lain.
1. Firebase Console > Build > **Realtime Database** > Create Database. Lokasi `asia-southeast1` (Singapura) paling dekat; pilih mode **terkunci** (aturan kita yang membukanya).
2. Salin URL database (mis. `https://NAMA-PROYEK-default-rtdb.asia-southeast1.firebasedatabase.app`) ke `VITE_FIREBASE_DATABASE_URL` di `.env.local`.
3. Deploy aturan dan aplikasi: `npm run build` lalu `npx firebase-tools deploy --only hosting,database`.
4. Buka `/hub` di dua perangkat dengan akun berbeda. Di Console > Realtime Database > Data, node `presence/hub/{uid}` muncul saat Hub terbuka dan hilang saat tab ditutup.
Batas paket Spark: 100 koneksi bersamaan, 10 GB unduhan per bulan, 1 GB penyimpanan.

## Emulator lokal
```bash
npm run emulators              # terminal 1 (butuh Java)
# .env.local: VITE_USE_FIREBASE_EMULATORS=true
npm run dev                    # terminal 2
npm run test:rules             # tes Security Rules Firestore + RTDB (emulator database port 9000)
```
Di emulator Auth, login Google memakai akun tiruan; atur email dan centang terverifikasi di jendela emulator untuk menguji peran admin.

## Catatan keamanan
- Nilai `VITE_*` terlihat di browser; ini normal untuk Firebase. Rules rilis pilot ada di `pilot/firestore.rules`, sesuai `firebase.json`.
- Jangan commit `service-account*.json`, `.env*`, atau file `*daftar_nama*` (sudah di `.gitignore`).
- Siswa membuka dari browser WhatsApp kadang gagal login Google. Arahkan: titik tiga, Buka di Chrome.
