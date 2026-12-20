# Setup Firebase

1. Buka https://console.firebase.google.com, buat project baru.
2. Build > Authentication > Get started > aktifkan **Email/Password**.
3. Build > Firestore Database > Create database (mode produksi, lokasi `asia-southeast2` Jakarta).
4. Project settings > Your apps > tambah **Web app**. Salin nilai `firebaseConfig`.
5. Salin `.env.example` menjadi `.env.local`, isi enam nilai `VITE_FIREBASE_*`.
6. `cp .firebaserc.example .firebaserc` lalu isi project ID.
7. Terapkan aturan: `npx firebase-tools deploy --only firestore:rules`.
8. Upgrade ke paket **Blaze** (wajib untuk Cloud Functions), lalu `npm --prefix functions install` dan `npx firebase-tools deploy --only functions`.
9. Buat sekolah dan admin pertama: unduh service account (Project settings > Service accounts), lalu
   `cd functions && GOOGLE_APPLICATION_CREDENTIALS=../service-account.json node scripts/bootstrapAdmin.mjs sekolah1 "Nama Sekolah" admin@email.id SandiKuat123`.
   Jangan commit file service account.
10. `npm run dev`, buka `/status`, tekan **Tes koneksi Firebase**.

Hasil `ok` berarti Firestore terjangkau. Pesan "aturan keamanan aktif" itu normal:
aturan Phase 1 menolak semua akses kecuali pembacaan profil sendiri.

## Emulator lokal (tanpa project nyata)

```bash
npm run emulators            # terminal 1
# .env.local: VITE_USE_FIREBASE_EMULATORS=true, enam nilai lain boleh diisi nilai apa saja
npm run dev                  # terminal 2
```

## Aturan rahasia

- Nilai `VITE_*` terlihat oleh siapa pun yang membuka app. API key Firebase memang publik; keamanan ada di Security Rules.
- Secret payment gateway, service account, dan kunci webhook hanya di environment Cloud Functions. Jangan pernah di `.env` frontend.
