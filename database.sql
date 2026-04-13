-- ============================================================
-- DATABASE: pos_pembayaran
-- ============================================================
CREATE DATABASE IF NOT EXISTS pos_pembayaran
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE pos_pembayaran;

-- ============================================================
-- TABEL PENGGUNA
-- ============================================================
CREATE TABLE IF NOT EXISTS pengguna (
    id_pengguna   INT PRIMARY KEY AUTO_INCREMENT,
    nama          VARCHAR(100)  NOT NULL,
    email         VARCHAR(100)  NOT NULL UNIQUE,
    password_hash VARCHAR(255)  NOT NULL,
    peran         ENUM('admin','kasir') NOT NULL DEFAULT 'kasir',
    dibuat_pada   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- TABEL BARANG
-- ============================================================
CREATE TABLE IF NOT EXISTS barang (
    id_barang   INT PRIMARY KEY AUTO_INCREMENT,
    nama_barang VARCHAR(150)   NOT NULL,
    sku         VARCHAR(50)    NOT NULL UNIQUE,
    stok        INT            NOT NULL DEFAULT 0,
    harga_jual  DECIMAL(15,2)  NOT NULL,
    dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- TABEL TRANSAKSI
-- ============================================================
CREATE TABLE IF NOT EXISTS transaksi (
    id_transaksi    INT PRIMARY KEY AUTO_INCREMENT,
    id_pengguna     INT           NOT NULL,
    no_struk        VARCHAR(30)   NOT NULL UNIQUE,
    waktu_transaksi TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    subtotal        DECIMAL(15,2) NOT NULL DEFAULT 0,
    pajak           DECIMAL(15,2) NOT NULL DEFAULT 0,
    total           DECIMAL(15,2) NOT NULL DEFAULT 0,
    metode_bayar    ENUM('tunai','kartu_debit','kartu_kredit','gopay','ovo','dana','shopeepay','qris','linkaja') NOT NULL,
    jumlah_bayar    DECIMAL(15,2) DEFAULT 0,
    kembalian       DECIMAL(15,2) DEFAULT 0,
    status_bayar    ENUM('lunas','pending','batal') DEFAULT 'lunas',
    FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_pengguna)
);

-- ============================================================
-- TABEL DETAIL TRANSAKSI
-- ============================================================
CREATE TABLE IF NOT EXISTS detail_transaksi (
    id_detail    INT PRIMARY KEY AUTO_INCREMENT,
    id_transaksi INT           NOT NULL,
    id_barang    INT           NOT NULL,
    nama_barang  VARCHAR(150)  NOT NULL,
    jumlah       INT           NOT NULL,
    harga_satuan DECIMAL(15,2) NOT NULL,
    subtotal     DECIMAL(15,2) NOT NULL,
    FOREIGN KEY (id_transaksi) REFERENCES transaksi(id_transaksi),
    FOREIGN KEY (id_barang)    REFERENCES barang(id_barang)
);

-- ============================================================
-- DATA AWAL PENGGUNA (password: admin123)
-- ============================================================
INSERT IGNORE INTO pengguna (nama, email, password_hash, peran) VALUES
('Administrator', 'admin@pos.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
('Kasir 1',       'kasir@pos.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'kasir');

-- ============================================================
-- DATA AWAL BARANG
-- ============================================================
INSERT IGNORE INTO barang (nama_barang, sku, stok, harga_jual) VALUES
('Minyak Goreng 1L',  'MG-001', 100, 18000),
('Beras 5kg',         'BR-001',  50, 72000),
('Gula Pasir 1kg',    'GP-001', 200, 15000),
('Kopi Sachet',       'KP-001', 500,  3500),
('Indomie Goreng',    'IM-001', 300,  3500),
('Sabun Mandi',       'SB-001', 150,  5000),
('Shampoo 170ml',     'SH-001',  80, 22000),
('Air Mineral 1.5L',  'AM-001', 400,  5000),
('Teh Celup 25s',     'TC-001', 120, 12000);
