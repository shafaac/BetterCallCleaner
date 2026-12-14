
<?php
session_start();

require_once __DIR__ . "/../config/database.php";
require_once __DIR__ . "/../config/helpers.php";

requireLogin();

try {
    $stmt = $pdo->prepare("
        SELECT
            o.id,
            o.nama,
            o.tanggal_pemesanan,
            o.waktu_layanan,
            o.alamat,
            o.metode_pembayaran,
            o.total_harga,
            o.status,
            o.status_pembayaran,
            GROUP_CONCAT(
                DISTINCT CONCAT(
                    os.service_name,
                    ' - ',
                    os.service_size
                )
                ORDER BY os.id
                SEPARATOR ', '
            ) AS layanan
        FROM orders o
        LEFT JOIN order_services os
            ON o.id = os.order_id
        WHERE o.user_id = :user_id
        GROUP BY o.id
        ORDER BY o.id DESC
    ");

    $stmt->execute([
        "user_id" => $_SESSION["user_id"]
    ]);

    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    foreach ($orders as &$order) {
        if ($order["status"] === "Menunggu Konfirmasi") {
            $order["status"] = "Menunggu";
        }

        $order["id"] = (int)$order["id"];
        $order["total_harga"] = (int)$order["total_harga"];
    }

    unset($order);

    jsonResponse([
        "success" => true,
        "orders" => $orders
    ]);

} catch (Throwable $error) {
    error_log($error->getMessage());

    jsonResponse([
        "success" => false,
        "message" => "Gagal mengambil riwayat pemesanan."
    ], 500);
}
