# Aplikasi Pembayaran POS - PHP & MySQL

**Tugas Pengerjaan**: Soal Nomor 3 - ETS1 Mata Kuliah Transaksi Elektronik

## Deskripsi Aplikasi

Aplikasi Pembayaran POS (Point of Sale) adalah sistem pembayaran berbasis web yang dibangun menggunakan PHP dan MySQL. Aplikasi ini mendukung berbagai metode pembayaran modern termasuk tunai, kartu debit/kredit, dan dompet digital (e-wallet) seperti GoPay, OVO, DANA, dan lainnya.

Aplikasi ini dirancang untuk mendemonstrasikan implementasi sistem transaksi elektronik yang aman dan efisien dengan fitur-fitur seperti:
- Manajemen katalog barang dan stok
- Keranjang belanja interaktif
- Validasi dan pemrosesan pembayaran otomatis
- Pencatatan riwayat transaksi
- Integrasi dengan berbagai metode pembayaran

## Preview Aplikasi

### Halaman Utama dengan Metode Pembayaran Digital
![Preview 1](Preview/1.png)

### Halaman Metode Pembayaran (Tunai & E-Wallet)
![Preview 2](Preview/2.png)

### Halaman Pembayaran Kartu Debit/Kredit
![Preview 3](Preview/3.png)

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
