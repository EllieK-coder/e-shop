<?php
require __DIR__ . "/db.php";
require __DIR__ . "/require_login.php";

header("Content-Type: application/json");

$stmt = $pdo->prepare("
    SELECT orders.id AS order_id, orders.total, orders.created_at,
           products.name, order_items.quantity, order_items.unit_price
    FROM orders
    JOIN order_items ON order_items.order_id = orders.id
    JOIN products ON products.id = order_items.product_id
    WHERE orders.user_id = ?
    ORDER BY orders.id DESC
");
$stmt->execute([$_SESSION["user_id"]]);
$rows = $stmt->fetchAll();

// Group the flat rows: one entry per order, with its lines inside
$orders = [];

foreach ($rows as $row) {
    $id = $row["order_id"];

    // First time we see this order? Create it.
    if (!isset($orders[$id])) {
        $orders[$id] = [
            "id" => (int) $id,
            "total" => (float) $row["total"],
            "createdAt" => $row["created_at"],
            "items" => [],
        ];
    }

    // Add this line to its order
    $orders[$id]["items"][] = [
        "name" => $row["name"],
        "quantity" => (int) $row["quantity"],
        "unitPrice" => (float) $row["unit_price"],
    ];
}

echo json_encode(array_values($orders));