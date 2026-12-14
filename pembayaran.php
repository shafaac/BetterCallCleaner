
<?php
session_start();
require_once __DIR__ . "/config/database.php";

if (empty($_SESSION["user_id"])) {
    header("Location: index.html");
    exit;
}

$id = filter_input(INPUT_GET, "id", FILTER_VALIDATE_INT);

if (!$id) {
    exit("Nomor pesanan tidak valid.");
}

$stmt = $pdo->prepare(
    "SELECT * FROM orders WHERE id = :id AND user_id = :user_id"
);

$stmt->execute([
    "id" => $id,
    "user_id" => $_SESSION["user_id"]
]);

$order = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$order) {
    exit("Pesanan tidak ditemukan.");
}

if ($order["status_pembayaran"] === "Lunas") {
    header("Location: invoice.php?id=" . $id);
    exit;
}

$metode = $order["metode_pembayaran"];

if (!in_array($metode, ["QRIS", "Debit"], true)) {
    exit("Metode pembayaran tidak valid.");
}

function e($value) {
    return htmlspecialchars((string)$value, ENT_QUOTES, "UTF-8");
}

function rupiah($angka) {
    return "Rp" . number_format((int)$angka, 0, ",", ".");
}
?>

<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pembayaran - Better Call Cleaner</title>

<style>
* {
    box-sizing: border-box;
}

body {
    margin: 0;
    padding: 25px;
    font-family: Arial, sans-serif;
    background: #f0f5ff;
    color: #142d4e;
}

.container {
    max-width: 480px;
    margin: 35px auto;
    padding: 30px;
    background: white;
    border-radius: 16px;
    box-shadow: 0 5px 20px rgba(0,0,0,.08);
}

h1 {
    text-align: center;
    color: #173f8a;
}

.total {
    text-align: center;
    background: #eff6ff;
    padding: 18px;
    border-radius: 12px;
    margin: 22px 0;
}

.total h2 {
    color: #173f8a;
    margin-bottom: 0;
}

.qr {
    width: 210px;
    height: 210px;
    margin: 20px auto;
    display: block;
    padding: 10px;
    border: 2px solid #ddd;
    background:
        repeating-conic-gradient(#111 0% 25%, #fff 0% 50%)
        50% / 18px 18px;
    position: relative;
}

.qr::after {
    content: "QR SIMULASI";
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255,255,255,.88);
    font-weight: bold;
    font-size: 18px;
}

.kartu {
    background: linear-gradient(135deg, #173f8a, #2563eb);
    color: white;
    padding: 25px;
    border-radius: 14px;
    margin: 20px 0;
}

.nomor {
    font-size: 22px;
    letter-spacing: 3px;
    margin: 28px 0;
}

input {
    width: 100%;
    padding: 13px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    margin: 8px 0 15px;
    font-size: 15px;
}

button {
    width: 100%;
    padding: 14px;
    background: #2563eb;
    color: white;
    border: 0;
    border-radius: 9px;
    font-size: 16px;
    font-weight: bold;
    cursor: pointer;
}

button:hover {
    background: #173f8a;
}

.catatan {
    color: #64748b;
    font-size: 13px;
    text-align: center;
    line-height: 1.6;
}
</style>
</head>

<body>

<div class="container">

    <h1>BETTER CALL CLEANER</h1>
    <p style="text-align:center;color:#64748b;">
        Simulasi Pembayaran
    </p>

    <div class="total">
        <p>Total Pembayaran</p>
        <h2><?= rupiah($order["total_harga"]) ?></h2>
        <p>Invoice #BCC-<?= e(str_pad((string)$id, 5, "0", STR_PAD_LEFT)) ?></p>
    </div>

    <?php if ($metode === "QRIS"): ?>

        <h3 style="text-align:center;">Pembayaran QRIS</h3>

        <div class="qr"></div>

        <p class="catatan">
            QR di atas hanya ilustrasi untuk simulasi proyek sekolah.
            Tidak dapat dipindai atau digunakan untuk transaksi.
        </p>

    <?php else: ?>

        <h3>Pembayaran Kartu Debit</h3>

        <div class="kartu">
            <strong>BETTER CALL CLEANER</strong>
            <div class="nomor">•••• •••• •••• 1234</div>
            <strong>KARTU SIMULASI</strong>
        </div>

        <label>Nomor Kartu Contoh</label>
        <input
            type="text"
            value="1234 5678 9012 3456"
            readonly
        >

        <p class="catatan">
            Nomor di atas hanya data contoh, bukan kartu debit asli.
        </p>

    <?php endif; ?>

    <form action="api/bayar.php" method="POST">
        <input type="hidden" name="order_id" value="<?= e($id) ?>">

        <button type="submit">
            Konfirmasi Pembayaran
        </button>
    </form>

    <p class="catatan">
        Pembayaran ini merupakan simulasi dan tidak melibatkan transaksi uang sungguhan.
    </p>

</div>

</body>
</html>
