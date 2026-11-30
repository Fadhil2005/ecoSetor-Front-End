# EcoSetor — Frontend Web Application

**EcoSetor** adalah aplikasi web pengelolaan Bank Sampah dengan 3 aktor utama: **Nasabah**, **Pengurus**, dan **Admin**.

Repositori ini berisi implementasi antarmuka (Frontend) untuk **Halaman Publik (tanpa login)** serta fondasi **Portal Nasabah** menggunakan React + Vite + Tailwind CSS. Arsitektur folder dan routing dirancang secara modular berbasis aktor agar mudah di-*merge* dengan modul Dashboard Admin & Pengurus serta siap diintegrasikan dengan REST API Backend.

---

## Fitur & Halaman yang Tersedia

1. **Lokasi Cabang Terdekat — Tanpa Login (`/` dan `/lokasi`)**
   * Menampilkan daftar cabang bank sampah terdekat lengkap dengan status operasional (*Buka sekarang*, *Buka nanti*, *Tutup hari ini*), alamat, jadwal, dan estimasi jarak.
   * Fitur pencarian cabang/alamat dan filter (*Terdekat* & *Buka hari ini*).
   * Peta interaktif menggunakan **Leaflet + OpenStreetMap** lengkap dengan kartu detail cabang, tombol **Petunjuk Arah** (Google Maps), dan **Telepon Pengurus**.
2. **Halaman Login Multi-Aktor (`/login`)**
   * Satu pintu masuk untuk **Nasabah**, **Pengurus**, dan **Admin** dengan *redirect* otomatis berdasarkan *role* akun.
   * Dilengkapi fitur *show/hide* password serta tampilan validasi error saat login gagal.
3. **Aktivasi Akun Nasabah via Link WhatsApp (`/aktivasi/:token`)**
   * Alur aktivasi akun setelah pengurus mendaftarkan nasabah secara *offline* di cabang.
   * Menampilkan identitas nasabah secara otomatis berdasarkan token, form pembuatan password (minimal 6 karakter), validasi konfirmasi password, dan **auto-login** langsung masuk ke Portal Nasabah.
4. **Halaman Error 404 (`/*`)**
   * Menangani URL yang tidak ditemukan dengan navigasi kembali ke Beranda atau halaman Masuk.
5. **Proteksi Rute & Placeholder Portal Nasabah (`/nasabah`)**
   * Menggunakan `ProtectedRoute` berbasis autentikasi dan *role* (tersimpan di `AuthContext` dan `localStorage`).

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
│   └── images/                      # Aset gambar & ilustrasi dari Figma
│       ├── logo-ecosetor.png
│       ├── auth-illustration.png
│       └── error-404.png
├── src/
│   ├── components/
│   │   ├── common/                  # Komponen reusable antar aktor
│   │   │   └── BrandLogo.jsx
│   │   └── public/                  # Komponen khusus halaman publik
│   │       └── BranchMap.jsx
│   ├── context/
│   │   └── AuthContext.jsx          # State global autentikasi & sesi user
│   ├── layouts/
│   │   └── AuthLayout.jsx           # Layout split-screen untuk Login & Aktivasi
│   ├── mocks/                       # Data JSON/JS dummy sebelum integrasi API BE
│   │   ├── authMock.js
│   │   └── branchesMock.js
│   ├── pages/
│   │   ├── public/                  # Halaman umum tanpa login
│   │   │   ├── BranchLocations.jsx  # Peta & daftar lokasi cabang
│   │   │   ├── Login.jsx            # Halaman masuk & state login gagal
│   │   │   ├── ActivateAccount.jsx  # Aktivasi akun dari link WhatsApp
│   │   │   └── NotFound.jsx         # Halaman error 404
│   │   └── nasabah/                 # Halaman portal nasabah
│   │       └── NasabahDashboard.jsx # Placeholder portal nasabah
│   ├── routes/                      # Pemisahan rute per aktor (anti-konflik merge)
│   │   ├── ProtectedRoute.jsx
│   │   ├── publicRoutes.jsx
│   │   └── nasabahRoutes.jsx
│   ├── services/                    # Layer pemanggilan data (nantinya diganti Axios/API)
│   │   ├── authService.js
│   │   └── branchService.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── postcss.config.js
├── tailwind.config.js
└── package.json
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
Cukup jalankan satu perintah berikut untuk mengunduh seluruh library yang terdaftar di `package.json`:
```bash
npm install
```

> **Catatan (Referensi Library yang Dipasang):**
> Jika ingin mengetahui library tambahan yang digunakan di proyek ini selain bawaan Vite + React:
> ```bash
> npm install react-router-dom lucide-react leaflet
> npm install -D tailwindcss@3 postcss autoprefixer
> ```

### 3. Jalankan Server Development
```bash
npm run dev
```
Aplikasi akan berjalan secara lokal di **`http://localhost:5173`**.

### Build untuk Production
```bash
npm run build
```

---

## Panduan Testing (Mode Data Dummy)

Saat ini proyek masih menggunakan data sementara di folder `src/mocks/` (tidak memerlukan setup database lokal).

### Daftar URL Testing
| Halaman | URL | Keterangan |
| :--- | :--- | :--- |
| Lokasi Cabang | `http://localhost:5173/` | Pencarian, filter cabang, & klik pin peta |
| Login | `http://localhost:5173/login` | Uji login berhasil & login gagal |
| Aktivasi (Valid) | `http://localhost:5173/aktivasi/demo-valid` | Buat password (min. 6 karakter) -> auto-login ke `/nasabah` |
| Aktivasi (Expired) | `http://localhost:5173/aktivasi/demo-expired` | Tampilan tautan aktivasi kedaluwarsa |
| Error 404 | `http://localhost:5173/halaman-tidak-ada` | Tampilan halaman tidak ditemukan |

### Akun Dummy Login
| Role | Username | Password | Tujuan Redirect |
| :--- | :--- | :--- | :--- |
| Nasabah | `sumarni` (atau `NSB-0012`) | `password123` | `/nasabah` |
| Pengurus | `pengurus` | `password123` | `/pengurus` |
| Admin | `admin` | `password123` | `/admin` |

---
