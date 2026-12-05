<?php
require __DIR__ . "/db.php";

// Tell the browser this response is JSON, not an HTML page.
header("Content-Type: application/json");

// Read ?page= and ?limit= from the URL, with safe defaults
$page  = max(1, (int) ($_GET["page"] ?? 1));
$limit = min(50, max(1, (int) ($_GET["limit"] ?? 12)));
$offset = ($page - 1) * $limit;

// Filters from the URL
$search   = trim($_GET["search"] ?? "");
$category = $_GET["category"] ?? "all";
$sort     = $_GET["sort"] ?? "default";

$where  = [];   // SQL conditions, e.g. "category = ?"
$params = [];   // the values for their ? marks, in the same order

if ($search !== "") {
    $where[]  = "name LIKE ?";
    $params[] = "%" . $search . "%";
}

if ($category !== "all") {
    $where[]  = "category = ?";
    $params[] = $category;
}

// ["name LIKE ?", "category = ?"]  →  "WHERE name LIKE ? AND category = ?"
$whereSql = count($where) > 0 ? "WHERE " . implode(" AND ", $where) : "";

// Sort: only these fixed options can reach the SQL (never the user's text)
$sortOptions = [
    "default"    => "id",
    "price-asc"  => "price ASC",
    "price-desc" => "price DESC",
    "name-asc"   => "name ASC",
    "name-desc"  => "name DESC",
];
$orderSql = $sortOptions[$sort] ?? "id";   // unknown value → default

// How many products match the filters (for "hasMore" and "X found")
$countStmt = $pdo->prepare("SELECT COUNT(*) FROM products $whereSql");
$countStmt->execute($params);
$total = (int) $countStmt->fetchColumn();

// One page of matching products
$stmt = $pdo->prepare("
    SELECT id, name, price, category, image, description, in_stock AS inStock
    FROM products
    $whereSql
    ORDER BY $orderSql
    LIMIT ? OFFSET ?
");

// Filter values first: positions 1, 2, ...
foreach ($params as $i => $value) {
    $stmt->bindValue($i + 1, $value);
}
// Then LIMIT and OFFSET: the next two positions
$stmt->bindValue(count($params) + 1, $limit, PDO::PARAM_INT);
$stmt->bindValue(count($params) + 2, $offset, PDO::PARAM_INT);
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