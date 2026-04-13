<?php
header('Content-Type: application/json');
require_once '../config/database.php';

$db = getDB();

$sql = "SELECT t.id_transaksi, t.no_struk, t.waktu_transaksi,
               t.subtotal, t.pajak, t.total,
               t.metode_bayar, t.jumlah_bayar, t.kembalian, t.status_bayar,
               p.nama AS kasir
        FROM transaksi t
        JOIN pengguna p ON t.id_pengguna = p.id_pengguna
        ORDER BY t.waktu_transaksi DESC
        LIMIT 50";

$result = $db->query($sql);
$rows = [];
while ($row = $result->fetch_assoc()) {
    $rows[] = $row;
}

$db->close();
echo json_encode($rows);
