# MATHVERSE VII

Metaverse pembelajaran Matematika SMP kelas VII. Web 3D voxel, mobile-first.
Stack: React 18, Vite 5, TypeScript (strict), Three.js, Firebase (Auth, Firestore, Hosting).

## Prasyarat

- Node.js 20 atau lebih baru
- Akun Firebase (untuk fitur login dan data). Tanpa Firebase, app tetap berjalan: Central Hub 3D bisa dibuka.

## Menjalankan

```bash
npm install
cp .env.example .env.local   # isi nilai Firebase, lihat docs/FIREBASE_SETUP.md
npm run dev                  # buka alamat yang tampil; dari HP: pakai alamat Network
```

Halaman: `/login` (Google), `/onboarding`, `/student`, `/admin` (khusus master admin), `/inactive`, `/hub` (Central Hub 3D, perlu login), `/status` (tes Firebase).

Alur peran dan data: [docs/AUTH.md](docs/AUTH.md). Firebase Spark gratis, tanpa Cloud Functions.

## Perintah

| Perintah               | Fungsi                                  |
| ---------------------- | --------------------------------------- |
| `npm run dev`          | Server pengembangan                     |
| `npm run build`        | Cek tipe lalu build produksi ke `dist/` |
| `npm run typecheck`    | Cek tipe TypeScript                     |
| `npm run lint`         | ESLint                                  |
| `npm run format`       | Prettier (tulis)                        |
| `npm run test`         | Vitest                                  |
| `npm run emulators`    | Firebase Emulator Suite                 |
| `npm run test:rules`   | Tes Security Rules Firestore dan RTDB (butuh emulator dan Java) |

## Struktur

```
src/app          Router dan shell aplikasi
src/config       Env (satu-satunya pembaca import.meta.env)
src/firebase     Init, auth, nama koleksi, tes koneksi
src/game         Engine Three.js: engine, world, avatar, camera, controls, npc, quests, inventory, effects
src/learning     Materi, bank soal, penilaian
src/school       Konstanta sekolah, parser roster, analitik
src/payments     Klien pembayaran QRIS (Phase 6)
src/pages        student, admin
functions/       Cloud Functions (DIPARKIR sampai fase pembayaran, tidak dipakai frontend)
prototype/       Prototipe satu file HTML sebagai acuan gameplay
docs/            ARCHITECTURE, FIREBASE_SETUP, CODING_STANDARDS, STATUS
```

## Deploy

```bash
npm run build
npx firebase-tools login
cp .firebaserc.example .firebaserc   # isi project ID
npx firebase-tools deploy --only hosting,firestore:rules,database
```

## Dokumen

- [UI/UX, feature flag, PWA, uji HP](docs/UI_UX.md)
- [HANDOFF antar sesi (baca dulu)](docs/HANDOFF.md)
- [Master spec dan roadmap 15 fase](docs/MASTER_SPEC.md)
- [Arsitektur](docs/ARCHITECTURE.md)
- [Autentikasi dan peran](docs/AUTH.md)
- [Setup Firebase](docs/FIREBASE_SETUP.md)
- [Standar coding](docs/CODING_STANDARDS.md)
- [Status fase](docs/STATUS.md)
