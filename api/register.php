
<?php
session_start();

require_once __DIR__ . "/../config/database.php";
require_once __DIR__ . "/../config/helpers.php";

requirePost();

$username = trim($_POST["username"] ?? "");
$password = $_POST["password"] ?? "";

if ($username === "" || $password === "") {
    jsonResponse([
        "success" => false,
        "message" => "Username dan password wajib diisi."
    ], 422);
}

if (strlen($password) < 6) {
    jsonResponse([
        "success" => false,
        "message" => "Password minimal 6 karakter."
    ], 422);
}

$stmt = $pdo->prepare(
    "SELECT id FROM users WHERE username = :username LIMIT 1"
);
$stmt->execute(["username" => $username]);

if ($stmt->fetch()) {
    jsonResponse([
        "success" => false,
        "message" => "Username sudah digunakan."
    ], 409);
}

$hash = password_hash($password, PASSWORD_DEFAULT);

$stmt = $pdo->prepare(
    "INSERT INTO users (username, password_hash)
     VALUES (:username, :password_hash)"
);

$stmt->execute([
    "username" => $username,
    "password_hash" => $hash
]);

jsonResponse([
    "success" => true,
    "message" => "Akun pelanggan berhasil dibuat."
]);
