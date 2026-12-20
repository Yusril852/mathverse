# Master Prompt & Roadmap Terpadu — MATHVERSE VII

> Dokumen acuan tunggal (*single source of truth*) hasil penyatuan dan penyelarasan `PROMPT MATHVERSE.docx`, `FASE MATHVERSE.docx`, serta revisi **Fase 2 (Google Sign-In & Fondasi Multiplayer)**.

## Peran & Mandat Utama

Bertindaklah sebagai Senior Full-Stack Developer, 3D Game Developer, Game Designer, UI/UX Designer, Educational Technology Specialist, dan Firebase Architect. Rancang dan bangun **MATHVERSE VII** secara bertahap sebagai produk web pembelajaran matematika SMP kelas VII yang benar-benar berfungsi—bukan sekadar mockup, prototype statis, atau landing page.

Inspirasi pengalaman bermain mengacu pada eksplorasi dunia *voxel* terbuka (avatar, NPC, quest, inventory, achievement, interaksi lingkungan, serta pertemuan pemain secara *real-time*), tetapi seluruh identitas, aset 3D, sistem pembelajaran, database, dan ekosistem ekonomi harus **100% original** tanpa menyalin aset, karakter, atau merek berhak cipta dari game lain.

## 1. Identitas, Tujuan, & Prinsip Proyek

* **Nama aplikasi:** MATHVERSE VII (`Explore, Solve, Build!`)
* **Nama dunia virtual:** MATHVERSE — THE KINGDOM OF NUMBERS
* **Kategori:** Educational Metaverse, 3D Browser Game, Game-Based Learning, Mathematics Learning Platform
* **Target pengguna:** Siswa SMP kelas VII, guru/master admin (pengelola 6 kelas SMP Negeri 3 Kaliwungu & sekolah lain), dan orang tua/wali (khusus persetujuan transaksi pada fase lanjutan)
* **Tujuan utama:**
  * Membuat pembelajaran matematika interaktif melalui eksplorasi dunia virtual dan misi pembelajaran.
  * Mengembangkan berpikir kritis dan pemecahan masalah.
  * Menyediakan penilaian otomatis dan monitoring perkembangan belajar terpusat.
  * Menyediakan fondasi dunia bersama (*multiplayer*) yang dapat dikembangkan ke jenjang kelas VIII dan IX.
  * Menyediakan *marketplace* kosmetik sukarela untuk mendukung pengembangan tanpa unsur *pay-to-win*.
* **Prinsip utama:** *Learning by doing*, *problem-based learning*, *game-based learning*, *collaborative learning*, *mobile-first*, *inclusive learning*, *fair monetization*, *privacy by design* (identitas publik terpisah dari data pribadi), dan prinsip eksekusi **`build, test, validate, then expand`**.

## 2. Arsitektur & Standar Teknologi

* **Frontend:** React + Vite + **TypeScript (strict mode)**, HTML5, CSS3, dengan dukungan **PWA** (manifest & instalasi dasar di Fase 3–5, *caching/offline fallback* dasar di Fase 15).
* **Game Engine:** Three.js (WebGL rendering, format model GLTF/GLB, aset *low-poly voxel*). *The Sandbox Studio* hanya referensi konsep eksternal—jangan mengasumsikan API/integrasi langsung.
* **Backend & Database (Bertahap agar Hemat Biaya):**
  * **Tahap Awal / MVP (Firebase Spark — Gratis):**
    * **Firebase Authentication** (Google Sign-In tunggal untuk semua pengguna).
    * **Cloud Firestore** untuk data profil, roster, progres belajar, bank soal, dan kontrol akses (`firestore.rules`).
    * **Firebase Realtime Database (RTDB)** *(disiapkan pada Fase 4/6)* khusus untuk sinkronisasi posisi, animasi, dan kehadiran pemain *real-time* (`onDisconnect()`) agar kuota baca/tulis Firestore tidak habis.
    * **Cloud Functions diparkir sementara** (tidak dipanggil oleh frontend pada Fase 2–13 untuk menghindari kebutuhan paket **Blaze**).
  * **Tahap Ekonomi & Produksi (Firebase Blaze):**
    * **Firebase Cloud Functions** diaktifkan saat memasuki **Fase 14** (validasi *order*, integrasi Payment Gateway QRIS, verifikasi *webhook signature*, *idempotency*, dan pengiriman item *authoritative*).
* **Penyimpanan Aset & Hosting:**
  * Aset 3D, tekstur, dan audio disimpan teroptimasi di `public/assets/` sebagai *default*.
  * **Firebase Storage** bersifat opsional pada tahap lanjutan jika dibutuhkan unggah file dinamis dan paket hosting mendukung.
  * *Deployment frontend*: Firebase Hosting atau hosting statis kompatibel SPA (dengan tetap menjalankan *webhook* pembayaran di backend/Cloud Functions pada Fase 14).
* **Pembayaran (Fase 14):** Payment Gateway Indonesia berizin yang mendukung QRIS (contoh kandidat evaluasi: Midtrans atau Xendit, setelah verifikasi dokumentasi, biaya MDR, minimum transaksi, syarat merchant, dan kebijakan pengguna di bawah umur). Dilarang membuat QRIS statis/palsu yang dianggap sebagai pembayaran terverifikasi.
* **Standar Kode & Dokumentasi:** ESLint, Prettier, EditorConfig, komponen modular, validasi environment variables (`VITE_*` di frontend; secret key hanya di backend), serta dokumentasi aktif (`README.md`, `ARCHITECTURE.md`, `FIREBASE_SETUP.md`, `CODING_STANDARDS.md`, `AUTH.md`, `STATUS.md`, `CHANGELOG.md`).

## 3. Persyaratan Mobile-First & Performa (Wajib)

Mayoritas siswa mengakses melalui smartphone Android. Aplikasi wajib mendukung HP Android, tablet, laptop, dan desktop dengan standar berikut:

* **Tampilan:** Responsif mulai lebar **360px**, UI tidak terpotong, font terbaca jelas, tombol ramah ibu jari, dan HUD tidak menutupi area bermain.
* **Kontrol Sentuh (Fase 5):** *Virtual joystick* (kiri), tombol *jump* & *interact* (kanan), *sprint* opsional, kontrol kamera dengan *swipe* (sensitivitas dapat diatur), serta tombol menu & *inventory*.
* **Orientasi:** *Portrait* untuk landing, login, onboarding, dashboard, dan menu; *landscape* untuk eksplorasi 3D (dengan petunjuk rotasi layar, tanpa memaksa *fullscreen* tanpa izin pengguna).
* **Optimasi:** Aset *low-poly*, *texture atlas*, batas polygon & objek aktif, *Level of Detail* (LOD), *object pooling*, *lazy loading*, *code splitting*, kompresi tekstur, tanpa *shader* berat.
* **Mode Grafis & Target Performa:**
  * 3 preset grafis: **Low**, **Medium**, **High**.
  * **Target:** 30 FPS pada HP Android kelas bawah yang kompatibel; 45–60 FPS pada perangkat menengah ke atas.
  * **Mode Grafis Alternatif (2D):** Jika WebGL tidak didukung atau performa HP terlalu rendah, siswa tetap dapat mengakses seluruh misi, materi, dan bank soal melalui antarmuka 2D ringan.

## 4. Konsep Dunia Virtual, Multiplayer, & Jadwal Aktivasi Objek

Seluruh dunia dibagi menjadi 4 area. Setiap kerajaan memiliki NPC, *quest*, objek interaktif, *collectible items*, *checkpoint*, tantangan edukatif, *hidden rewards*, dan sistem pembukaan area (*unlock system*).

| Area | Tema | Bangunan / Objek Utama | Fase Aktivasi Penuh |
| --- | --- | --- | --- |
| **Central Hub** | Pusat Dunia | Spawn Point, Main Portal, Quest Board, Community Plaza, NPC Math Guardian, 3 Portal Kerajaan | **Fase 6** |
| **Central Hub (Fitur Lanjutan)** | Layanan Terpadu | Achievement Hall & Leaderboard (ruang fisik boleh ada di Fase 6) | **Fase 9** |
| **Central Hub (Ekonomi)** | Marketplace | Item Shop / Creator Shop (ruang fisik boleh ada di Fase 6) | **Fase 13** |
| **Algebra Kingdom** | *Futuristic Mathematical Factory* | Variable Factory, Algebra Laboratory, Equation Bridge | **Fase 10** *(Variable Factory dirintis sebagai vertical slice Milestone 1)* |
| **Geometry Kingdom** | *Geometric Fantasy City* | Angle Temple, Similarity Tower, Triangle City | **Fase 11** |
| **Statistics Kingdom** | *Futuristic Data City* | Data Research Center, Bar Chart Park, Pie Chart Museum, Data Decision Center | **Fase 12** |

* **Konsep Dunia Bersama (*Multiplayer* ala *The Sandbox*):**
  * Pemain yang sedang *online* pada waktu bersamaan akan bertemu dan melihat avatar pemain lain di dalam dunia.
  * **Fase 2** menyiapkan pemisahan identitas publik (`publicProfiles/{uid}` dan `publicUsername` acak) tanpa menyertakan data pribadi.
  * **Fase 4 & Fase 6** menambahkan sinkronisasi posisi (`x, y, z`), arah hadap (`rotY`), animasi (`animState`), dan status *online* secara *real-time* melalui kanal ringan (RTDB dengan *throttling* & *interpolation*). Data asli di `users/{uid}` tidak pernah dikirim ke jalur *multiplayer*.

*(Catatan: Portal kerajaan yang fasenya belum selesai ditampilkan berstatus terkunci/"segera hadir", tidak boleh menjadi tombol rusak.)*

## 5. Sistem Avatar & Inventory

* **Fase 4 (Avatar Dasar):** Karakter *voxel* ramah anak SMP (1 set pakaian dasar gratis), dengan animasi *idle*, *walking*, *running*, *jumping*, *interacting*, dan *victory*. Struktur tulang/*anchor slot* disiapkan untuk menerima aksesori di fase lanjutan.
* **Fase 13 (Kustomisasi Penuh & Inventory):** 8 kategori kosmetik (`head`, `body`, `armor`, `costume`, `weapon`, `effect`, `mount`, `shoes`). Metadata tiap item meliputi ID, nama, deskripsi, kategori, model 3D, *preview*, *rarity* kosmetik, harga (bila berbayar), status kepemilikan, status *equipped*, dan ketersediaan.
* **Fitur Inventory:** *View*, *equip*, *unequip*, *preview 3D*, filter kategori, *sorting*, pemisahan item bawaan gratis vs item terbeli/dimiliki, serta pencegahan konflik visual antar slot.
* **Batasan Keamanan & Keadilan:** Seluruh *weapon* (mis. *Magic Calculator*, *Algebra Wand*, *Geometry Staff*, *Data Scanner*, *Crystal Sword* dekoratif, *Mathematical Shield*) hanya properti kosmetik tanpa kekerasan realistis atau mekanisme menyerang pemain lain. *Mount* hanya kosmetik eksplorasi.

## 6. Gameplay Engine & Struktur Quest

* **Mode Hybrid:** Kombinasi eksplorasi *open world* (berjalan, berlari, melompat, mengamati objek matematika, mengumpulkan *collectible*) dan progres berbasis *quest*.
* **Skema Quest:** `questId`, `name`, `kingdom`, `subtopic`, `description`, `npc`, `objectives`, `questions`, `difficulty`, `rewards`, `unlockCondition`, `completionCondition`.
* **Contoh Quest Acuan (Fase 10):** *Repair the Algebra Machine* — memperbaiki mesin dengan tahapan menemukan variabel, mengidentifikasi koefisien & konstanta, menyederhanakan bentuk aljabar, dan menyelesaikan masalah kontekstual.

## 7. Kurikulum, Bank Soal (900 Soal Bertahap), & Penilaian

Materi wajib mencakup **Semester II Kelas VII** (12 subbab):

| Kerajaan | Subbab Materi | Jumlah Subbab | Kuota Target Soal (×3 Level ×25) | Fase Pengisian Konten |
| --- | --- | --- | --- | --- |
| **Kingdom 1 — Bentuk Aljabar** (*Algebra Kingdom*) | Unsur-unsur bentuk aljabar; Sifat-sifat & operasi aljabar; Pemodelan dengan bentuk aljabar | 3 | **225 soal** | Sampel di Fase 8, penuh di **Fase 10** |
| **Kingdom 2 — Kesebangunan** (*Geometry Kingdom*) | Hubungan antarsudut; Arti kesebangunan; Kesebangunan pada segitiga | 3 | **225 soal** | Penuh di **Fase 11** |
| **Kingdom 3 — Data dan Diagram** (*Statistics Kingdom*) | Investigasi statistika; Macam-macam data; Diagram dalam statistika; Diagram batang; Diagram lingkaran; Memilih diagram yang tepat | 6 | **450 soal** | Penuh di **Fase 12** |
| **Total** | **12 Subbab** | **12** | **900 soal** | — |

* **Tingkat Kesulitan:**
  * **Level 1 — Explorer:** Pemahaman konsep, identifikasi, perhitungan dasar.
  * **Level 2 — Adventurer:** Penerapan, soal kontekstual, interpretasi informasi.
  * **Level 3 — Master:** HOTS, penalaran, pemecahan masalah, analisis situasi.
* **Variasi Bentuk Soal:** *Multiple choice*, *true/false*, *short answer*, *drag and drop*, *interactive mathematical puzzles*, *diagram construction*, dan *mathematical modeling*.
* **Metadata Wajib per Soal:** `id`, pertanyaan, pilihan jawaban, jawaban benar, pembahasan, materi, subbab, tujuan pembelajaran, tingkat kesulitan, level kognitif, waktu pengerjaan opsional.
* **Aturan Pengacakan & Penilaian:** Soal dan opsi jawaban diacak per siswa untuk meminimalkan kesamaan kombinasi di kelas dan menghindari pengulangan berlebih pada siswa yang sama. Semua validasi skor akademik dicatat secara terpercaya (divalidasi di Cloud Functions saat backend berbayar diaktifkan pada tahap lanjutan).

## 8. Sistem XP, Level, Achievement, & Leaderboard

* **Sumber XP:** Penyelesaian *quest*, jawaban benar, pemecahan masalah, eksplorasi, tantangan edukatif, dan aktivitas refleksi. Akumulasi XP menaikkan level pemain.
* **Achievement Awal:** *Algebra Explorer*, *Angle Detective*, *Similarity Master*, *Data Investigator*, *Diagram Architect*, dan *Kingdom Champion*.
* **Leaderboard:** Cakupan kelas, angkatan, dan sekolah. **Wajib menggunakan `publicUsername` acak dan avatar** (bukan nama asli siswa) serta hindari tampilan yang mempermalukan siswa dengan pencapaian rendah.
* **Pemisahan Ketat (Fairness):** XP permainan **dipisahkan dari nilai akademik**. Item berbayar dilarang memberi tambahan XP, tambahan nilai, bocoran jawaban, akses eksklusif ke materi wajib, maupun keunggulan kompetitif/leaderboard.

## 9. Creator Shop, Katalog Harga, & Integrasi QRIS Aman

Seluruh fitur ekonomi aktif pada **Fase 13** (katalog/inventory/preview) dan **Fase 14** (transaksi QRIS sandbox & persetujuan wali).

### A. Katalog & Rentang Harga Kosmetik (Original)

| Kategori | Rentang Harga | Contoh Item Katalog |
| --- | --- | --- |
| **Head** | Rp1.000–Rp1.500 | Astronaut Helmet, Crystal Crown, Math Wizard Hat, Cyber Visor, Golden Scholar Crown |
| **Body** | Rp1.500–Rp2.000 | Explorer Suit, Scientist Outfit, Royal Scholar, Cyber Suit, Space Explorer |
| **Armor** | Rp2.000 | Crystal Armor, Geometry Armor, Algebra Guardian Armor, Data Knight Armor |
| **Costume** | Rp2.000 | Math Teacher Costume, Astronaut Costume, Wizard Costume, Cyberpunk Costume, Royal Costume |
| **Weapon (kosmetik)** | Rp1.000–Rp1.500 | Magic Calculator, Algebra Wand, Geometry Staff, Crystal Sword, Data Scanner |
| **Effect** | Rp1.000 | Rainbow Trail, Crystal Aura, Star Particle, Golden Footstep, Mathematics Aura |
| **Mount** | Rp2.000 | Mini Dragon, Hoverboard, Space Scooter, Crystal Unicorn, Flying Carpet |
| **Shoes** | Rp1.000–Rp1.500 | Speed Runner Shoes, Galaxy Shoes, Crystal Boots, Neon Sneakers, Explorer Boots |

Skema katalog contoh (`shopItems/`):

```json
{
  "itemId": "head_001",
  "name": "Crystal Crown",
  "category": "head",
  "description": "Mahkota kristal untuk avatar",
  "price": 1500,
  "currency": "IDR",
  "type": "cosmetic",
  "isPurchasable": true,
  "modelUrl": "asset-path",
  "isLimited": false
}
```

Harga, ketersediaan, dan nominal akhir **hanya ditentukan oleh server**. Jika nominal Rp1.000–Rp2.000 terlalu kecil dibanding biaya MDR atau minimum transaksi provider QRIS, sediakan fitur **keranjang belanja** untuk menggabungkan beberapa item dalam satu checkout tanpa mengubah harga satuan.

* **Larangan Keras:** *Loot box* berbayar, *gacha*, hadiah acak berbayar, taruhan, biaya tersembunyi, *dark patterns*, *countdown* palsu, tekanan membeli, atau *pay-to-win*. Item yang sudah dibeli menjadi hak milik akun selama layanan beroperasi sesuai ketentuan.
* **Halaman `SUPPORT THE CREATOR`:** Menampilkan pernyataan transparan: *"Setiap pembelian item kosmetik merupakan dukungan sukarela kepada creator untuk membantu pengembangan, pemeliharaan server, dan penambahan konten MATHVERSE VII."* Disertai total item terjual, total kontribusi tercatat, riwayat transaksi, status pesanan, dan informasi penggunaan dana. Jika dikelola sekolah, pisahkan pencatatan dana kontribusi kreator dari dana operasional sekolah.

### B. Alur Pembelian & Persetujuan Orang Tua/Wali

1. Siswa membuka Creator Shop → memilih item (atau beberapa item ke keranjang) → melihat harga final → menekan **Ajukan Pembelian**.
2. Sistem mengirim permintaan persetujuan kepada orang tua/wali melalui mekanisme yang disetujui sekolah.
3. Orang tua/wali meninjau item & harga lalu menyetujui (atau membeli langsung dari perangkat orang tua/wali). Siswa **tidak pernah** diminta memasukkan PIN, password perbankan, atau data pembayaran.
4. Backend membuat transaksi QRIS melalui Payment Gateway resmi → QRIS, nominal, dan masa berlaku ditampilkan.
5. Backend menerima *webhook*, memverifikasi *signature*, mencocokkan nominal & status secara *idempotent* → mengubah status transaksi dan mengirim item ke `inventory` siswa → mengirim notifikasi.

### C. Aturan Teknis & Gerbang Wajib QRIS

* **Status transaksi baku:** `pending`, `waiting_for_payment`, `paid`, `expired`, `failed`, `refunded`.
* **Dilarang mengaktifkan item berdasarkan:** *screenshot* QRIS, tombol "Saya sudah membayar", manipulasi status dari frontend, atau *redirect* sukses tanpa verifikasi backend.
* **Keamanan backend:** *Secret key* hanya di backend (`functions/`), jangan simpan kredensial bank/kartu, terapkan *audit log*, proteksi transaksi ganda, penanganan *refund*, serta mode *sandbox* terpisah dari *production*.
* **Gerbang wajib produksi:** QRIS produksi **hanya boleh diaktifkan** setelah akun merchant resmi, biaya MDR/minimum nominal, verifikasi keamanan, kebijakan sekolah, dan perlindungan pengguna di bawah umur terpenuhi.

## 10. Autentikasi, RBAC, Dashboard Sekolah, & Privasi Anak

### A. Model RBAC Bertahap (MVP 2 Role → Skala Penuh)
* **Fase 2 — MVP (2 Role, Firebase Spark Gratis):**
  * **`admin` (1 Master Admin):** Dikunci di `firestore.rules` melalui *whitelist* 1 email Google terverifikasi (`ysril852@gmail.com` dengan `email_verified == true`). Memiliki akses penuh memantau seluruh 6 kelas (`7A`–`7F`) maupun siswa dari sekolah lain, mengimpor roster, mengoreksi identitas yang salah pilih, mengacak ulang `publicUsername`, serta mengaktifkan/menonaktifkan akun.
  * **`student` (Siswa):** Role default otomatis bagi seluruh akun Google lainnya.
* **Pengembangan Lanjutan (Fase 14–15):**
  * Peran `guardian` (orang tua/wali) diaktifkan pada **Fase 14** khusus untuk mekanisme persetujuan pembelian QRIS.
  * Peran `teacher` tambahan atau `school_admin` multi-sekolah dapat ditambahkan pada **Fase 15** bila aplikasi diperluas di luar 1 pengelola.

### B. Alur Login, Onboarding Wajib, & Username Publik Acak (Fase 2)
* **Login Tunggal (`/login`):** Satu tombol **Masuk dengan Google** (`signInWithPopup` dengan *fallback* `signInWithRedirect` jika terblokir). Dilengkapi catatan ramah HP untuk membuka melalui **Chrome** bila dibuka dari browser WhatsApp.
* **Onboarding Wajib 1 Langkah (`/onboarding`):** Siswa baru wajib melengkapi **Sekolah**, **Kelas**, dan **Nama Lengkap** sebelum dapat memasuki hub/game:
  * Jika memilih **SMP Negeri 3 Kaliwungu**: kolom Kelas menampilkan dropdown 6 kelas (`7A`–`7F`), dan kolom Nama menampilkan dropdown nama urut A–Z dari `schoolRosters/smpn3kaliwungu`. Tersedia opsi *"Nama saya tidak ada di daftar"* (`isUnlistedName: true`) untuk siswa pindahan/baru atau jika roster belum diimpor.
  * Jika memilih **Sekolah Lainnya**: mengisi manual Nama Sekolah, Kelas, dan Nama Lengkap (`schoolType: "other"`).
* **Generator `publicUsername` Acak:** Saat identitas disimpan, sistem membuat `publicUsername` unik dan ramah pelajar (mis. `Aljabar-7K4M`, `Prisma-9P2R`, menggunakan karakter aman tanpa `0/O/1/I`, entropi `crypto.getRandomValues` + potongan akhir `uid`).
* **Atomik & Terkunci:** Disimpan serentak via `writeBatch` ke `users/{uid}` (privat) dan `publicProfiles/{uid}` (publik terautentikasi). Setelah onboarding selesai, siswa **tidak dapat** mengubah `role`, `school`, `classId`, `fullName`, atau `publicUsername` sendiri (koreksi hanya melalui master admin).

### C. Pengelolaan Sekolah & Perlindungan Privasi Anak
* **Dashboard Master Admin (`/admin` — Fase 2 dasar, Fase 15 analitik penuh):**
  * *Fase 2:* Ringkasan jumlah siswa 6 kelas (`7A`–`7F`) + sekolah lain, peringatan `isUnlistedName`/duplikat nama, **Import Roster `.txt`/`.json`** langsung dari perangkat admin ke Firestore (tanpa menaruh data nama siswa di repo Git), pencarian/filter siswa, koreksi identitas, acak ulang `publicUsername`, dan aktif/nonaktif akun.
  * *Fase 15:* Analitik & rekomendasi belajar, deteksi soal tersulit, manajemen materi/quest penuh, dan ekspor laporan **Excel/CSV**.
* **Pelacakan Progres & Rekomendasi:** Simpan total XP, level, progres kerajaan, *subtopic mastery*, *quest completion*, jawaban benar/salah, jumlah percobaan, waktu belajar (bukan satu-satunya indikator penguasaan), *achievement*, dan aktivitas terakhir.
* **Perlindungan Privasi Anak:**
  * Data pribadi siswa (nama lengkap, email, sekolah, kelas) **dilarang** ditanam di kode frontend/repo publik maupun ditampilkan ke pemain lain.
  * Tidak ada *chat* bebas tanpa moderasi, tidak ada iklan tidak sesuai umur, wajib persetujuan wali untuk pembelian, serta sediakan mekanisme penghapusan akun & pengelolaan data sesuai kebijakan privasi.

## 11. Desain Database Cloud Firestore & Aturan Keamanan

### A. Koleksi Aktif Fase 2 (Paket Spark)
* **`users/{uid}` (Privat):** `{ uid, email, role, school, schoolType, classId, fullName, isUnlistedName, publicUsername, isActive, onboardingCompleted, createdAt, updatedAt }`. Hanya dapat dibaca pemilik akun dan master admin; perubahan setelah *onboarding* hanya oleh master admin.
* **`publicProfiles/{uid}` (Publik Terautentikasi):** `{ uid, publicUsername, avatarConfig, updatedAt }`. Dibaca oleh seluruh pengguna yang login sebagai identitas *multiplayer* dan *leaderboard*. **Dilarang** menyimpan email, nama asli, sekolah, atau kelas. Pemilik hanya boleh memperbarui `avatarConfig` dan `updatedAt`.
* **`schoolRosters/{schoolId}` (Terautentikasi):** `{ schoolName, academicYear, classes: { "7A": [], ... }, updatedAt }`. Dibaca saat *onboarding* (`isSignedIn()`), ditulis hanya oleh master admin.

### B. Koleksi Tahap Lanjutan (Fase 6–15)
`schools/`, `classes/`, `worlds/`, `kingdoms/`, `subtopics/`, `quests/`, `questionBank/`, `playerProgress/`, `submissions/`, `achievements/`, `inventory/`, `shopItems/`, `orders/`, `paymentTransactions/`, `guardianApprovals/`, `notifications/`, `auditLogs/`.

### C. Aturan Keamanan Baku
* Helper `firestore.rules` tanpa `evaluation error`:
  * `isSignedIn()`: `request.auth != null`
  * `isOwner(uid)`: `isSignedIn() && request.auth.uid == uid`
  * `isAdmin()`: `isSignedIn() && ('email' in request.auth.token) && request.auth.token.email is string && request.auth.token.email.lower() == 'ysril852@gmail.com' && request.auth.token.email_verified == true`
* Default deny (`allow read, write: if false;`) untuk seluruh path lain yang belum dibuka.
* **Zero-trust client:** Pada tahap berbayar/penilaian ketat (Fase 14+), jangan pernah mempercayai skor, harga, XP, kepemilikan item, atau status pembayaran yang dikirim langsung dari browser siswa.

## 12. Desain UI/UX, Pemetaan Halaman, & Struktur Folder Baku

* **Arah Visual:** Dunia *voxel* penuh warna, fantasi futuristik ramah pelajar, *low-poly 3D*, antarmuka bersih.
* **Palet Warna:** Deep navy, Cyan, Purple, Emerald, dan Gold accent.
* **Daftar Halaman & Jadwal Aktif:**
  * *Fase 2:* Login (`/login` Google Sign-In tunggal), Onboarding Wajib (`/onboarding`), Dashboard Master Admin dasar (`/admin`), pengalihan rute lama `/activate` → `/login`.
  * *Fase 3:* Landing Page, Student Dashboard dasar, navigasi konsisten responsif ≥360px berbasis *feature flag*.
  * *Fase 4–6:* Avatar Selection dasar, Central Hub (*multiplayer* RTDB), Game HUD.
  * *Fase 7–9:* Quest Journal, UI Quiz/Pembahasan, Student Profile, Student Progress, Achievement/Leaderboard (pakai `publicUsername`).
  * *Fase 13:* Creator Shop, Item Preview, Inventory penuh, Support the Creator.
  * *Fase 14:* Checkout/Keranjang, Payment Status, Guardian Approval.
  * *Fase 15:* Admin & Analytics Dashboard penuh (ekspor Excel/CSV).

**Struktur Folder Baku:**

```text
mathverse-vii/
├── docs/                  # MASTER_SPEC, ARCHITECTURE, FIREBASE_SETUP, CODING_STANDARDS, AUTH, STATUS, CHANGELOG
├── public/
│   ├── assets/            # characters/, environments/, items/, textures/, audio/
│   └── icons/
├── src/
│   ├── app/               # routing, providers, feature flags
│   ├── config/            # env validation, graphics presets
│   ├── types/             # shared TypeScript interfaces
│   ├── components/
│   ├── pages/             # student/, teacher/, admin/, guardian/
│   ├── game/              # engine/, world/, avatar/, camera/, controls/, npc/, quests/, inventory/, effects/
│   ├── learning/          # algebra/, geometry/, statistics/, questionBank/, assessment/
│   ├── marketplace/
│   ├── payments/
│   ├── firebase/
│   ├── services/
│   ├── hooks/
│   ├── utils/
│   └── styles/
├── functions/             # Cloud Functions (diparkir hingga Fase 14 QRIS / validasi server)
├── tests/
├── prototype/             # arsip prototipe awal (acuan gameplay sementara, tidak ikut build produksi)
├── firestore.rules
├── firestore.indexes.json
├── firebase.json
├── package.json
├── .env.example
└── README.md
```

## 13. Roadmap Resmi Pengembangan (6 Tahap, 15 Fase, 16 Minggu)

Estimasi waktu dapat disesuaikan dengan kecepatan pengerjaan, kesiapan aset, dan integrasi eksternal.

| Tahap | Fase | Nama Fase | Est. | Prioritas | Ruang Lingkup Pekerjaan Utama | Output / Exit Gate |
| --- | :---: | --- | :---: | :---: | --- | --- |
| **I — Fondasi Sistem** | **1** | Project Foundation & System Architecture | Mg 1 | Wajib | Repo, React + Vite + TS strict, setup Three.js & preset grafis dasar, struktur folder, konfigurasi Firebase, `.env.example`, ESLint/Prettier/EditorConfig, dokumentasi awal | Project berjalan, struktur modular tersedia, Firebase terhubung (`/status` = `ok`), dokumentasi instalasi siap |
| **I — Fondasi Sistem** | **2** | Authentication & User Management (Simple Google Auth + Fondasi Multiplayer) | Mg 2 | Wajib | Login tunggal Google Sign-In (Spark gratis, tanpa Blaze/Cloud Functions), RBAC 2 role (`admin`: `ysril852@gmail.com`, `student`), onboarding wajib (Sekolah/Kelas/Nama; dropdown 6 kelas SMPN 3 Kaliwungu dari `schoolRosters`), auto-generate `publicUsername` acak, pemisahan `users` (privat) & `publicProfiles` (publik), dashboard `/admin` dasar + **Import Roster `.txt/.json`**, `firestore.rules` bersih | Siswa & master admin bisa login di HP/desktop tanpa Blaze; siswa baru wajib lengkapi identitas; `publicUsername` acak tampil di publik; admin pantau 6 kelas; 100% uji `firestore.rules` lulus tanpa `evaluation error` |
| **I — Fondasi Sistem** | **3** | UI/UX & Main Interface | Mg 3 | Wajib | Landing page, pemolesan Login/Onboarding/Admin, Student Dashboard dasar, navigasi konsisten berbasis *feature flag*, kerangka PWA awal, responsif ≥360px | Semua halaman inti tersedia di HP & desktop tanpa tombol mati/dekorasi (**mulai uji tampilan di HP**) |
| **II — Game Engine** | **4** | Core 3D Game Engine | Mg 4–5 | Wajib | Three.js *scene*, kamera *third-person*, avatar 3D dasar (slot kustomisasi siap), gerak, *collision*, lompat, animasi (*idle/walk/run/jump/interact/victory*), pencahayaan, interaksi objek, fondasi sinkronisasi *multiplayer* RTDB (opsional awal/persiapan) | Avatar bisa dikendalikan di dunia 3D, kamera mengikuti mulus, *collision* akurat (**mulai uji performa di HP**) |
| **II — Game Engine** | **5** | Mobile Control & Performance Optimization | Mg 5–6 | Wajib | *Virtual joystick*, *camera swipe* (sensitivitas), tombol *jump/interact/sprint*, mobile HUD, panduan *landscape*, preset Low/Medium/High, optimasi tekstur/model, *loading screen*, **mode 2D alternatif** | Nyaman dimainkan di Android, kontrol sentuh responsif, target FPS tercapai atau *fallback* 2D aktif |
| **II — Game Engine** | **6** | Central Hub & World Navigation | Mg 6–7 | Wajib | Bangun Central Hub (Spawn, Main Portal, Quest Board, Community Plaza, NPC Math Guardian, 3 Portal Kerajaan; ruang fisik *Achievement Hall* & *Item Shop* terkunci), **kehadiran *multiplayer* real-time** (avatar + `publicUsername` pemain lain via RTDB) | Dunia utama dapat dijelajahi bersama pemain online lain, portal mengarahkan ke area aktif/terkunci rapi |
| **III — Learning Engine** | **7** | Quest & Interaction Engine | Mg 7–8 | Wajib | Dialog NPC, *Quest Journal*, terima/progres/selesai misi, sistem *reward*, *checkpoint*, *unlock* area | Siswa bisa menerima & menuntaskan misi, progres tersimpan di Firestore, misi berikut terbuka sesuai syarat |
| **III — Learning Engine** | **8** | Question Bank & Assessment Engine | Mg 8–9 | Wajib | Skema bank soal (7 jenis soal, 3 level), *random question & option generator* (anti-pengulangan berlebih), validasi jawaban, pembahasan, riwayat percobaan, penilaian otomatis, *seed* soal awal Algebra | Soal dinamis muncul, umpan balik/pembahasan jalan, riwayat tersimpan, admin bisa melihat hasil dasar |
| **III — Learning Engine** | **9** | XP, Level & Achievement | Mg 9–10 | Wajib | *XP engine* (terpisah dari nilai akademik), level pemain, *achievement & badge*, *Achievement Hall* aktif, *reward inventory*, *leaderboard* (`publicUsername`/avatar), *kingdom mastery* | Perkembangan karakter berfungsi, XP terpisah dari nilai, *leaderboard* menjaga privasi siswa |
| **IV — Dunia & Konten** | **10** | Algebra Kingdom | Mg 10–11 | Wajib | *Variable Factory* (*vertical slice* Milestone 1), *Algebra Laboratory*, *Equation Bridge*; NPC, quest (mis. *Repair the Algebra Machine*), tantangan interaktif, **225 soal penuh** (3 subbab) | 1 kerajaan lengkap dengan evaluasi pembelajaran aktif di HP & desktop |
| **IV — Dunia & Konten** | **11** | Geometry Kingdom | Mg 11–12 | Lanjutan | *Angle Temple*, *Similarity Tower*, *Triangle City*; simulasi sudut, perbandingan bangun & kesebangunan segitiga, **225 soal penuh** (3 subbab) | Kerajaan kedua lengkap beserta simulasi & evaluasi |
| **IV — Dunia & Konten** | **12** | Statistics Kingdom | Mg 12–13 | Lanjutan | *Data Research Center*, *Bar Chart Park*, *Pie Chart Museum*, *Data Decision Center*; investigasi data, editor diagram batang & lingkaran, **450 soal penuh** (6 subbab) | Kerajaan ketiga lengkap; total **900 soal** terpenuhi |
| **V — Ekonomi Kreator** | **13** | Avatar, Inventory & Creator Shop | Mg 13–14 | Lanjutan | Kustomisasi avatar penuh (8 slot), *Inventory* (*equip/unequip/preview 3D/filter/sort*), *Creator Shop* aktif (item gratis & Rp1.000–Rp2.000, keranjang), *Support the Creator*, tanpa transaksi uang asli | Avatar dapat dikustomisasi, *preview 3D* & kepemilikan berjalan |
| **V — Ekonomi Kreator** | **14** | QRIS Payment & Guardian Approval | Mg 14–15 | Lanjutan | Aktivasi **Cloud Functions (Blaze)** & role `guardian`; Payment Gateway *sandbox*, *merchant account*, *order management*, *guardian approval*, QRIS checkout, verifikasi *webhook signature* & *idempotency*, *delivery item*, *refund*, *transaction log* | QRIS lolos uji *sandbox* & verifikasi backend. **Produksi hanya dibuka jika syarat merchant, keamanan & perlindungan anak selesai.** |
| **VI — Pengelolaan Sekolah** | **15** | School Dashboard, Testing & Deployment | Mg 15–16+ | Wajib produksi | Dashboard admin/guru penuh, analitik & rekomendasi belajar, ekspor Excel/CSV, *offline caching* PWA dasar, uji perangkat menyeluruh, *security & performance testing*, penghapusan akun/privasi, *deployment* & panduan | Sistem siap digunakan seluruh siswa kelas VII di HP dan komputer |

*(Aturan regresi lintas fase: pengujian di smartphone Android wajib dilakukan sejak Fase 3–5 dan diulang sebagai regression testing di setiap fase berikutnya.)*

## 14. Tiga Milestone Rilis Besar

* **Milestone 1 — Playable MVP:** **Fase 1–9 + 1 area pertama Fase 10 (`Variable Factory` di Algebra Kingdom)**. Target: siswa bisa login Google & onboarding identitas, menjelajah Central Hub (*multiplayer* ringan dengan `publicUsername` acak) & `Variable Factory` pakai joystick HP, berinteraksi dengan NPC, menyelesaikan 1 quest matematika lengkap, serta menyimpan XP & progres di Firebase (paket Spark gratis). *(Tanpa Creator Shop & QRIS).*
* **Milestone 2 — Complete Learning World:** **Penuntasan Fase 10–12**. Target: ketiga kerajaan (Algebra, Geometry, Statistics), 12 subbab, dan seluruh 900 soal aktif dengan evaluasi lengkap.
* **Milestone 3 — School & Creator Ecosystem:** **Fase 13–15**. Target: kustomisasi avatar/inventory, Creator Shop, aktivasi Blaze/Cloud Functions untuk alur QRIS + persetujuan orang tua/wali, dashboard sekolah penuh, dan *deployment* produksi.

## 15. Protokol Eksekusi AI Coding Agent (Templat Prompt Per Fase)

Gunakan instruksi ini setiap menugaskan fase baru:

> Lanjutkan pengembangan **MATHVERSE VII** hanya untuk **Fase [X — Nama Fase]** sesuai `docs/MASTER_SPEC.md` (roadmap 6 tahap / 15 fase).
>
> **Aturan wajib:**
> 1. Kerjakan **hanya** fase yang sedang ditugaskan; jangan melompat ke fase berikutnya.
> 2. Periksa seluruh *source code* dan struktur proyek saat ini sebelum melakukan perubahan.
> 3. Jangan merusak fitur dari fase sebelumnya atau mengganti *framework*/arsitektur tanpa alasan teknis kuat.
> 4. Gunakan komponen modular dan *reusable*; jangan buat tombol atau menu dekorasi yang tidak berfungsi (gunakan *feature flag* jika perlu).
> 5. Pastikan responsif di HP Android (≥360px) dan tidak memutus *typecheck/lint/test/build*.
> 6. Jangan menanam atau meng-commit data pribadi siswa (daftar nama asli) ke repo Git.
> 7. Jika butuh API key/akun eksternal, buat *adapter/interface*, `.env.example`, dan mode *sandbox/mock* yang jujur—jangan mengarang API, jangan taruh *secret key* di frontend, dan jangan gunakan data transaksi/nilai palsu di produksi.
> 8. Jangan mengklaim fitur selesai jika masih berupa *placeholder*.
> 9. Perbarui dokumentasi (`STATUS.md`, `CHANGELOG.md`) dan jalankan pengujian fitur (sertakan *acceptance criteria*).
>
> **Laporan wajib setelah selesai:**
> 1. Daftar file yang dibuat dan dimodifikasi.
> 2. Fitur yang sudah berfungsi.
> 3. Hasil pengujian (`typecheck`, `lint`, `test`, `test:rules` bila relevan, `build`, dan catatan uji HP bila berlaku).
> 4. Kendala atau asumsi yang ditemukan.
> 5. Persiapan singkat untuk fase berikutnya.
>
> Berhenti setelah laporan ini dan tunggu persetujuan sebelum lanjut ke fase berikutnya.