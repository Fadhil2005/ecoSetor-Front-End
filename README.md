# EcoSetor — Frontend Web Application

**EcoSetor** adalah aplikasi web pengelolaan Bank Sampah dengan 3 aktor utama: **Nasabah**, **Pengurus**, dan **Admin**.

Repositori ini berisi implementasi antarmuka (Frontend) untuk seluruh **Halaman Publik (tanpa login)** dan **Portal Nasabah** menggunakan React + Vite + Tailwind CSS. Arsitektur folder dan routing dirancang secara modular berbasis aktor agar mudah di-*merge* dengan modul Dashboard Admin & Pengurus serta siap diintegrasikan dengan REST API Backend.

---

## Fitur & Halaman yang Tersedia

### A. Halaman Publik (Tanpa Login)
1. **Lokasi Cabang Terdekat (`/` dan `/lokasi`)**
   * Daftar cabang bank sampah terdekat lengkap dengan status operasional (*Buka sekarang*, *Buka nanti*, *Tutup hari ini*), alamat, jadwal, dan estimasi jarak.
   * Pencarian cabang/alamat dan filter (*Terdekat* & *Buka hari ini*).
   * Peta interaktif menggunakan **Leaflet + OpenStreetMap** lengkap dengan kartu detail cabang, tombol **Petunjuk Arah** (Google Maps), dan **Telepon Pengurus**.
2. **Login Multi-Aktor (`/login`)**
   * Satu pintu masuk untuk **Nasabah**, **Pengurus**, dan **Admin** dengan *redirect* otomatis berdasarkan *role* akun.
   * Fitur *show/hide* password serta validasi tampilan saat login gagal.
3. **Aktivasi Akun Nasabah via Link WhatsApp (`/aktivasi/:token`)**
   * Alur aktivasi akun setelah pengurus mendaftarkan nasabah secara *offline* di cabang.
   * Menampilkan identitas nasabah otomatis berdasarkan token, form buat password (min. 6 karakter), validasi konfirmasi password, penanganan tautan kedaluwarsa, dan **auto-login** langsung masuk ke Portal Nasabah.
4. **Halaman Error 404 (`/*`)**
   * Menangani URL yang tidak tersedia dengan navigasi kembali ke Beranda atau halaman Masuk.

### B. Portal Nasabah (Setelah Login — Role `nasabah`)
Seluruh rute nasabah diproteksi oleh `ProtectedRoute` dengan sesi tersimpan di `AuthContext` dan `localStorage`.
1. **Beranda Nasabah (`/nasabah`)**
   * Kartu **Buku tabungan digital** (saldo tabungan, 2 setoran terakhir, tombol cepat *Cairkan Saldo* & *Lihat Riwayat*).
   * Peta mini **Cabang kamu**, ringkasan **Voucher kamu**, **Harga per kg**, serta **Transaksi terakhir**.
   * Statistik **Sampah yang kamu setor per bulan** dengan toggle tampilan **Grafik** dan **Tabel**.
2. **Riwayat Transaksi (`/nasabah/riwayat`)**
   * Filter jenis transaksi (*Semua*, *Setoran*, *Pencairan*) dan dropdown filter **Periode**.
   * 3 kartu ringkasan (*Total setoran*, *Total pencairan*, *Saldo sekarang*) dan tabel riwayat lengkap dengan **paginasi**.
3. **Detail Transaksi / Nota Setoran (`/nasabah/riwayat/:id`)**
   * Tampilan nota digital berisi rincian item sampah, berat, harga per kg, kotak **Bonus voucher**, perubahan saldo (*sebelum → sesudah*), dan tombol **Cetak Nota**.
4. **Jenis & Harga Sampah (`/nasabah/jenis-sampah` & `/nasabah/jenis-sampah/:slug`)**
   * Katalog jenis sampah berdasarkan kategori (*Plastik*, *Kertas*, *Logam*, *Kaca*) dengan pencarian dan filter tab.
   * Halaman detail berisi syarat **Diterima / Tidak diterima**, langkah **Cara menyiapkan**, **Voucher yang berlaku**, dan ringkasan setoran nasabah.
5. **Voucher (`/nasabah/voucher`)**
   * Daftar **Voucher saya** (termasuk *progress bar* target setoran bulanan), **Bisa diklaim** (tombol klaim interaktif), **Riwayat voucher**, serta panduan & aturan voucher.
6. **Lokasi Cabang — Versi Login (`/nasabah/lokasi`)**
   * Peta dan daftar seluruh cabang dengan penanda khusus badge **Cabang kamu** pada cabang tempat nasabah terdaftar.
7. **Profil, Rekening, & PIN (`/nasabah/profil`)**
   * Informasi data diri nasabah, daftar rekening bank & e-wallet beserta status verifikasi.
   * Modal **Tambah rekening atau e-wallet**, modal **Ubah PIN transaksi**, form **Ubah password**, dan tombol **Keluar**.
8. **Cairkan Saldo & Status Pencairan (`/nasabah/cairkan-saldo` & `/nasabah/pencairan/:id`)**
   * Pemilihan tujuan pencairan (Rekening terverifikasi / Tunai di cabang), input nominal dengan tombol preset cepat, dan ringkasan biaya admin otomatis.
   * Modal **Konfirmasi PIN transaksi (6 digit)** yang langsung mengarahkan ke halaman **Status pencairan** (*timeline* proses & rincian) serta memperbarui saldo dan riwayat transaksi secara langsung.

---

## Tech Stack & Library

* **Framework & Build Tool:** React (JavaScript) + Vite
* **Styling:** Tailwind CSS v3 (`tailwindcss@3`, `postcss`, `autoprefixer`)
* **Routing:** `react-router-dom`
* **Ikon:** `lucide-react`
* **Peta Interaktif:** `leaflet` (menggunakan *tile layer* OpenStreetMap, gratis tanpa API key)
* **Linter:** ESLint

---

## Struktur Folder

```text
ecosetor-fe/
├── public/
│   └── images/                          # Aset gambar & ilustrasi dari Figma
│       ├── logo-ecosetor.png            # Logo EcoSetor
│       ├── auth-illustration.png        # Ilustrasi panel Login & Aktivasi
│       ├── dashboard-sampah.png         # (Opsional) Ilustrasi kartu tabungan di Beranda (N1)
│       ├── error-404.png                # Ilustrasi halaman error 404 (U2)
│       └── waste-prep-bottle.png        # (Opsional) Ilustrasi cara menyiapkan sampah (N4)
├── src/
│   ├── components/
│   │   ├── common/                      # Komponen reusable antar aktor
│   │   │   └── BrandLogo.jsx
│   │   └── public/                      # Komponen peta interaktif (dipakai di U3 & N6)
│   │       └── BranchMap.jsx
│   ├── context/
│   │   ├── AuthContext.jsx              # State global autentikasi & sesi user (localStorage)
│   │   └── NasabahDataContext.jsx       # State data portal nasabah (saldo, voucher, rekening, riwayat)
│   ├── layouts/
│   │   ├── AuthLayout.jsx               # Layout split-screen untuk Login & Aktivasi
│   │   └── NasabahLayout.jsx            # Navbar, Hero Banner, & Footer portal nasabah
│   ├── mocks/                           # Data dummy lokal sebelum integrasi REST API BE
│   │   ├── authMock.js
│   │   ├── branchesMock.js
│   │   └── nasabahMock.js
│   ├── pages/
│   │   ├── public/                      # Halaman publik tanpa login (U1–U4)
│   │   │   ├── BranchLocations.jsx      # U3 - Peta & daftar lokasi cabang
│   │   │   ├── Login.jsx                # U1 - Halaman masuk & state login gagal
│   │   │   ├── ActivateAccount.jsx      # U4 - Aktivasi akun dari link WhatsApp
│   │   │   └── NotFound.jsx             # U2 - Halaman error 404
│   │   ├── nasabah/                     # Halaman portal nasabah (N1–N8)
│   │   │   ├── NasabahDashboard.jsx     # N1 - Beranda nasabah
│   │   │   ├── Riwayat.jsx              # N2 - Riwayat transaksi & paginasi
│   │   │   ├── DetailTransaksi.jsx      # N3 - Nota setoran & detail transaksi
│   │   │   ├── JenisSampah.jsx          # N4 - Katalog jenis & harga sampah
│   │   │   ├── DetailJenisSampah.jsx    # N4 - Syarat diterima & cara menyiapkan sampah
│   │   │   ├── ProfilNasabah.jsx        # N5 - Data diri, rekening/e-wallet, PIN & password
│   │   │   ├── LokasiCabangNasabah.jsx  # N6 - Peta lokasi cabang versi login
│   │   │   ├── VoucherNasabah.jsx       # N7 - Voucher aktif, klaim, & riwayat bonus
│   │   │   ├── CairkanSaldo.jsx         # N8 - Form cairkan saldo + modal konfirmasi PIN
│   │   │   └── StatusPencairan.jsx      # N8 - Status & rincian pencairan saldo
│   │   ├── admin/                       # (Disiapkan untuk FE partner - modul Admin)
│   │   └── pengurus/                    # (Disiapkan untuk FE partner - modul Pengurus)
│   ├── routes/                          # Pemisahan rute per aktor (anti-konflik merge)
│   │   ├── ProtectedRoute.jsx
│   │   ├── publicRoutes.jsx
│   │   └── nasabahRoutes.jsx
│   ├── services/                        # Layer pemanggilan data (siap diganti Axios/API BE)
│   │   ├── authService.js
│   │   ├── branchService.js
│   │   └── nasabahService.js
│   ├── utils/
│   │   └── formatters.js                # Helper format Rupiah, kg, & inisial nama
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── eslint.config.js
├── index.html
├── package.json
├── postcss.config.js
├── README.md
├── tailwind.config.js
└── vite.config.js
```

---

## Cara Instalasi & Menjalankan Proyek

### Prasyarat
* [Node.js](https://nodejs.org/) (disarankan versi 18 LTS atau lebih baru)
* `npm` (sudah termasuk saat install Node.js)

### 1. Clone Repositori
```bash
git clone <url-repositori-github-kamu>
cd ecosetor-fe
```

### 2. Install Semua Dependencies
```bash
npm install
```

> **Referensi Library Tambahan yang Digunakan:**
> ```bash
> npm install react-router-dom lucide-react leaflet
> npm install -D tailwindcss@3 postcss autoprefixer
> ```

### 3. Jalankan Server Development
```bash
npm run dev
```
Aplikasi berjalan secara lokal di **`http://localhost:5173`**.

---

## Panduan Login & Testing End-to-End (Mode Data Dummy)

Saat ini seluruh data menggunakan data dummy lokal di `src/mocks/` (tidak memerlukan setup database atau backend).

### 1. Kredensial Akun Dummy & PIN

| Kebutuhan | Username / Kode | Password / PIN | Tujuan Redirect |
| :--- | :--- | :--- | :--- |
| **Login Nasabah** | `sumarni` (atau `NSB-0012`) | `password123` | `/nasabah` |
| **PIN Transaksi (Pencairan)** | — | `123456` | Dipakai di modal konfirmasi pencairan & ubah PIN |

### 2. Daftar URL Cepat Testing

| Modul | URL | Keterangan |
| :--- | :--- | :--- |
| **U3** Lokasi Cabang Publik | `http://localhost:5173/` | Pencarian, filter, & klik pin peta |
| **U1** Login | `http://localhost:5173/login` | Uji login gagal & login berhasil |
| **U4** Aktivasi (Valid) | `http://localhost:5173/aktivasi/demo-valid` | Buat password -> auto-login ke `/nasabah` |
| **U4** Aktivasi (Expired) | `http://localhost:5173/aktivasi/demo-expired` | Tampilan link aktivasi kedaluwarsa |
| **U2** Error 404 | `http://localhost:5173/halaman-tidak-ada` | Tampilan halaman tidak ditemukan |
| **N1–N8** Portal Nasabah | `http://localhost:5173/nasabah` | Hanya bisa diakses setelah login sebagai nasabah |

### 3. Skenario Testing End-to-End (Langkah demi Langkah)

1. **Halaman Publik & Peta Cabang (`/`)**
   * Buka `http://localhost:5173/`.
   * Ketik kata kunci pencarian (misal `Krajan`), klik filter **Buka hari ini**, lalu klik beberapa kartu cabang atau pin pada peta untuk memastikan peta bergerak dan popup detail tampil.
   * Klik tombol **Masuk** di pojok kanan atas.

2. **Login Gagal & Login Berhasil (`/login`)**
   * **Skenario gagal:** Isi username `sumarni` dan password salah (misal `salah123`), lalu klik **Masuk**. Pastikan muncul banner merah *Login gagal* dan validasi merah pada input.
   * **Skenario berhasil:** Isi username `sumarni` (atau `NSB-0012`) dan password `password123`, klik **Masuk** → otomatis diarahkan ke **Beranda Nasabah (`/nasabah`)**.

3. **Beranda Nasabah (`/nasabah`)**
   * Pastikan saldo awal tampil **`Rp125.500`**, peta mini **Cabang kamu** tampil, dan daftar **Transaksi terakhir** muncul.
   * Uji toggle **Grafik / Tabel** pada bagian *Sampah yang kamu setor per bulan*.
   * Klik salah satu transaksi di *Transaksi terakhir* untuk memastikan navigasi langsung ke halaman detail nota.

4. **Riwayat Transaksi & Detail Nota (`/nasabah/riwayat`)**
   * Buka menu **Riwayat**. Cek 3 kartu ringkasan dan tabel yang menampilkan paginasi halaman `1` & `2`.
   * Uji tab filter (**Semua**, **Setoran**, **Pencairan**) dan dropdown **Periode**.
   * Klik nomor transaksi **`STR-2026-0142`** → masuk ke halaman **Detail transaksi / Nota Setoran** dengan rincian sampah, kotak hijau **Bonus Kertas 5% (+Rp400)**, perubahan saldo, dan uji tombol **Cetak Nota**.

5. **Voucher (`/nasabah/voucher`)**
   * Buka menu **Voucher**.
   * Klik **+ Klaim** pada voucher **Bonus Logam 8%** → voucher langsung berpindah ke bagian *Voucher saya* dan badge jumlah voucher aktif di banner bertambah.

6. **Jenis & Detail Sampah (`/nasabah/jenis-sampah`)**
   * Buka menu **Jenis Sampah**, coba pencarian (`kardus`) dan filter kategori (*Plastik*, *Kertas*, *Logam*, *Kaca*).
   * Klik **Lihat syarat lengkap** pada **Botol PET bening** untuk mengecek syarat diterima/ditolak, langkah penyiapan, dan kartu voucher yang berlaku.

7. **Lokasi Cabang Versi Login (`/nasabah/lokasi`)**
   * Buka menu **Lokasi**. Pastikan **Cabang Krajan** menampilkan badge **Cabang kamu** pada daftar kartu kiri dan popup peta.

8. **Profil, Tambah Rekening, & Ubah PIN (`/nasabah/profil`)**
   * Buka menu **Profil**.
   * Klik **+ Tambah** di bagian *Rekening dan e-wallet*, pilih **Rekening bank** atau **E-wallet**, isi form, lalu klik **Ajukan Verifikasi** → rekening baru muncul di daftar dengan status *Menunggu verifikasi*.
   * Uji modal **Ubah PIN** (PIN lama default: `123456`) dan form **Ubah password**.

9. **Cairkan Saldo → Konfirmasi PIN → Status Pencairan (`/nasabah/cairkan-saldo`)**
   * Dari Beranda, klik **Cairkan Saldo**.
   * Pilih **BRI •••• 4821** (atau **Tunai di cabang** tanpa biaya admin; opsi DANA nonaktif karena masih *Menunggu verifikasi*).
   * Isi nominal **`Rp100.000`**, cek ringkasan biaya admin & sisa saldo di panel kanan, lalu klik **Lanjut**.
   * Pada modal **Masukkan PIN transaksi**, uji PIN salah untuk melihat validasi error, lalu masukkan PIN **`123456`** dan klik **Konfirmasi**.
   * Halaman berpindah ke **Status Pencairan** (`CR-2026-xxxx`). Klik **Kembali ke Beranda** atau **Lihat Riwayat** → saldo otomatis berkurang dan pencairan baru tercatat dengan status *Diproses*.

10. **Logout, Proteksi Rute, Aktivasi WA, & Halaman 404**
    * Klik tombol **Keluar** di pojok kanan atas → kembali ke halaman publik (`/`).
    * Coba buka langsung `http://localhost:5173/nasabah` tanpa login → otomatis dialihkan ke `/login` oleh `ProtectedRoute`.
    * Buka `http://localhost:5173/aktivasi/demo-valid`, isi password baru (min. 6 karakter), lalu klik **Aktifkan dan Masuk** → otomatis login masuk ke `/nasabah` sebagai *Bu Ani Rahmawati (`NSB-0063`)*.
    * Buka `http://localhost:5173/halaman-tidak-ada` untuk menguji halaman **Error 404**.

> **Catatan Mode Dummy:** Sesi login disimpan di `localStorage` sehingga tidak keluar saat halaman di-*refresh*. Perubahan data sementara selama demo (klaim voucher, tambah rekening, ubah PIN, dan pencairan saldo) disimpan di *state* memori React dan akan kembali ke kondisi awal saat browser di-*refresh* (`F5`).

---
