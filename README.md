#  DarahKita — Sistem Informasi Stok & Permintaan Darah UDD

DarahKita adalah aplikasi web untuk **Unit Donor Darah (UDD)** yang membantu petugas mengelola pendonor, donasi, stok kantong darah, dan permintaan darah dari rumah sakit / keluarga pasien. Masyarakat dapat melihat stok darah secara publik, sedangkan klien (rumah sakit / keluarga pasien) dapat login untuk mengajukan dan memantau permintaan darah.

## Kontribusi Anggota

| No | Nama | NRP | Peran | Kontribusi |
|:-:|---|---|---|---|
| 1 | Aura Syahzanani Al Mustofa | 5027251123 | mengatur UI/UX web, mengatur landing page, fitur petugas & database, API dan backend |
| 2 | Azzahra Fiddien Al Farabi | 5027251021 | build backend, mengatur API, mengatur UI/UX pada fitur login page, ERD  |
| 3 | Helen Audya Yuniarini| 5027251069 | mengatur fitur klien, database stok darah, mengatur error handling & testing |
| 4 | Najla Tufailah | 5027251078 | mengatur fitur & UI cek stok darah, database stok darah, ERD |

---

##  Analisis Singkat

### Latar belakang & masalah
Pengelolaan darah di UDD rawan masalah bila dicatat manual: stok tidak sinkron, kantong kedaluwarsa tidak terpantau, satu kantong bisa diberikan ke dua permintaan, dan permintaan mendesak tidak terlihat prioritasnya.

### Pengguna
| Peran | Kebutuhan |
|---|---|
| **Publik** | Melihat stok per golongan darah dan golongan yang sedang dibutuhkan (ajakan donor), tanpa login. |
| **Klien** (RS / keluarga pasien) | Login, formulir terisi otomatis dari profil, mengajukan permintaan (opsi *urgent*), memantau status. |
| **Petugas UDD** | Mengelola pendonor, mencatat donasi, memantau kantong, memproses permintaan, melihat dashboard & laporan CSV. |

### Fitur
**A. Halaman publik (tanpa login)**
- Beranda menampilkan **stok darah per golongan** (8 golongan) beserta total stok dan status *Aman / Menipis / Kosong*.
- **Ajakan donor**: daftar golongan yang sedang dibutuhkan segera (hanya golongan, tingkat kebutuhan, dan jumlah kekurangan — tanpa data pemohon).
- Dropdown data master: golongan darah dan rumah sakit.

<img width="935" height="437" alt="image" src="https://github.com/user-attachments/assets/9486213d-8100-4089-a681-602097e523bc" />

<img width="935" height="414" alt="image" src="https://github.com/user-attachments/assets/f5a9dd97-fd0a-42ae-b8e3-b445ffdb3040" />


**B. Autentikasi & akun**
- **Satu halaman login untuk petugas dan klien**; sistem mencari email di tabel Petugas lalu Klien, dan peran (`PETUGAS` / `KLIEN`) menentukan pengalihan halaman.
- Token **JWT berlaku 8 jam**, password disimpan sebagai **hash bcrypt**.
- Pembatasan akses per peran: endpoint petugas menolak klien (403) dan sebaliknya; `GET /api/auth/me` untuk memulihkan sesi.

<img width="937" height="437" alt="image" src="https://github.com/user-attachments/assets/add055d9-6007-4457-81f2-2de01a24ba8c" />


**C. Fitur klien (rumah sakit / keluarga pasien)**
- Melihat dan **mengubah profil** (nama, telepon, rumah sakit).

<img width="950" height="434" alt="image" src="https://github.com/user-attachments/assets/bac950d7-1a0c-48bc-ad32-76e276c2c924" />


- **Ajukan permintaan darah** dengan formulir terisi otomatis dari profil — klien hanya memilih golongan, jumlah, dan opsi *urgent*.
- Tanggal dibutuhkan ditentukan otomatis: **urgent = besok (H+1)**, biasa = **7 hari lagi**.

<img width="935" height="431" alt="image" src="https://github.com/user-attachments/assets/ece4ff6b-fa68-4143-86b1-769afe74cd1f" />


- **Pantau status permintaan** milik sendiri: riwayat perubahan status (timeline) dan alasan penolakan jika ditolak.

  <img width="933" height="433" alt="image" src="https://github.com/user-attachments/assets/def39768-38a4-4944-845d-ba1345d1f692" />
  <img width="934" height="431" alt="image" src="https://github.com/user-attachments/assets/571b8d73-8d4a-4c80-8cb3-98d8753b4362" />



**D. Manajemen pendonor (petugas)**
- CRUD pendonor dengan validasi nomor telepon Indonesia dan nomor telepon unik.
- Pencarian (nama / kode `PDN-xxxx`), filter golongan darah dan **kelayakan donor** (layak / belum layak), pengurutan, dan pagination.
- Tiap pendonor menampilkan **umur, jumlah donasi, donasi terakhir, dan tanggal bisa donor lagi**; detail pendonor memuat riwayat donasi beserta status kantongnya.
- Proteksi data: golongan darah tidak bisa diubah dan pendonor tidak bisa dihapus bila sudah punya riwayat donasi.

  <img width="937" height="429" alt="image" src="https://github.com/user-attachments/assets/4582b83b-2052-44cb-a153-167a52d9266a" />


**E. Pencatatan donasi (petugas)**
- Mencatat pemeriksaan: berat badan, hemoglobin, tekanan darah, volume kantong, dan catatan.
- Satu donasi **otomatis membuat satu kantong darah** (golongan = golongan pendonor, kedaluwarsa = 35 hari) dalam satu transaksi.
- Validasi otomatis: **usia 17–65 tahun** dan **jeda minimal 60 hari** sejak donor terakhir.
- Daftar donasi terbaru.

<img width="937" height="434" alt="image" src="https://github.com/user-attachments/assets/391357d4-a249-4773-8c9c-b335b31cc605" />



**F. Stok & kantong darah (petugas)**
- Daftar kantong dengan pencarian (nama pendonor / kode `KTG-xxxx`), filter golongan dan status, pengurutan (kedaluwarsa terdekat / terbaru), pagination.
- Status kantong: *Tersedia, Kedaluwarsa, Dialokasikan, Terpakai, Dimusnahkan*. Status **Kedaluwarsa dihitung otomatis** dari tanggal, tidak disimpan di database.
- Menampilkan **sisa hari** masa simpan dan permintaan yang memakai kantong tersebut.
- **Pemusnahan kantong** — hanya untuk kantong yang sudah kedaluwarsa.
- **Data label kantong** untuk dicetak (maksimal 100 sekaligus; QR dibuat di frontend).
- Stok per golongan dengan status **Aman / Menipis / Kosong** berdasarkan `stokMinimum` tiap golongan.

<img width="938" height="433" alt="image" src="https://github.com/user-attachments/assets/67872af0-a6a6-4313-9390-454f5a2ababc" />


**G. Pengelolaan permintaan darah (petugas)**
- Daftar permintaan dengan pencarian (pemohon / rumah sakit / kode `PRM-xxxx`), filter status, golongan, bulan, pengurutan, pagination, dan **rekap jumlah per status**.
- **Permintaan urgent selalu di urutan teratas** antrean.
- Petugas dapat **mencatat, mengubah, dan menghapus** permintaan (ubah/hapus hanya saat status *Diajukan*).
- Aksi status: **verifikasi → penuhi → selesaikan**, atau **tolak** dengan alasan wajib.
- **Penuhi permintaan** mengalokasikan kantong otomatis dengan metode **FEFO**; detail permintaan menunjukkan stok tersedia, kekurangan, dan kantong yang dialokasikan.
- **Riwayat status (log)** mencatat siapa yang mengubah status, kapan, dan keterangannya.
- **Peringatan stok untuk permintaan urgent**: tingkat *KURANG* (stok < kebutuhan) atau *MENIPIS* (sisa stok di bawah minimum).

  <img width="938" height="437" alt="image" src="https://github.com/user-attachments/assets/d6373d32-94d4-4940-b00b-7c6e06721081" />


**H. Dashboard & laporan (petugas)**
- Kartu ringkasan: total stok, jumlah golongan menipis, permintaan aktif, kantong **hampir kedaluwarsa (≤ 7 hari)**, dan donasi bulan ini.
- Stok per golongan, rekap permintaan per status, 5 permintaan terbaru, dan daftar kantong yang segera kedaluwarsa.
- **Grafik tren bulanan** donasi vs permintaan (3–12 bulan terakhir).
- **Ekspor CSV**: laporan stok, laporan donasi (per bulan), dan laporan permintaan (per bulan / status).

<img width="938" height="436" alt="image" src="https://github.com/user-attachments/assets/c4119ad6-1730-4423-b519-392a05f31c44" />


**I. Kualitas & keamanan sistem**
- Validasi input dengan Zod; pesan error dikirim **per field** ke frontend.
- Format kode tampilan otomatis: `PRM-`, `KTG-`, `PDN-`, `DNS-`.
- Pencatatan operasi penting memakai **transaksi database** dan **penguncian baris** untuk mencegah data ganda.
- Penanganan error terpusat (400 / 401 / 403 / 404 / 409 / 422).
- Uji skenario otomatis lewat `npm run test:api`.

### Aturan bisnis
| # | Aturan | Implementasi |
|---|---|---|
| 1 | **State machine status** — perpindahan status dibatasi | `src/rules/statusPermintaan.js` |
| 2 | **Atomik (all-or-nothing)** — memenuhi permintaan dalam satu transaksi; jika satu golongan saja kurang, semua di-*rollback* | `penuhiPermintaan()` |
| 3 | **Anti-balapan (race condition)** — update bersyarat `where: { id, status }` + `SELECT … FOR UPDATE` pada donor, sehingga klik ganda / dua petugas tidak menghasilkan data ganda | `pindahStatus()`, `catatDonasi()` |
| 4 | **FEFO** (*First Expired, First Out*) — kantong dengan kedaluwarsa terdekat dialokasikan lebih dulu | `penuhiPermintaan()` |
| 5 | Jeda donor minimal **60 hari**, usia donor **17–65 tahun** | `rules/konstanta.js` |
| 6 | Masa simpan kantong **35 hari** (CPDA-1) | `rules/konstanta.js` |
| 7 | Maksimal **10 kantong** per golongan per permintaan | `rules/konstanta.js` |
| 8 | Permintaan *urgent* selalu tampil paling atas di antrean petugas | `permintaanService.js` |

### Alur status permintaan
```mermaid
stateDiagram-v2
    [*] --> DIAJUKAN
    DIAJUKAN --> DIVERIFIKASI: verifikasi
    DIAJUKAN --> DITOLAK: tolak
    DIVERIFIKASI --> DIPENUHI: penuhi (alokasi kantong, FEFO)
    DIVERIFIKASI --> DITOLAK: tolak
    DIPENUHI --> SELESAI: selesaikan (kantong → TERPAKAI)
    SELESAI --> [*]
    DITOLAK --> [*]
```

### Teknologi
Node.js (ES Modules) · Express 5 · Prisma 7 + `@prisma/adapter-pg` · PostgreSQL (Neon) · Zod (validasi) · JWT + bcryptjs (autentikasi) · CORS · Nodemon.

---

## ERD (Entity Relationship Diagram)

<img width="1600" height="1179" alt="PHOTO-2026-12-14-19-17-49" src="https://github.com/user-attachments/assets/221a4caa-9a4f-4a05-b2fd-4ff2328f394f" />


**Catatan desain**
- Terdapat **11 tabel**: `Petugas`, `Klien`, `RumahSakit`, `GolonganDarah`, `Pendonor`, `Donasi`, `Kantong`, `Permintaan`, `DetailPermintaan`, `AlokasiKantong`, dan `LogStatus`.
- `Permintaan` (induk) – `DetailPermintaan` (baris per golongan darah) membentuk pola *master–detail*; kombinasi `permintaanId` + `golonganId` bersifat unik.
- `AlokasiKantong` adalah **tabel penghubung many-to-many** antara `Permintaan` dan `Kantong` dengan primary key komposit.
- `Donasi` ke `Kantong` berelasi **1:1** (`donasiId` unik pada `Kantong`).
- `Permintaan.klienId` bersifat opsional: terisi jika diajukan lewat akun klien, kosong jika dicatat petugas.
- `LogStatus` menyimpan riwayat setiap perpindahan status (audit trail); `petugasId` kosong bila perubahan berasal dari klien.
- Status "kedaluwarsa" **tidak disimpan**, tetapi dihitung dari `tanggalKedaluwarsa < sekarang`, sehingga selalu akurat.
- Skema lengkap: [`prisma/schema.prisma`](prisma/schema.prisma).

---

## Cara Menjalankan Aplikasi

### Prasyarat
- Node.js **v20+** dan npm
- Database PostgreSQL (lokal atau [Neon](https://neon.tech))
- Repositori frontend (lihat tabel tautan di atas)

### 1. Backend

```bash
# 1. Clone & masuk ke folder backend
git clone <url-repositori-backend>
cd <folder-backend>

# 2. Install dependensi (otomatis menjalankan `prisma generate`)
npm install

# 3. Buat file .env (lihat tabel variabel di bawah)

# 4. Buat tabel di database
npm run db:deploy

# 5. Isi data awal (golongan darah, RS, petugas, klien, pendonor, kantong, permintaan)
npm run db:seed

# 6. Jalankan server
npm run dev        # mode pengembangan (nodemon)
# atau
npm start          # mode produksi
```

API berjalan di **http://localhost:3000/api** — cek dengan `GET /api/health`.

**Variabel lingkungan (`.env`)**

| Variabel | Wajib | Keterangan |
|---|:---:|---|
| `DATABASE_URL` | ✅ | URL koneksi PostgreSQL (untuk Neon, gunakan URL *pooled*). |
| `DATABASE_URL_UNPOOLED` | ➖ | URL langsung (non-pooled) khusus migrasi; jika kosong, `DATABASE_URL` dipakai. |
| `JWT_SECRET` | ✅ (produksi) | Kunci penanda JWT. Default `rahasia-dev` hanya untuk pengembangan. |
| `FRONTEND_URL` | ➖ | Origin yang diizinkan CORS. Default `http://localhost:5173`. |
| `PORT` | ➖ | Port server. Default `3000`. |

Contoh:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/darahkita"
JWT_SECRET="ganti-dengan-rahasia-yang-kuat"
FRONTEND_URL="http://localhost:5173"
PORT=3000
```

> Jika memakai Neon dari root proyek gabungan (frontend + backend), jalankan `neon deploy` agar `.env.local` terisi otomatis; backend juga membaca `.env.local` tersebut.

### 2. Frontend

```bash
git clone <url-repositori-frontend>
cd <folder-frontend>
npm install
npm run dev        # http://localhost:5173
```
Pastikan alamat API di frontend mengarah ke `http://localhost:3000/api`.

### 3. Akun demo (hasil seed)

| Peran | Email | Password | Setelah login |
|---|---|---|---|
| Petugas UDD | `dewi@darahkita.test` | `password123` | Dashboard petugas |
| Klien | `rina@darahkita.test` | `password123` | Halaman `/klien` |

### 4. Menjalankan uji skenario API

Pastikan database baru di-seed dan server sedang berjalan, lalu:
```bash
npm run test:api
# gunakan API lain: API_URL=https://alamat-api/api npm run test:api
```
Skenario yang diuji:
1. **Positif** — PRM-0055 (A+ ×2, O- ×1): verifikasi → penuhi; stok berkurang sesuai, 3 kantong tercatat, log status tersimpan.
2. **Negatif** — PRM-0054 (O- ×6 padahal stok 5): ditolak 422 dan *rollback* total.
3. **Negatif** — permintaan berulang & perpindahan status ilegal (409).
4. **Klik ganda** — dua request `penuhi` bersamaan; hanya satu yang berhasil.
5. Validasi pesan error per field, batas jeda donor 60 hari, alur klien, dan kesesuaian rekap dashboard.

### Ringkasan endpoint API

| Grup | Endpoint | Akses |
|---|---|---|
| Publik | `GET /api/health`, `/api/golongan`, `/api/rumah-sakit`, `/api/stok/ringkasan`, `/api/stok/dibutuhkan` | Tanpa login |
| Auth | `POST /api/auth/login`, `GET /api/auth/me` | Publik / Petugas & Klien |
| Permintaan | `GET/POST /api/permintaan`, `GET/PUT/DELETE /api/permintaan/:id`, `GET /api/permintaan/peringatan-urgent` | Petugas |
| Aksi status | `POST /api/permintaan/:id/{verifikasi, tolak, penuhi, selesaikan}` | Petugas |
| Pendonor | `GET/POST /api/pendonor`, `GET/PUT/DELETE /api/pendonor/:id` | Petugas |
| Donasi | `GET/POST /api/donasi` | Petugas |
| Kantong | `GET /api/kantong`, `GET /api/kantong/label`, `POST /api/kantong/:id/musnahkan` | Petugas |
| Dashboard & laporan | `GET /api/dashboard`, `/api/laporan/tren`, `/api/laporan/{stok,donasi,permintaan}.csv` | Petugas |
| Klien | `GET/PUT /api/klien/profil`, `GET/POST /api/klien/permintaan` | Klien |

### Struktur folder backend
```
├── prisma/
│   ├── schema.prisma        # skema database
│   ├── migrations/          # riwayat migrasi
│   └── seed.js              # data awal
├── scripts/uji-skenario.js  # uji skenario otomatis
└── src/
    ├── index.js · app.js    # entry point & konfigurasi Express
    ├── routes/              # definisi endpoint
    ├── services/            # logika bisnis
    ├── rules/               # aturan bisnis & state machine
    ├── schemas/             # validasi input (Zod)
    ├── middleware/auth.js   # JWT & pembatasan peran
    └── lib/                 # util (prisma, error, tanggal, kode, csv)
```

