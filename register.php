<?php
header('Content-Type: application/json; charset=utf-8');

function respond($success, $message, $status = 200, $extra = []) {
    http_response_code($status);
    echo json_encode(array_merge([
        'success' => $success,
        'message' => $message,
    ], $extra));
    exit;
}

function textLen($value) {
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Invalid request method.', 405);
}

$fullName = trim($_POST['full_name'] ?? $_POST['name'] ?? '');
$email = strtolower(trim($_POST['email'] ?? ''));
$userPassword = $_POST['password'] ?? '';
$hasConfirm = array_key_exists('confirm_password', $_POST);
$confirmPassword = $_POST['confirm_password'] ?? '';
$termsAccepted = ($_POST['terms_accepted'] ?? '') === '1';

if ($fullName === '' || $email === '' || $userPassword === '') {
    respond(false, 'Please complete all required fields.', 400);
}

if (
    textLen($fullName) > 150 ||
    preg_match("/\A[\p{L}\p{M} ,.'’\-]+\z/u", $fullName) !== 1 ||
    preg_match('/\p{L}/u', $fullName) !== 1
) {
    respond(
        false,
        'Please enter a valid name (max 150 characters) using letters, spaces, commas, apostrophes, hyphens, and periods only.',
        400
    );
}

if (textLen($email) > 255 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 'Please enter a valid email address.', 400);
}

if (strlen($userPassword) < 8) {
    respond(false, 'Password must be at least 8 characters long.', 400);
}
if (strlen($userPassword) > 72) {
    respond(false, 'Password must be 72 characters or fewer.', 400);
}

if ($hasConfirm && $userPassword !== $confirmPassword) {
    respond(false, 'Passwords do not match.', 400);
}

if (!$termsAccepted) {
    respond(false, 'Please agree to the Terms and Conditions and Privacy Policy.', 400);
}

try {
    require __DIR__ . '/db.php';

    $check = $pdo->prepare('SELECT user_id FROM users WHERE email = :email LIMIT 1');
    $check->execute([':email' => $email]);
    if ($check->fetch()) {
        respond(false, 'An account with this email already exists.', 409);
    }

    $passwordHash = password_hash($userPassword, PASSWORD_DEFAULT);

    $stmt = $pdo->prepare(
        'INSERT INTO users (full_name, email, password_hash)
         VALUES (:full_name, :email, :password_hash)'
    );
    $stmt->execute([
        ':full_name' => $fullName,
        ':email' => $email,
        ':password_hash' => $passwordHash,
    ]);

    respond(true, 'Account created successfully. You can now log in.', 201, [
        'user_id' => (int) $pdo->lastInsertId(),
    ]);
} catch (PDOException $e) {
    error_log('register.php error: ' . $e->getMessage());
    if ((string) $e->getCode() === '23000') {
        respond(false, 'An account with this email already exists.', 409);
    }
    respond(false, 'Unable to create account right now.', 500);
}