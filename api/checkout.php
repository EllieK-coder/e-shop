<?php
require __DIR__ . "/db.php";
require __DIR__ . "/require_login.php";

header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed."]);
    exit;
}

$userId = $_SESSION["user_id"];

// 1. Read the cart with prices FROM THE DATABASE (never trust browser prices)
$stmt = $pdo->prepare("
    SELECT cart_items.product_id, cart_items.quantity, products.price
    FROM cart_items
    JOIN products ON products.id = cart_items.product_id
    WHERE cart_items.user_id = ?
");
$stmt->execute([$userId]);
$items = $stmt->fetchAll();

if (count($items) === 0) {
    http_response_code(400);
    echo json_encode(["error" => "Your cart is empty."]);
    exit;
}

// 2. Work out the total
$total = 0;
foreach ($items as $item) {
    $total += $item["price"] * $item["quantity"];
}
$total = round($total, 2);

// 3. Save the order: all or nothing
try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare("INSERT INTO orders (user_id, total) VALUES (?, ?)");
    $stmt->execute([$userId, $total]);
    $orderId = $pdo->lastInsertId();   // the id the new order just got

    $stmt = $pdo->prepare("
        INSERT INTO order_items (order_id, product_id, quantity, unit_price)
        VALUES (?, ?, ?, ?)
    ");
    foreach ($items as $item) {
        $stmt->execute([$orderId, $item["product_id"], $item["quantity"], $item["price"]]);
    }

    $stmt = $pdo->prepare("DELETE FROM cart_items WHERE user_id = ?");
    $stmt->execute([$userId]);

    $pdo->commit();
} catch (Exception $e) {
    $pdo->rollBack();
    http_response_code(500);
    echo json_encode(["error" => "Could not place the order."]);
    exit;
}

http_response_code(201);
echo json_encode(["message" => "Order placed.", "orderId" => $orderId]);