<?php
require __DIR__ . "/db.php";
header("Content-Type: application/json");

$id = (int) ($_GET["id"] ?? 0);

$stmt = $pdo->prepare("
    SELECT id, name, price, category, image, description, in_stock AS inStock
    FROM products
    WHERE id = ?
");
$stmt->execute([$id]);
$product = $stmt->fetch();   // ONE row, or false

if (!$product) {
    http_response_code(404);
    echo json_encode(["error" => "Product not found."]);
    exit;
}

$product["inStock"] = (bool) $product["inStock"];
echo json_encode($product);