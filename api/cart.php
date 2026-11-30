<?php
require __DIR__ . "/db.php";
require __DIR__ . "/require_login.php";

header("Content-Type: application/json");

$method = $_SERVER["REQUEST_METHOD"];

if ($method === "GET") {
    $stmt = $pdo->prepare("
        SELECT products.id, products.name, products.price, products.image, cart_items.quantity
        FROM cart_items
        JOIN products ON products.id = cart_items.product_id
        WHERE cart_items.user_id = ?
    ");
    $stmt->execute([$_SESSION["user_id"]]);
    echo json_encode($stmt->fetchAll());
    exit;
}
// Every method except GET sends JSON in the body
$data = json_decode(file_get_contents("php://input"), true);
$productId = (int) ($data["productId"] ?? 0);

if ($method === "POST") {
    $stmt = $pdo->prepare("
        INSERT INTO cart_items (user_id, product_id, quantity)
        VALUES (?, ?, 1)
        ON CONFLICT(user_id, product_id) DO UPDATE SET quantity = quantity + 1
    ");
    $stmt->execute([$_SESSION["user_id"], $productId]);
    http_response_code(201);
    echo json_encode(["message" => "Added to cart."]);
    exit;
}
if ($method === "PUT") {
    $quantity = (int) ($data["quantity"] ?? 0);

    if ($quantity <= 0) {
        // 0 or less = remove the item
        $stmt = $pdo->prepare("DELETE FROM cart_items WHERE user_id = ? AND product_id = ?");
        $stmt->execute([$_SESSION["user_id"], $productId]);
    } else {
        $stmt = $pdo->prepare("UPDATE cart_items SET quantity = ? WHERE user_id = ? AND product_id = ?");
        $stmt->execute([$quantity, $_SESSION["user_id"], $productId]);
    }
    echo json_encode(["message" => "Cart updated."]);
    exit;
}

if ($method === "DELETE") {
    $stmt = $pdo->prepare("DELETE FROM cart_items WHERE user_id = ? AND product_id = ?");
    $stmt->execute([$userId, $productId]);
    echo json_encode(["message" => "Removed from cart."]);
    exit;
}

// Anything else (PATCH etc.)
http_response_code(405);
echo json_encode(["error" => "Method not allowed."]);