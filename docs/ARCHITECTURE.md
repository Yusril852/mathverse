# Arsitektur

## Lapisan
```
Pages (React) -> Components -> game/ (Three.js, tanpa React)
     |
     v
 services/ -> firebase/ -> Firebase Spark (Auth Google, Firestore, Hosting)
```
- **Pages/Components**: antarmuka, routing, pagar `RequireHome`.
- **game/**: engine independen dari React.
- **school/**, **auth/**: logika murni (parser roster, analitik, username publik, penentuan beranda) yang mudah dites.
- **services/**: satu-satunya tempat membaca/menulis Firestore.
- **functions/**: Cloud Functions, **diparkir** sampai fase pembayaran (butuh Blaze).

## Data
| Koleksi | Isi | Akses |
| ------- | --- | ----- |
| `users` | Identitas privat | Pemilik, admin |
| `publicProfiles` | `publicUsername`, `avatarConfig` | Semua pengguna login (baca) |
| `schoolRosters` | Daftar nama per kelas | Baca: login; tulis: admin |

## Rencana kanal real-time (multiplayer)
Firestore dihitung per baca/tulis, sehingga posisi pemain yang sering berubah akan menghabiskan kuota Spark. Kehadiran dan posisi pemain direncanakan lewat **Firebase Realtime Database** (Fase 4/6), dengan Firestore hanya untuk data jarang berubah (profil, progres). Pemain lain dikenali lewat `publicProfiles` (username samaran dan avatar), tanpa data pribadi.

## Modul game (Fase 4)
```
game/
  engine/    createEngine (renderer, loop, dispose), collision, player (fisika), mathUtils, quality
  camera/    cameraMath, thirdPersonCamera (kamera orang ketiga, peredam eksponensial)
  controls/  keyboard (WASD/panah, Shift, Spasi, E, V)
  avatar/    createAvatar (rig voxel + 9 slot aksesori), animation (idle/walk/run/jump/interact/victory)
  world/     hubWorld (arena uji: collider + objek interaksi), lighting
  interaction.ts   findInteractable
  net/       presence (kontrak RTDB, throttling, interpolasi; BELUM tersambung)
  createGame.ts    perakit sesi permainan (dipakai components/GameCanvas)
```
Aturan: `game/` tidak mengimpor React maupun Firebase. Fisika bersifat murni dan dites; langkah waktu dipecah ≤1/60 detik agar tabrakan akurat di FPS rendah. Tabrakan memakai lingkaran badan terhadap kotak/lingkaran bertinggi; objek lebih rendah dari kaki bisa dilangkahi atau dipijak.

## Kontrak kehadiran multiplayer (disiapkan di Fase 4, dipasang di Fase 6)
Jalur RTDB `presence/{worldId}/{uid}`: `{ x, y, z, rotY, anim, t }` dibulatkan 2 desimal, dikirim paling cepat tiap 100 ms dan hanya bila bergerak, berputar, atau ganti animasi. Pemain lain dirender dengan interpolasi, ditunda 120 ms. Nama tampil dan avatar diambil dari `publicProfiles/{uid}`; `users/{uid}` tidak pernah masuk jalur ini. `onDisconnect().remove()` membersihkan kehadiran. Aturan RTDB dan env `databaseURL` ditambahkan di Fase 6.

## Peta fase
Sumber tunggal: [MASTER_SPEC.md](MASTER_SPEC.md) bagian 13 (6 tahap, 15 fase). Kolom modul adalah perkiraan awal.

| Tahap | Fase | Nama | Modul terkait |
| ----- | ---- | ---- | ------------- |
| I | 1 | Project Foundation & System Architecture | config, firebase, game/engine |
| I | 2 | Authentication & User Management (Google, fondasi multiplayer) | auth, school, services, pages/admin |
| I | 3 | UI/UX & Main Interface | app (feature flag), pages, components, styles |
| II | 4 | Core 3D Game Engine | game/engine, world, avatar, camera |
| II | 5 | Mobile Control & Performance Optimization | game/controls, config (preset grafis) |
| II | 6 | Central Hub & World Navigation (kehadiran RTDB) | game/world, game/net |
| III | 7 | Quest & Interaction Engine | game/npc, game/quests |
| III | 8 | Question Bank & Assessment Engine | learning/questionBank, learning/assessment |
| III | 9 | XP, Level & Achievement | learning, services |
| IV | 10 | Algebra Kingdom | game/world, learning/algebra |
| IV | 11 | Geometry Kingdom | learning/geometry |
| IV | 12 | Statistics Kingdom | learning/statistics |
| V | 13 | Avatar, Inventory & Creator Shop | game/inventory, marketplace |
| V | 14 | QRIS Payment & Guardian Approval (Blaze + Functions) | functions, payments |
| VI | 15 | School Dashboard, Testing & Deployment | pages/admin, pages/teacher, ekspor laporan |

## Keputusan
- React + Vite + TypeScript, Three.js langsung (tanpa react-three-fiber).
- Code splitting: `three`, `firebase`, `react` dipisah di `vite.config.ts`.
- Dua peran saja (`admin`, `student`); admin dikunci pada satu email terverifikasi.
