# Standar coding

## Bahasa dan alat
- TypeScript `strict`, `noUncheckedIndexedAccess`. Tanpa `any`; pakai `unknown` lalu persempit.
- Prettier mengatur format, ESLint mengatur kualitas. Jalankan `npm run lint && npm run typecheck && npm run test` sebelum commit.
- Impor lewat alias `@/` (contoh `@/firebase/app`). Impor tipe pakai `import type`.

## Penamaan
- Komponen React: `PascalCase.tsx`. Hook: `useXxx.ts`. Modul lain: `camelCase.ts`.
- Konstanta global: `UPPER_SNAKE_CASE`. Nama koleksi hanya dari `COLLECTIONS`.

## Batas modul (dijaga saat code review)
- `game/` tidak mengimpor `pages/`, `components/`, atau `firebase/`. Engine hanya menerima data lewat argumen.
- `learning/` berisi data dan logika murni (mudah dites), tanpa Three.js dan tanpa Firebase.
- Akses Firestore hanya lewat `firebase/` atau `services/`. Komponen tidak memanggil Firestore langsung.
- `import.meta.env` hanya dibaca di `config/env.ts`.

## Aturan kepercayaan (wajib)
- Klien tidak pernah menjadi sumber kebenaran untuk XP, skor, harga, atau status pembayaran. Server (Cloud Functions) yang menghitung dan menulis.
- Item aktif hanya setelah webhook pembayaran terverifikasi di backend.
- Tidak ada secret di kode frontend, log, atau repository.

## Performa 3D
- Satu `Engine` per layar, selalu panggil `dispose()` saat unmount.
- Tidak membuat objek baru (`new Vector3`, dll.) di dalam loop frame.
- Pakai geometri dan material bersama; hindari shader berat. Uji tiap fitur di preset `low`.

## Git
- Commit mengikuti Conventional Commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
- Cabang: `main` (stabil), `feat/<nama>`, `fix/<nama>`. Merge lewat pull request.

## Pengujian
- Logika murni (acak soal, XP, validasi jawaban) wajib punya tes Vitest di sebelah file (`*.test.ts`).
- Setiap modul baru mencantumkan acceptance criteria di deskripsi PR.

## Protokol per fase
Kerjakan hanya fase yang ditugaskan, sesuai [MASTER_SPEC.md](MASTER_SPEC.md) bagian 15. Setiap fase: periksa kode yang ada, jangan merusak fase sebelumnya, tanpa tombol atau menu dekorasi (pakai feature flag), tanpa data pribadi siswa di repo, perbarui `STATUS.md`, `CHANGELOG.md`, dan `HANDOFF.md`, lalu lapor (file, fitur, hasil `typecheck`/`lint`/`test`/`test:rules`/`build`, kendala, persiapan fase berikutnya).
