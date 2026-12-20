# Arsitektur

## Lapisan

```
Pages (React)  ->  Components  ->  game/ (Three.js, tanpa React)
      |                                   ^
      v                                   |
 hooks / services  ->  firebase/  ->  Firebase (Auth, Firestore)
                                          ^
                           functions/ (Cloud Functions, tepercaya)
```

- **Pages/Components**: antarmuka dan routing. `GameCanvas` menjadi jembatan React ke engine.
- **game/**: engine independen dari React. Dapat diuji dan dipakai ulang.
- **learning/**: materi, bank soal, penilaian. Logika murni.
- **firebase/**: satu pintu ke Firebase. Mengembalikan `null` bila env belum lengkap, sehingga app tetap bisa dibuka.
- **functions/**: validasi server, XP, order, pembayaran, inventory. Satu-satunya penulis data bernilai (XP, inventory, transaksi).

## Alur data (target)
1. Siswa login (Firebase Auth) lalu membaca profil `users/{uid}`.
2. Siswa menjawab soal; klien mengirim jawaban ke Cloud Function.
3. Function memvalidasi, menghitung XP, menulis `playerProgress`. Klien hanya membaca hasilnya.
4. Pembelian: klien mengajukan, orang tua menyetujui, function membuat transaksi ke payment gateway, webhook terverifikasi mengisi `inventory`.

## Peta fase ke modul

| Fase | Modul utama |
| ---- | ----------- |
| 1 Fondasi | config, firebase, game/engine, game/world, game/avatar |
| 2 Game engine | game/controls, game/camera, game/npc |
| 3 Learning engine | learning/*, game/quests, functions/validation |
| 4 Kingdom | game/world (3 kerajaan), game/npc |
| 5 Avatar dan shop | game/inventory, marketplace |
| 6 QRIS | payments, functions/payments, functions/orders |
| 7 Dashboard | pages/teacher, pages/admin, pages/guardian |

## Keputusan
- React + Vite + TypeScript, Three.js langsung (tanpa react-three-fiber) agar loop dan memori terkendali di HP kelas bawah.
- Code splitting: `three`, `firebase`, `react` dipisah di `vite.config.ts`.
- PWA dan service worker ditambahkan setelah Phase 2 (aset 3D stabil).
