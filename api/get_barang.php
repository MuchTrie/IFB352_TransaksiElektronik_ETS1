<?php
header('Content-Type: application/json');
require_once '../config/database.php';

$db = getDB();
$result = $db->query("SELECT id_barang, nama_barang, sku, stok, harga_jual FROM barang ORDER BY nama_barang");
$barang = [];
while ($row = $result->fetch_assoc()) {
    $barang[] = $row;
}
$db->close();
echo json_encode($barang);
