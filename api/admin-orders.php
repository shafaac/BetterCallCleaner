
<?php
session_start();

require_once __DIR__ . "/../config/database.php";
require_once __DIR__ . "/../config/helpers.php";

// Pastikan hanya admin yang bisa mengambil data.
if (
    empty($_SESSION["user_id"]) ||
    ($_SESSION["role"] ?? "") !== "admin"
) {
    jsonResponse([
        "success" => false,
        "message" => "Akses hanya untuk admin."
    ], 403);
}

try {
    $stmt = $pdo->query("
        SELECT
            o.id,
            o.nama,
            o.whatsapp,
            o.jumlah_ukuran,
            o.tanggal_pemesanan,
            o.alamat,
            o.status,
            o.total_harga,
            o.status_pembayaran,
            GROUP_CONCAT(
                DISTINCT os.service_name
                ORDER BY os.id
                SEPARATOR ', '
            ) AS layanan
        FROM orders o
        LEFT JOIN order_services os
            ON o.id = os.order_id
        GROUP BY o.id
        ORDER BY o.id DESC
    ");

    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $hasil = [];

    foreach ($orders as $order) {

        $statusPengerjaan = $order["status"];

        if ($statusPengerjaan === "Menunggu Konfirmasi") {
            $statusPengerjaan = "Menunggu";
        }

        $statusPembayaran =
            $order["status_pembayaran"] === "Lunas"
                ? "Lunas"
                : "Belum Dibayar";

        $hasil[] = [
            "id" => (int)$order["id"],
            "customerName" => $order["nama"],
            "phone" => $order["whatsapp"],
            "address" => $order["alamat"],
            "service" => $order["layanan"] ?? "-",
            "quantity" => $order["jumlah_ukuran"],
            "date" => $order["tanggal_pemesanan"],
            "total" => (int)$order["total_harga"],
            "invoiceStatus" => $statusPembayaran,
            "work" => $statusPengerjaan,
            "condition" => "-",
            "note" => "-"
        ];
    }

    jsonResponse([
        "success" => true,
        "orders" => $hasil
    ]);

} catch (Throwable $error) {

    error_log($error->getMessage());

    jsonResponse([
        "success" => false,
        "message" => "Gagal mengambil data pesanan."
    ], 500);
}
