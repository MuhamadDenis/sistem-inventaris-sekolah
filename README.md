# 🏫 School Inventory Management System (Backend API)

Backend RESTful API untuk sistem manajemen inventaris sekolah (Peminjaman & Pengembalian Barang). Dibangun menggunakan Node.js, Express, dan MongoDB dengan menerapkan sistem *Role-Based Access Control* (RBAC), dokumentasi interaktif Swagger, serta pencatatan log aktivitas sistem.

---

## 🌐 Deployment & Dokumentasi Production

- **Production Base URL:** `https://sistem-inventaris-sekolah-orpin.vercel.app`
- **Swagger UI:** `https://sistem-inventaris-sekolah-orpin.vercel.app/api-docs/`
- **OpenAPI Spec (JSON):** `https://sistem-inventaris-sekolah-orpin.vercel.app/api-docs.json`

---

## 🔐 Akun Demo / Kredensial Pengujian

Setelah menjalankan script seed (`npm run seed`), gunakan kredensial berikut untuk menguji endpoint khusus **Admin**, atau daftar akun **User** baru melalui `POST /api/auth/register`:

- **Admin:**
  - **Email:** `admin@sekolah.sch.id`
  - **Password:** `Admin12345`
- **User:**
  - Registrasi mandiri melalui `POST /api/auth/register` (otomatis mendapat `role: "user"`).

---

## 🚀 Fitur Utama
- **Autentikasi & Otorisasi**: Sistem keamanan berbasis JWT (JSON Web Token) dengan peran (*roles*) ganda: **Admin** dan **User**.
- **Manajemen Barang (Items)**: CRUD data barang lengkap dengan pengelolaan stok secara real-time.
- **Sistem Peminjaman (Loans)**:
  - Pengajuan peminjaman barang oleh *User*.
  - Verifikasi (Setujui/Tolak) oleh *Admin* yang otomatis memotong stok barang.
  - Fitur pengembalian barang (*Return*) yang otomatis mengembalikan jumlah stok ke sistem.
- **Activity Log**: Pencatatan riwayat aktivitas pengguna dan integrasi sistem eksternal.
- **Dokumentasi API**: Terintegrasi penuh dengan Swagger