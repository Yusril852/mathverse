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

Buka `/status` untuk melihat env dan tes koneksi Firebase. Buka `/hub` untuk Central Hub 3D.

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

## Struktur

```
src/app          Router dan shell aplikasi
src/config       Env (satu-satunya pembaca import.meta.env)
src/firebase     Init, auth, nama koleksi, tes koneksi
src/game         Engine Three.js: engine, world, avatar, camera, controls, npc, quests, inventory, effects
src/learning     Materi, bank soal, penilaian
src/marketplace  Creator Shop (Phase 5)
src/payments     Klien pembayaran QRIS (Phase 6)
src/pages        student, teacher, admin, guardian
functions/       Cloud Functions: payments, orders, inventory, validation (Phase 6)
prototype/       Prototipe satu file HTML sebagai acuan gameplay
docs/            ARCHITECTURE, FIREBASE_SETUP, CODING_STANDARDS, STATUS
```

## Deploy

```bash
npm run build
npx firebase-tools login
cp .firebaserc.example .firebaserc   # isi project ID
npx firebase-tools deploy --only hosting,firestore:rules
```

## Dokumen

- [Arsitektur](docs/ARCHITECTURE.md)
- [Setup Firebase](docs/FIREBASE_SETUP.md)
- [Standar coding](docs/CODING_STANDARDS.md)
- [Status fase](docs/STATUS.md)
