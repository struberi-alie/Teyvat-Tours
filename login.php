<?php
session_start();
header('Content-Type: application/json');

function respond($success, $message, $status = 200, $extra = []) {
    http_response_code($status);
    echo json_encode(array_merge([
        'success' => $success,
        'message' => $message,
    ], $extra));
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Invalid request method.', 405);
}

$loginEmail = trim($_POST['email'] ?? $_POST['username'] ?? '');
$loginPassword = $_POST['password'] ?? '';

if ($loginEmail === '' || $loginPassword === '') {
    respond(false, 'Please enter both email and password.', 400);
}

try {
    require __DIR__ . '/db.php';

    $stmt = $pdo->prepare(
        'SELECT admin_id, username, password_hash
         FROM admin_accounts
         WHERE username = :username
         LIMIT 1'
    );
    $stmt->execute([':username' => $loginEmail]);
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$admin || !password_verify($loginPassword, $admin['password_hash'])) {
        respond(false, 'Invalid email or password.', 401);
    }

    session_regenerate_id(true);
    $_SESSION['admin_id'] = (int) $admin['admin_id'];
    $_SESSION['admin_username'] = $admin['username'];

    respond(true, 'Login successful.', 200, [
        'admin' => $admin['username'],
    ]);
} catch (PDOException $e) {
    respond(false, 'Unable to process login right now.', 500);
}