
<?php
session_start();

require_once __DIR__ . "/../config/database.php";
require_once __DIR__ . "/../config/helpers.php";

requirePost();
requireLogin();

$orderId = filter_input(INPUT_POST, "order_id", FILTER_VALIDATE_INT);

if (!$orderId) {
    http_response_code(422);
    exit("Nomor pesanan tidak valid.");
}

try {
    $stmt = $pdo->prepare(
        "SELECT id, status_pembayaran
         FROM orders
         WHERE id = :id AND user_id = :user_id"
    );

    $stmt->execute([
        "id" => $orderId,
        "user_id" => $_SESSION["user_id"]
    ]);

    $order = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$order) {
        http_response_code(404);
        exit("Pesanan tidak ditemukan.");
    }

    if ($order["status_pembayaran"] === "Lunas") {
        header("Location: ../invoice.php?id=" . $orderId);
        exit;
    }

    if ($order["status_pembayaran"] !== "Menunggu Pembayaran") {
        http_response_code(422);
        exit("Status pembayaran tidak valid.");
    }

    $stmt = $pdo->prepare(
        "UPDATE orders
         SET status_pembayaran = 'Lunas'
         WHERE id = :id AND user_id = :user_id"
    );

    $stmt->execute([
        "id" => $orderId,
        "user_id" => $_SESSION["user_id"]
    ]);

    header(
        "Location: ../invoice.php?id=" .
        $orderId .
        "&pembayaran=berhasil"
    );
    exit;

} catch (Throwable $error) {
    error_log($error->getMessage());

    http_response_code(500);
    exit("Pembayaran gagal diproses. Silakan coba kembali.");
}
