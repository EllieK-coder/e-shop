<?php
require __DIR__ . "/db.php";
require __DIR__ . "/require_login.php";

header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed."]);
    exit;
}

$items = json_decode(file_get_contents("php://input"), true) ?? [];

$stmt = $pdo->prepare("
    INSERT INTO cart_items (user_id, product_id, quantity)
    VALUES (?, ?, ?)
    ON CONFLICT(user_id, product_id) DO UPDATE SET quantity = quantity + excluded.quantity
");

foreach ($items as $item) {
    $stmt->execute([$_SESSION["user_id"], (int) $item["id"], (int) $item["quantity"]]);
}

echo json_encode(["message" => "Cart synced."]);