
<?php
session_start();
require_once __DIR__ . "/config/database.php";

if (empty($_SESSION["user_id"])) {
    http_response_code(401);
    exit("Silakan login terlebih dahulu.");
}

$id = filter_input(INPUT_GET, "id", FILTER_VALIDATE_INT);

if (!$id) {
    http_response_code(400);
    exit("Nomor invoice tidak valid.");
}

$stmt = $pdo->prepare(
    "SELECT * FROM orders WHERE id = :id AND user_id = :user_id"
);
$stmt->execute([
    "id" => $id,
    "user_id" => $_SESSION["user_id"]
]);

$order = $stmt->fetch();

if (!$order) {
    http_response_code(404);
    exit("Invoice tidak ditemukan.");
}

$stmt = $pdo->prepare(
    "SELECT service_name, service_size FROM order_services WHERE order_id = :id"
);
$stmt->execute(["id" => $id]);
$services = $stmt->fetchAll(PDO::FETCH_ASSOC);

// Daftar harga layanan
$daftarHarga = [
    "sofa_1" => ["label" => "1 Dudukan", "harga" => 80000],
    "sofa_3" => ["label" => "3 Dudukan", "harga" => 240000],
    "sofa_6" => ["label" => "6 Dudukan", "harga" => 480000],

    "karpet_2" => ["label" => "Kecil (2m²)", "harga" => 30000],
    "karpet_4" => ["label" => "Sedang (4m²)", "harga" => 60000],
    "karpet_6" => ["label" => "Besar (6m²)", "harga" => 90000],

    "kursi_makan" => ["label" => "Kursi Makan", "harga" => 30000],
    "kursi_kantor" => ["label" => "Kursi Kantor", "harga" => 40000],
    "kursi_berlengan" => ["label" => "Kursi Berlengan", "harga" => 50000],

    "boneka_kecil" => ["label" => "Kecil", "harga" => 20000],
    "boneka_sedang" => ["label" => "Sedang", "harga" => 30000],
    "boneka_besar" => ["label" => "Besar", "harga" => 45000]
];

function e($value) {
    return htmlspecialchars((string)$value, ENT_QUOTES, "UTF-8");
}

function rupiah($angka) {
    return "Rp" . number_format((int)$angka, 0, ",", ".");
}

$totalHarga = (int)$order["total_harga"];
?>

<?php
$sudahDibayar = $order["status_pembayaran"] === "Lunas";
?>

<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Invoice #<?= e($order["id"]) ?> - Better Call Cleaner</title>

<style>
*{box-sizing:border-box}
body{
    font-family:Arial,sans-serif;
    background:#f0f5ff;
    color:#142d4e;
    margin:0;
    padding:24px
}
.invoice{
    max-width:720px;
    margin:24px auto;
    background:white;
    padding:36px;
    border-radius:14px
}
h1{color:#173f8a;margin-bottom:4px}
.muted{color:#64748b}
table{
    width:100%;
    border-collapse:collapse;
    margin-top:24px
}
td,th{
    padding:12px;
    border-bottom:1px solid #e2e8f0;
    text-align:left
}
th{background:#f1f5f9}
.info td:first-child{
    width:38%;
    font-weight:bold
}
.total{
    margin-top:24px;
    padding:18px;
    background:#eff6ff;
    border-radius:10px;
    text-align:right
}
.total h2{color:#173f8a;margin:8px 0 0}
.status{
    display:inline-block;
    padding:8px 12px;
    background:#eaf6ff;
    border-radius:8px
}
button{
    background:#2563eb;
    color:white;
    border:0;
    padding:12px 18px;
    border-radius:8px;
    cursor:pointer;
    margin-top:20px
}
@media print{
    body{background:white;padding:0}
    .invoice{margin:0;box-shadow:none}
    button{display:none}
}
</style>
</head>

<body>
<div class="invoice">

    <h1>BETTER CALL CLEANER</h1>
    <p class="muted">Invoice / Bukti Pemesanan</p>

    <h2>Invoice #BCC-<?= e(str_pad((string)$order["id"], 5, "0", STR_PAD_LEFT)) ?></h2>

    <p class="status">
        Status Pesanan: <?= e($order["status"]) ?>
    </p>

    <table class="info">
        <tr>
            <td>Nama pelanggan</td>
            <td><?= e($order["nama"]) ?></td>
        </tr>
        <tr>
            <td>Nomor WhatsApp</td>
            <td><?= e($order["whatsapp"]) ?></td>
        </tr>
        <tr>
            <td>Alamat</td>
            <td><?= nl2br(e($order["alamat"])) ?></td>
        </tr>
        <tr>
            <td>Tanggal layanan</td>
            <td><?= e(date("d-m-Y", strtotime($order["tanggal_pemesanan"]))) ?></td>
        </tr>
        <tr>
            <td>Waktu layanan</td>
            <td><?= e($order["waktu_layanan"]) ?></td>
        </tr>
        <tr>
            <td>Metode pembayaran</td>
            <td><?= e($order["metode_pembayaran"]) ?></td>
        </tr>
    </table>

    <h3>Rincian Layanan</h3>

    <table>
        <thead>
            <tr>
                <th>Jenis Layanan</th>
                <th>Ukuran</th>
                <th>Harga</th>
            </tr>
        </thead>
        <tbody>
        <?php foreach ($services as $service): ?>
            <?php
            $kodeUkuran = $service["service_size"];
            $detail = $daftarHarga[$kodeUkuran] ?? null;
            ?>
            <tr>
                <td><?= e($service["service_name"]) ?></td>
                <td>
                    <?= e($detail["label"] ?? $kodeUkuran) ?>
                </td>
                <td>
                    <?= $detail ? rupiah($detail["harga"]) : "-" ?>
                </td>
            </tr>
        <?php endforeach; ?>
        </tbody>
    </table>

    <div class="total">
        <p><strong>Total Harga</strong></p>
        <h2><?= rupiah($totalHarga) ?></h2>
    </div>

    <?php if (isset($_GET["pembayaran"]) && $_GET["pembayaran"] === "berhasil" && $sudahDibayar): ?>
    <div style="background:#dcfce7; color:#166534; padding:15px; border-radius:10px; margin:20px 0;">
        <strong>✓ Pembayaran Berhasil!</strong>
        <p>Terima kasih. Pembayaran simulasi pesanan Anda telah berhasil.</p>
    </div>
<?php endif; ?>

   <h3>Status Pembayaran</h3>

<p class="status">
    <?= e($order["status_pembayaran"]) ?>
</p>

<?php if (!$sudahDibayar): ?>
    <a href="pembayaran.php?id=<?= e($order["id"]) ?>"
   style="display:block; text-align:center; background:#2563eb; color:white; padding:14px; border-radius:9px; text-decoration:none; margin-top:20px; font-weight:bold;">
    Bayar Sekarang
</a>
<?php else: ?>
    <p style="color: green; font-weight: bold;">
        Pembayaran sudah berhasil!
    </p>
<?php endif; ?>

    <p class="muted">
        Invoice ini merupakan bukti pemesanan. Pembayaran belum dianggap berhasil
        sebelum status pembayaran diperbarui oleh sistem.
    </p>

    <button onclick="window.print()">Cetak / Simpan sebagai PDF</button>

</div>
</body>
</html>
