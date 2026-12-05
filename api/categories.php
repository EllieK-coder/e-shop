<?php
require __DIR__ . "/db.php";
header("Content-Type: application/json");

$stmt = $pdo->query("SELECT DISTINCT category FROM products ORDER BY category");
echo json_encode($stmt->fetchAll(PDO::FETCH_COLUMN));