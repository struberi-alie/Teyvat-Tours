<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Invalid request method.',
    ]);
    exit;
}

unset($_SESSION['user_id'], $_SESSION['user_name'], $_SESSION['user_email']);

if (empty($_SESSION)) {
    $params = session_get_cookie_params();
    setcookie(
        session_name(),
        '',
        time() - 42000,
        $params['path'],
        $params['domain'],
        $params['secure'],
        $params['httponly']
    );
    session_destroy();
} else {
    session_regenerate_id(true);
}

echo json_encode([
    'success' => true,
    'message' => 'Logged out successfully.',
]);