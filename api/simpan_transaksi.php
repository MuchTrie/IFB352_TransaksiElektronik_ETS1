<?php
header('Content-Type: application/json');
require_once '../config/database.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Method tidak valid']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
if (!$input) {
    echo json_encode(['success' => false, 'message' => 'Data tidak valid']);
    exit;
}

$db = getDB();
$db->begin_transaction();

try {
    $id_pengguna  = (int)($input['id_pengguna'] ?? 1);
    $no_struk     = 'TRX-' . date('Ymd') . '-' . strtoupper(substr(uniqid(), -6));
    $subtotal     = (float)$input['subtotal'];
    $pajak        = (float)$input['pajak'];
    $total        = (float)$input['total'];
    $metode       = $db->real_escape_string($input['metode_bayar']);
    $jumlah_bayar = (float)($input['jumlah_bayar'] ?? $total);
    $kembalian    = (float)($input['kembalian'] ?? 0);
    $items        = $input['items'] ?? [];

    if (empty($items)) {
        throw new Exception('Keranjang kosong');
    }

    $stmt = $db->prepare("INSERT INTO transaksi 
        (id_pengguna, no_struk, subtotal, pajak, total, metode_bayar, jumlah_bayar, kembalian, status_bayar)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'lunas')");
    $stmt->bind_param('isdddsdd', $id_pengguna, $no_struk, $subtotal, $pajak, $total, $metode, $jumlah_bayar, $kembalian);
    $stmt->execute();
    $id_transaksi = $db->insert_id;
    $stmt->close();

    $stmt2 = $db->prepare("INSERT INTO detail_transaksi 
        (id_transaksi, id_barang, nama_barang, jumlah, harga_satuan, subtotal)
        VALUES (?, ?, ?, ?, ?, ?)");

    $stmt3 = $db->prepare("UPDATE barang SET stok = stok - ? WHERE id_barang = ? AND stok >= ?");

    foreach ($items as $item) {
        $id_barang   = (int)$item['id_barang'];
        $nama        = $db->real_escape_string($item['nama_barang']);
        $jumlah      = (int)$item['jumlah'];
        $harga       = (float)$item['harga_satuan'];
        $sub         = $jumlah * $harga;

        $stmt2->bind_param('iisidd', $id_transaksi, $id_barang, $nama, $jumlah, $harga, $sub);
        $stmt2->execute();

        $stmt3->bind_param('iii', $jumlah, $id_barang, $jumlah);
        $stmt3->execute();
        if ($db->affected_rows === 0) {
            throw new Exception('Stok barang "' . $nama . '" tidak mencukupi');
        }
    }

    $stmt2->close();
    $stmt3->close();
    $db->commit();

    echo json_encode([
        'success'      => true,
        'no_struk'     => $no_struk,
        'id_transaksi' => $id_transaksi,
        'message'      => 'Transaksi berhasil'
    ]);

} catch (Exception $e) {
    $db->rollback();
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}

$db->close();
