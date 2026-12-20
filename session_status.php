<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Invalid request method.',
    ]);
    exit;
}

if (!isset($_SESSION['user_id'])) {
    echo json_encode([
        'success' => true,
        'logged_in' => false,
        'user' => null,
    ]);
    exit;
}

echo json_encode([
    'success' => true,
    'logged_in' => true,
    'user' => [
        'user_id' => (int) $_SESSION['user_id'],
        'full_name' => $_SESSION['user_name'] ?? '',
        'email' => $_SESSION['user_email'] ?? '',
    ],
]);