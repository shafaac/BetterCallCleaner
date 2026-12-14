<?php
// Koneksi database menggunakan PDO. Ubah pengaturan ini jika konfigurasi MySQL berbeda.
$host = "localhost";
$dbname = "better_call_cleaner";
$username = "root";
$password = ""; // Default XAMPP biasanya kosong.

try {
    $pdo = new PDO(
        "mysql:host={$host};dbname={$dbname};charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]
    );
} catch (PDOException $error) {
    http_response_code(500);
    header("Content-Type: application/json; charset=utf-8");
    echo json_encode(["success" => false, "message" => "Koneksi database gagal. Periksa config/database.php."]);
    exit;
}
