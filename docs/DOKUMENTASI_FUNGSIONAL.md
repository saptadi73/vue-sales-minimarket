# Dokumentasi Fungsional Sales Minimarket

## 1. Tujuan

Frontend ini digunakan untuk proses Sales Minimarket/Susu Olahan yang terhubung ke Odoo production.

## 2. Konfigurasi Production

Konfigurasi berikut bersifat tetap dan tidak dapat diubah dari halaman login:

- URL Odoo: `https://siskab.kanjabung.com`
- Database: `odoo_prod`
- Frontend production: `https://suol.kanjabung.com`

Konfigurasi aplikasi berada di `src/config/app.ts` dan dikompilasi ke bundle production.

## 3. Login

Pengguna hanya mengisi:

1. Email/Username Odoo
2. Password Odoo

Saat tombol Login ditekan, frontend mengirim JSON-RPC `POST /api/sales/authenticate` ke Odoo dengan database `odoo_prod`. Input URL Odoo dan database sengaja dihilangkan agar pengguna selalu masuk ke server production yang benar.

## 4. Modul Fungsional

- Dashboard ringkasan pengguna dan perusahaan.
- Pembuatan Sales Order melalui grid produk minimarket.
- Pembuatan Sales Order susu olahan.
- Pencarian customer dan master produk.
- Pemilihan toko, kendaraan, dan data pengiriman.
- Daftar, detail, perubahan, dan konfirmasi Sales Order.
- Laporan pengiriman berdasarkan periode, toko, dan kendaraan.
- Ekspor laporan untuk kebutuhan operasional.
- Ganti password akun Odoo melalui menu pengguna.

## 5. Alur Request

Frontend memanggil endpoint API Odoo di bawah `/api/sales/*`. Pada production, Nginx juga menyediakan reverse proxy `/api/` ke `https://siskab.kanjabung.com` sebagai jalur kompatibilitas. Konfigurasi frontend tetap menggunakan URL Odoo fixed di `src/config/app.ts`.

### Ganti Password

Menu **Ganti Password** menggunakan endpoint standar Odoo `POST /web/session/change_password` melalui session login aktif. Pengguna mengisi password saat ini, password baru, dan konfirmasi password baru. Frontend tidak menyimpan password dan tidak mengirim password melalui custom header.

## 6. Build dan Deployment

Build production:

```bash
npm install
npm run build
```

Artifact statis berada di folder `dist`. Deployment production menempatkan isinya di `/var/www/suol` dan menyajikannya melalui Nginx pada `https://suol.kanjabung.com`.
