<?php
require __DIR__ . "/../api/db.php";

// Start fresh every time this script runs.
// Child tables first (they point at the others).
$pdo->exec("DROP TABLE IF EXISTS order_items");
$pdo->exec("DROP TABLE IF EXISTS orders");
$pdo->exec("DROP TABLE IF EXISTS cart_items");
$pdo->exec("DROP TABLE IF EXISTS products");
$pdo->exec("DROP TABLE IF EXISTS users");

$pdo->exec("
  CREATE TABLE products (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    price       REAL NOT NULL,
    category    TEXT NOT NULL,
    image       TEXT,
    description TEXT,
    in_stock    INTEGER NOT NULL DEFAULT 1
  )
");

$pdo->exec("
  CREATE TABLE users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    TEXT DEFAULT CURRENT_TIMESTAMP
  )
");

// What a user has in their cart right now
$pdo->exec("
  CREATE TABLE cart_items (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity   INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    UNIQUE(user_id, product_id)
  )
");

// One row per checkout
$pdo->exec("
  CREATE TABLE orders (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL,
    total      REAL NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )
");

// The lines of each order
$pdo->exec("
  CREATE TABLE order_items (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id   INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity   INTEGER NOT NULL,
    unit_price REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  )
");

$products = [
  ["Wireless Headphones", 59.99, "Electronics", "https://picsum.photos/seed/headphones/400/300", "Over-ear Bluetooth headphones with 30h battery life.", 1],
  ["Mechanical Keyboard", 89.50, "Electronics", "https://picsum.photos/seed/keyboard/400/300", "RGB mechanical keyboard with brown switches.", 1],
  ["Cotton T-Shirt", 14.90, "Clothing", "https://picsum.photos/seed/tshirt/400/300", "Soft 100% cotton t-shirt, unisex fit.", 0],
  ["Denim Jacket", 49.00, "Clothing", "https://picsum.photos/seed/jacket/400/300", "Classic blue denim jacket.", 1],
  ["Ceramic Mug", 8.50, "Home", "https://picsum.photos/seed/mug/400/300", "350ml handmade ceramic mug.", 1],
  ["Desk Lamp", 24.99, "Home", "https://picsum.photos/seed/lamp/400/300", "LED desk lamp with adjustable brightness.", 1],
  ["JavaScript Book", 32.00, "Books", "https://picsum.photos/seed/jsbook/400/300", "A beginner-friendly guide to modern JavaScript.", 0],
  ["Notebook Set", 11.75, "Books", "https://picsum.photos/seed/notebook/400/300", "Pack of 3 dotted A5 notebooks.", 1],
];

$stmt = $pdo->prepare("
  INSERT INTO products (name, price, category, image, description, in_stock)
  VALUES (?, ?, ?, ?, ?, ?)
");

foreach ($products as $product) {
  $stmt->execute($product);
}

echo "Created tables: products, users, cart_items, orders, order_items\n";
echo "Inserted " . count($products) . " products\n";