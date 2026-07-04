# 🏥 ERM Medis — Versi PHP + MySQL (XAMPP)

Ini adalah hasil konversi penuh dari aplikasi **ERM Medis** (asalnya Google Apps
Script + Google Sheets) menjadi aplikasi web **PHP + MySQL** yang bisa dijalankan
di **XAMPP**. Seluruh fitur dipertahankan 1:1:

- 🔐 Login (Admin / Dokter / Perawat) dengan password ter-hash SHA-256
- 📊 Dashboard: Pasien Aktif, Pasien Pulang, Operan Jaga + statistik
- ➕ Pendaftaran pasien baru
- 📋 Pengkajian Awal Rawat Inap (identitas, anamnesis, TTV, GCS, B1–B5,
  skrining nyeri, status fungsional, psikososial, diagnosa medis)
- 🩺 Diagnosa & Implementasi Keperawatan (dengan pencarian SDKI)
- 📝 CPPT (SOAP + instruksi & verifikasi DPJP)
- 🏠 Discharge Planning (+ daftar obat pulang)
- 🕐 Riwayat Pemeriksaan (upload file/gambar hasil lab, radiologi, dll.)
- 🔄 Operan Jaga lengkap M1–M5 + **tanda tangan digital** (canvas → PNG)
- 📥 **Export data ke Excel**: daftar pasien (dari Dashboard) & rekam medis lengkap per pasien (dari Detail Pasien)

---

## 📦 Struktur Folder

```
erm_medis/
├── api.php                 ← seluruh backend (pengganti Code.gs)
├── install.php              ← jalankan sekali untuk membuat user default
├── index.php                 ← halaman utama aplikasi (SPA)
├── config/
│   └── database.php          ← kredensial database
├── includes/
│   └── functions.php
├── database/
│   └── schema.sql             ← struktur tabel MySQL
└── assets/
    ├── css/style.css
    └── js/
        ├── grun.js            ← shim pengganti google.script.run
        ├── form.js            ← logika semua tab form
        └── app.js              ← logika dashboard & login
```

---

## 🚀 Cara Instalasi di XAMPP

1. **Copy folder** `erm_medis` ke dalam folder `htdocs` XAMPP Anda, misalnya:
   `C:\xampp\htdocs\erm_medis` (Windows) atau `/opt/lampp/htdocs/erm_medis` (Linux).

2. **Jalankan Apache & MySQL** dari XAMPP Control Panel.

3. **Buat database** lewat phpMyAdmin (`http://localhost/phpmyadmin`):
   - Klik tab **Import**, pilih file `database/schema.sql`, lalu klik **Go**.
   - Ini akan membuat database `erm_medis` beserta seluruh tabel dan 3 data
     pasien contoh.

4. **Cek kredensial database** di `config/database.php`. Default XAMPP:
   ```php
   DB_HOST = 'localhost'
   DB_NAME = 'erm_medis'
   DB_USER = 'root'
   DB_PASS = ''   // kosong
   ```
   Sesuaikan jika instalasi XAMPP Anda memakai password root.

5. **Buat akun login default** — buka browser ke:
   ```
   http://localhost/erm_medis/install.php
   ```
   Ini akan membuat 3 akun dengan password ter-hash yang benar:
   - `admin / admin123`
   - `dokter1 / dokter123`
   - `perawat1 / perawat123`

   ⚠️ Setelah sukses, **hapus atau rename `install.php`** demi keamanan.

6. **Buka aplikasi**:
   ```
   http://localhost/erm_medis/index.php
   ```
   Login dengan salah satu akun di atas.

---

## ⚙️ Catatan Konfigurasi PHP (php.ini)

Karena fitur **Riwayat Pemeriksaan** dan **tanda tangan digital Operan Jaga**
mengirim file sebagai base64 lewat POST, sebaiknya naikkan batas berikut di
`php.ini` XAMPP (`C:\xampp\php\php.ini`), lalu restart Apache:

```ini
post_max_size = 20M
upload_max_filesize = 20M
max_execution_time = 120
```

---

## 📥 Fitur Export ke Excel

Ada dua jenis export, keduanya bisa diakses langsung dari tombol di aplikasi:

1. **Export Daftar Pasien** — tombol "📥 Export Excel" di Dashboard.
   Mengunduh file **.csv** berisi daftar pasien sesuai tab yang sedang aktif
   (Pasien Aktif / Pasien Pulang). File CSV terbuka otomatis dan rapi di Excel.

2. **Export Rekam Medis Lengkap** — tombol "📥 Export Rekam Medis (Excel)"
   di halaman Detail Pasien. Mengunduh satu file **.xls** berisi seluruh data
   pasien tersebut: Data Pasien, Pengkajian Awal RI, Diagnosa Keperawatan,
   Implementasi, CPPT, Discharge Planning, dan Riwayat Pemeriksaan — semua
   dalam satu file yang siap dicetak/diarsipkan.

   > Catatan: file `.xls` ini dibuat dengan format tabel HTML (bukan biner
   > `.xlsx` asli), jadi saat pertama dibuka Excel mungkin menampilkan
   > peringatan *"format file dan ekstensi tidak cocok"* — ini normal dan
   > aman, tinggal klik **Yes/Ya** untuk membukanya. Isinya tetap terbaca
   > sempurna sebagai tabel Excel biasa.

Kedua export ini mewajibkan sesi login aktif (`export.php` memeriksa session
PHP sebelum mengizinkan download).

---

## 🔧 Bagaimana Cara Kerjanya

Aplikasi asli ditulis untuk Google Apps Script, di mana frontend memanggil
fungsi backend lewat `google.script.run.withSuccessHandler(...).namaFungsi(...)`.

Agar **logika JavaScript asli (form.js & app.js) tidak perlu ditulis ulang
sama sekali**, dibuat sebuah *shim* `assets/js/grun.js` yang meniru API
`google.script.run` — setiap pemanggilan otomatis dikonversi menjadi request
`fetch()` ke `api.php`, dan `api.php` meniru seluruh fungsi yang dulunya ada
di `Code.gs` (login, simpan pengkajian, CPPT, implementasi, discharge,
riwayat, operan jaga, dsb.), membaca/menulis ke **MySQL** menggunakan PDO,
lalu mengirim balik JSON dengan format field yang identik dengan Google
Sheets asli (`NoRM`, `Nama`, dll.) supaya kode rendering tabel/form tidak
perlu diubah.

Setiap sheet Google Sheets dikonversi 1:1 menjadi tabel MySQL:

| Google Sheet             | Tabel MySQL              |
|---------------------------|---------------------------|
| Users                     | `users`                   |
| MasterPasien               | `master_pasien`            |
| RawatInap                  | `rawat_inap`                |
| DiagnosaKeperawatan        | `diagnosa_keperawatan`      |
| ImplementasiKep             | `implementasi_kep`           |
| CPPT                        | `cppt`                        |
| DischargePlanning            | `discharge_planning`           |
| RiwayatPemeriksaan            | `riwayat_pemeriksaan`            |
| OperanJaga                     | `operan_jaga`                      |

---

## 🔒 Keamanan

- Password disimpan sebagai **hash SHA-256** (bukan plaintext).
- Semua query database memakai **prepared statements (PDO)** — aman dari SQL Injection.
- Folder `config/` diblokir akses langsung lewat `.htaccess`.
- Autentikasi memakai **PHP session**; setiap endpoint di `api.php` (kecuali
  login & cek sesi) mewajibkan sesi aktif.
- **Setelah instalasi selesai, hapus `install.php`** agar tidak bisa dijalankan ulang.

---

## ➕ Menambahkan Pengguna Baru

Lewat phpMyAdmin, jalankan query berikut (ganti nilai sesuai kebutuhan).
Untuk membuat hash password SHA-256, Anda bisa memakai fungsi MySQL `SHA2()`:

```sql
INSERT INTO users (username, password, role, nama_lengkap)
VALUES ('perawat2', SHA2('passwordBaru123', 256), 'Perawat', 'Ns. Contoh Nama');
```

---

Selamat menggunakan ERM Medis versi PHP/MySQL! 🎉
