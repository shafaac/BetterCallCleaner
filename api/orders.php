
<?php
session_start();
require_once __DIR__ . "/../config/database.php";
require_once __DIR__ . "/../config/helpers.php";

requirePost();
requireLogin();

$nama = trim($_POST["nama"] ?? "");
$wa = preg_replace('/\D+/', '', $_POST["wa"] ?? "");
$tanggal = trim($_POST["tanggal"] ?? "");
$waktu = trim($_POST["waktu"] ?? "");
$alamat = trim($_POST["alamat"] ?? "");
$pembayaran = trim($_POST["pembayaran"] ?? "");
$layanan = $_POST["layanan"] ?? [];
$ukuran = $_POST["ukuran"] ?? [];

$daftarHarga = [
    "sofa_1" => ["kode" => "sofa", "nama" => "Cuci Sofa", "ukuran" => "1 Dudukan", "harga" => 80000],
    "sofa_3" => ["kode" => "sofa", "nama" => "Cuci Sofa", "ukuran" => "3 Dudukan", "harga" => 240000],
    "sofa_6" => ["kode" => "sofa", "nama" => "Cuci Sofa", "ukuran" => "6 Dudukan", "harga" => 480000],

    "karpet_2" => ["kode" => "karpet", "nama" => "Cuci Karpet", "ukuran" => "Kecil (2m²)", "harga" => 30000],
    "karpet_4" => ["kode" => "karpet", "nama" => "Cuci Karpet", "ukuran" => "Sedang (4m²)", "harga" => 60000],
    "karpet_6" => ["kode" => "karpet", "nama" => "Cuci Karpet", "ukuran" => "Besar (6m²)", "harga" => 90000],

    "kursi_makan" => ["kode" => "kursi", "nama" => "Cuci Kursi", "ukuran" => "Kursi Makan", "harga" => 30000],
    "kursi_kantor" => ["kode" => "kursi", "nama" => "Cuci Kursi", "ukuran" => "Kursi Kantor", "harga" => 40000],
    "kursi_berlengan" => ["kode" => "kursi", "nama" => "Cuci Kursi", "ukuran" => "Kursi Berlengan", "harga" => 50000],

    "boneka_kecil" => ["kode" => "boneka", "nama" => "Cuci Boneka", "ukuran" => "Kecil", "harga" => 20000],
    "boneka_sedang" => ["kode" => "boneka", "nama" => "Cuci Boneka", "ukuran" => "Sedang", "harga" => 30000],
    "boneka_besar" => ["kode" => "boneka", "nama" => "Cuci Boneka", "ukuran" => "Besar", "harga" => 45000]
];

if (
    $nama === "" ||
    strlen($wa) < 9 ||
    $tanggal === "" ||
    $waktu === "" ||
    $alamat === "" ||
    !in_array($pembayaran, ["Debit", "QRIS"], true)
) {
    jsonResponse(["success" => false, "message" => "Lengkapi semua data pesanan."], 422);
}

if (!is_array($layanan) || count($layanan) === 0 || !is_array($ukuran)) {
    jsonResponse(["success" => false, "message" => "Pilih minimal satu layanan."], 422);
}

$date = DateTime::createFromFormat("Y-m-d", $tanggal);

if (!$date || $date->format("Y-m-d") !== $tanggal || $tanggal < date("Y-m-d")) {
    jsonResponse(["success" => false, "message" => "Tanggal pemesanan tidak valid."], 422);
}

$detailLayanan = [];
$totalHarga = 0;

foreach ($layanan as $kode) {
    if (!in_array($kode, ["sofa", "karpet", "kursi", "boneka"], true)) {
        jsonResponse(["success" => false, "message" => "Pilihan layanan tidak valid."], 422);
    }

    $pilihan = $ukuran[$kode] ?? "";

    if (!isset($daftarHarga[$pilihan]) || $daftarHarga[$pilihan]["kode"] !== $kode) {
        jsonResponse(["success" => false, "message" => "Pilih ukuran untuk semua layanan."], 422);
    }

    $detailLayanan[] = $daftarHarga[$pilihan];
    $totalHarga += $daftarHarga[$pilihan]["harga"];
}

$photoFiles = [];

if (isset($_FILES["foto"]) && is_array($_FILES["foto"]["name"])) {
    $count = count($_FILES["foto"]["name"]);

    if ($count > 5) {
        jsonResponse(["success" => false, "message" => "Maksimal 5 foto."], 422);
    }

    $allowedMime = [
        "image/jpeg" => "jpg",
        "image/png" => "png",
        "image/webp" => "webp"
    ];

    $finfo = new finfo(FILEINFO_MIME_TYPE);

    for ($i = 0; $i < $count; $i++) {
        if ($_FILES["foto"]["error"][$i] === UPLOAD_ERR_NO_FILE) continue;

        if ($_FILES["foto"]["error"][$i] !== UPLOAD_ERR_OK ||
            $_FILES["foto"]["size"][$i] > 5 * 1024 * 1024) {
            jsonResponse(["success" => false, "message" => "Foto gagal diunggah atau melebihi 5 MB."], 422);
        }

        $mime = $finfo->file($_FILES["foto"]["tmp_name"][$i]);

        if (!isset($allowedMime[$mime])) {
            jsonResponse(["success" => false, "message" => "Format foto harus JPG, PNG, atau WEBP."], 422);
        }

        $photoFiles[] = [
            "tmp" => $_FILES["foto"]["tmp_name"][$i],
            "extension" => $allowedMime[$mime]
        ];
    }
}

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare(
        "INSERT INTO orders
        (user_id, nama, whatsapp, jumlah_ukuran, tanggal_pemesanan,
        waktu_layanan, alamat, metode_pembayaran, status,
        total_harga, status_pembayaran)
        VALUES
        (:user_id, :nama, :whatsapp, :jumlah, :tanggal,
        :waktu, :alamat, :pembayaran, 'Menunggu Konfirmasi',
        :total, 'Menunggu Pembayaran')"
    );

    $ringkasanUkuran = implode(", ", array_map(
        fn($item) => $item["ukuran"],
        $detailLayanan
    ));

    $stmt->execute([
        "user_id" => $_SESSION["user_id"],
        "nama" => $nama,
        "whatsapp" => $wa,
        "jumlah" => $ringkasanUkuran,
        "tanggal" => $tanggal,
        "waktu" => $waktu,
        "alamat" => $alamat,
        "pembayaran" => $pembayaran,
        "total" => $totalHarga
    ]);

    $orderId = (int)$pdo->lastInsertId();

    $serviceStmt = $pdo->prepare(
        "INSERT INTO order_services
        (order_id, service_code, service_name, service_size)
        VALUES (:order_id, :code, :name, :size)"
    );

    foreach ($detailLayanan as $item) {
        $serviceStmt->execute([
            "order_id" => $orderId,
            "code" => $item["kode"],
            "name" => $item["nama"],
            "size" => $item["ukuran"]
        ]);
    }

    $uploadDir = __DIR__ . "/../uploads";

    if (!is_dir($uploadDir)) {
        throw new RuntimeException("Folder upload tidak ditemukan.");
    }

    $photoStmt = $pdo->prepare(
        "INSERT INTO order_photos (order_id, file_name)
        VALUES (:order_id, :file_name)"
    );

    foreach ($photoFiles as $photo) {
        $fileName = bin2hex(random_bytes(16)) . "." . $photo["extension"];
        $destination = $uploadDir . "/" . $fileName;

        if (!move_uploaded_file($photo["tmp"], $destination)) {
            throw new RuntimeException("Gagal menyimpan foto.");
        }

        $photoStmt->execute([
            "order_id" => $orderId,
            "file_name" => $fileName
        ]);
    }

    $pdo->commit();

    $baseUrl = rtrim(dirname(dirname($_SERVER["SCRIPT_NAME"])), "/\\");

    jsonResponse([
        "success" => true,
        "message" => "Pesanan berhasil disimpan.",
        "order_id" => $orderId,
        "total_harga" => $totalHarga,
        "invoice_url" => $baseUrl . "/invoice.php?id=" . $orderId
    ], 201);

} catch (Throwable $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    error_log($error->getMessage());

    jsonResponse([
        "success" => false,
        "message" => "Pesanan gagal disimpan. Periksa konfigurasi server."
    ], 500);
}
