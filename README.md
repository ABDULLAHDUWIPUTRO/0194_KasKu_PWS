# KasKu PWS — Backend REST API + Swagger

Backend Express.js dan Sequelize (PostgreSQL) dengan relasi `users`, `kategori`, `dompet`, `transaksi`, `anggaran`, dan `target_tabungan`, dilengkapi autentikasi JWT (`access_token` & `refresh_token`), RBAC (`admin` & `pengguna`), serta dokumentasi Swagger UI.

## Identitas Mahasiswa
- **Nama:** Abdullah Duwiputro
- **NIM:** 20240140194
- **Mata Kuliah:** Pengembangan Web Service (PWS)
- **Repository GitHub:** `https://github.com/ABDULLAHDUWIPUTRO/0194_KasKu_PWS.git`

## Menjalankan di lokal
1. Clone repository dan buka folder **`0194_KasKu_PWS`** di VS Code.
2. Jalankan `npm ci` (atau `npm install`).
3. Salin `.env.example` menjadi `.env`, lalu isi konfigurasi PostgreSQL (Supabase) dan JWT sendiri.
4. Jalankan `npm run seed` untuk membuat akun demo dan kategori awal.
5. Jalankan `npm start` (atau `npm run dev` untuk mode nodemon).
6. Buka `http://localhost:3000/api-docs`. JSON OpenAPI tersedia di `http://localhost:3000/openapi.json`, dan health check di `http://localhost:3000/health`.

## Pengujian melalui Swagger UI
1. Buka `POST /auth/register`, klik **Try it out**, isi `nama`, `email`, dan `password`, lalu **Execute**.
2. Buka `POST /auth/login`, isi email/password yang sama (atau akun demo di bawah), lalu salin nilai **`access_token`** dari response.
   - **Admin:** `admin@kasku.com` / `admin123`
   - **Pengguna:** `user@kasku.com` / `user123`
3. Klik **Authorize**, masukkan token saja (tanpa awalan `Bearer `), klik **Authorize**, lalu **Close**.
4. Buat dompet melalui `POST /dompet` dan catat ID hasilnya. Kategori awal sudah tersedia lewat seed (`GET /kategori`), sedangkan tambah/ubah/hapus kategori khusus role `admin`.
5. Tambahkan transaksi melalui `POST /transaksi`. Isi `dompet_id` dan `kategori_id` dengan ID yang valid. Contoh:

```json
{
  "dompet_id": 1,
  "kategori_id": 3,
  "jenis": "pengeluaran",
  "nominal": 35000,
  "tanggal": "2026-12-29",
  "catatan": "Makan siang"
}