
<?php
session_start();

require_once __DIR__ . "/../config/database.php";
require_once __DIR__ . "/../config/helpers.php";

requirePost();

if (
    empty($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "admin"
) {
    jsonResponse([
        "success" => false,
        "message" => "Akses hanya untuk admin."
    ], 403);
}

$orderId = (int)($_POST["order_id"] ?? 0);
$status = trim($_POST["status"] ?? "");

$statusValid = ["Menunggu", "Diproses", "Selesai"];

if ($orderId <= 0 || !in_array($status, $statusValid, true)) {
    jsonResponse([
        "success" => false,
        "message" => "Data status tidak valid."
    ], 422);
}

try {
    $stmt = $pdo->prepare("
        UPDATE orders
        SET status = :status
        WHERE id = :id
    ");

    $statusDatabase = $status === "Menunggu"
        ? "Menunggu Konfirmasi"
        : $status;

    $stmt->execute([
        "status" => $statusDatabase,
        "id" => $orderId
    ]);

    jsonResponse([
        "success" => true,
        "message" => "Status pengerjaan berhasil diperbarui."
    ]);

} catch (Throwable $error) {
    error_log($error->getMessage());

    jsonResponse([
        "success" => false,
        "message" => "Gagal memperbarui status."
    ], 500);
}
