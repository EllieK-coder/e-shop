<?php
require __DIR__ . "/db.php";

// Tell the browser this response is JSON, not an HTML page.
header("Content-Type: application/json");

// Read ?page= and ?limit= from the URL, with safe defaults
$page  = max(1, (int) ($_GET["page"] ?? 1));
$limit = min(50, max(1, (int) ($_GET["limit"] ?? 12)));
$offset = ($page - 1) * $limit;

// How many products exist in total (to know if there's more)
$total = (int) $pdo->query("SELECT COUNT(*) FROM products")->fetchColumn();

$stmt = $pdo->prepare("
    SELECT id, name, price, category, image, description, in_stock AS inStock
    FROM products
    ORDER BY id
    LIMIT ? OFFSET ?
");
$stmt->bindValue(1, $limit, PDO::PARAM_INT);
$stmt->bindValue(2, $offset, PDO::PARAM_INT);
$stmt->execute();
$products = $stmt->fetchAll();

// SQLite stores true/false as 1/0, so convert it back for JavaScript.
$products = array_map(function ($product) {
  $product["inStock"] = (bool) $product["inStock"];
  return $product;
}, $products);

echo json_encode([
    "products" => $products,
    "total"    => $total,
    "page"     => $page,
    "hasMore"  => $offset + count($products) < $total,
]);