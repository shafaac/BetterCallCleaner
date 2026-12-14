<?php
// Fungsi yang dipakai bersama oleh endpoint API.
function jsonResponse(array $data, int $status = 200): void {
    http_response_code($status);
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function requirePost(): void {
    if ($_SERVER["REQUEST_METHOD"] !== "POST") {
        jsonResponse(["success" => false, "message" => "Metode request tidak diizinkan."], 405);
    }
}

function requireLogin(): void {
    if (empty($_SESSION["user_id"])) {
        jsonResponse(["success" => false, "message" => "Silakan login terlebih dahulu."], 401);
    }
}
