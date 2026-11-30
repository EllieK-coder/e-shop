<?php
session_start();

if (!isset($_SESSION["user_id"])) {
    http_response_code(401);
    header("Content-Type: application/json");
    echo json_encode(["error" => "Please log in."]);
    exit;
}

$userId = $_SESSION["user_id"];