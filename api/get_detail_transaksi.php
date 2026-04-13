<?php
header('Content-Type: application/json');
require_once '../config/database.php';

$id = (int)($_GET['id'] ?? 0);
if (!$id) {
    echo json_encode(['error' => 'ID tidak valid']);
    exit;
}

$db = getDB();

$stmt = $db->prepare("SELECT t.*, p.nama AS kasir
    FROM transaksi t
    JOIN pengguna p ON t.id_pengguna = p.id_pengguna
    WHERE t.id_transaksi = ?");
$stmt->bind_param('i', $id);
$stmt->execute();
$transaksi = $stmt->get_result()->fetch_assoc();
$stmt->close();

if (!$transaksi) {
    echo json_encode(['error' => 'Transaksi tidak ditemukan']);
    $db->close();
    exit;
}

$stmt2 = $db->prepare("SELECT * FROM detail_transaksi WHERE id_transaksi = ?");
$stmt2->bind_param('i', $id);
$stmt2->execute();
$result = $stmt2->get_result();
$items = [];
while ($row = $result->fetch_assoc()) {
    $items[] = $row;
}
$stmt2->close();
$db->close();

echo json_encode(['transaksi' => $transaksi, 'items' => $items]);
