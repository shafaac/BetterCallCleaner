
<?php
session_start();
require_once __DIR__ . "/../config/database.php";
require_once __DIR__ . "/../config/helpers.php";

requirePost();

$username = trim($_POST["username"] ?? "");
$password = $_POST["password"] ?? "";

if ($username === "" || $password === "") {
    jsonResponse(["success" => false, "message" => "Username dan password wajib diisi."], 422);
}

$stmt = $pdo->prepare("
    SELECT id, username, password_hash, role
    FROM users
    WHERE username = :username
    LIMIT 1
");
$stmt->execute(["username" => $username]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user["password_hash"])) {
    jsonResponse(["success" => false, "message" => "Username atau password salah."], 401);
}

session_regenerate_id(true);

$_SESSION["user_id"] = (int)$user["id"];
$_SESSION["username"] = $user["username"];
$_SESSION["role"] = $user["role"];

jsonResponse([
    "success" => true,
    "message" => "Login berhasil.",
    "role" => $user["role"]
]);
