# Aplikasi Pembayaran POS - PHP & MySQL

## Struktur File
```
pos_app/
├── index.php                    # Halaman utama aplikasi
├── database.sql                 # Script pembuatan database & tabel
├── config/
│   └── database.php             # Konfigurasi koneksi database
├── api/
│   ├── get_barang.php           # API: ambil daftar barang
│   ├── simpan_transaksi.php     # API: simpan transaksi baru
│   ├── get_riwayat.php          # API: ambil riwayat transaksi
│   └── get_detail_transaksi.php # API: detail transaksi per ID
└── assets/
    ├── css/style.css            # Stylesheet
    └── js/app.js                # JavaScript utama
```

## Cara Instalasi

### 1. Persyaratan
- PHP >= 7.4
- MySQL >= 5.7 atau MariaDB >= 10.3
- Web server (Apache/Nginx) dengan XAMPP, Laragon, atau sejenisnya

### 2. Setup Database
1. Buka phpMyAdmin atau MySQL CLI
2. Jalankan file `database.sql`:
   ```sql
   source /path/to/pos_app/database.sql;
   ```
   Atau import melalui phpMyAdmin → Import → pilih file `database.sql`

### 3. Konfigurasi Koneksi
Edit file `config/database.php` sesuai konfigurasi MySQL Anda:
```php
define('DB_HOST', 'localhost');   // host MySQL
define('DB_USER', 'root');        // username MySQL
define('DB_PASS', '');            // password MySQL
define('DB_NAME', 'pos_pembayaran');
```

### 4. Jalankan Aplikasi
- Letakkan folder `pos_app` di dalam `htdocs` (XAMPP) atau `www` (Laragon)
- Akses melalui browser: `http://localhost/pos_app`

## Akun Default
| Peran | Email | Password |
|-------|-------|----------|
| Admin | admin@pos.com | password |
| Kasir | kasir@pos.com | password |

## Fitur Aplikasi

### Metode Pembayaran
1. **Tunai** - Pilih pecahan uang logam/kertas, hitung kembalian otomatis
2. **Kartu Debit/Kredit** - Form input data kartu, opsi cicilan untuk kredit
3. **Uang Digital** - GoPay, OVO, DANA, ShopeePay, QRIS, LinkAja + tampilan QR

### Fitur Lainnya
- Katalog barang dengan info stok real-time
- Keranjang belanja dengan tambah/kurang/hapus item
- Kalkulasi pajak 11% otomatis
- Cetak struk transaksi
- Riwayat 50 transaksi terakhir
- Update stok otomatis setelah transaksi
