<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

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

$loginEmail = strtolower(trim($_POST['email'] ?? ''));
$loginPassword = $_POST['password'] ?? '';

if ($loginEmail === '' || $loginPassword === '') {
    respond(false, 'Please enter both email and password.', 400);
}

try {
    require __DIR__ . '/db.php';

    $stmt = $pdo->prepare(
        'SELECT user_id, full_name, email, password_hash
         FROM users
         WHERE email = :email
         LIMIT 1'
    );
    $stmt->execute([':email' => $loginEmail]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($loginPassword, $user['password_hash'])) {
        respond(false, 'Invalid email or password.', 401);
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $user['user_id'];
    $_SESSION['user_name'] = $user['full_name'];
    $_SESSION['user_email'] = $user['email'];

    respond(true, 'Login successful.', 200, [
        'user' => [
            'user_id' => (int) $user['user_id'],
            'full_name' => $user['full_name'],
            'email' => $user['email'],
        ],
    ]);
} catch (PDOException $e) {
    error_log('user_login.php error: ' . $e->getMessage());
    respond(false, 'Unable to process login right now.', 500);
}