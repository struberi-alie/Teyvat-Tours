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

// Get form data
$clientName = trim($_POST['client_name'] ?? '');
$email = trim($_POST['email'] ?? '');
$contactNumber = trim($_POST['contact_number'] ?? '');
$preferredDestination = trim($_POST['preferred_destination'] ?? '');
$topic = trim($_POST['topic'] ?? '');
$message = trim($_POST['message'] ?? '');

// Validate required fields
if (
    $clientName === '' ||
    $email === '' ||
    $contactNumber === '' ||
    $preferredDestination === '' ||
    $topic === '' ||
    $message === ''
) {
    respond(false, 'Please complete all required fields.', 400);
}

// Validate client name (VARCHAR(150))
if (
    textLen($clientName) > 150 ||
    preg_match("/\A[\p{L}\p{M} ,.'’\-]+\z/u", $clientName) !== 1 ||
    preg_match('/\p{L}/u', $clientName) !== 1
) {
    respond(
        false,
        'Please enter a valid name (max 150 characters) using letters, spaces, commas, apostrophes, hyphens, and periods only.',
        400
    );
}

// Validate email (VARCHAR(255))
if (textLen($email) > 255 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 'Please enter a valid email address.', 400);
}

// Validate contact number (same rule as booking form)
if (preg_match('/\A\+?[0-9]{7,15}\z/', $contactNumber) !== 1) {
    respond(
        false,
        'Please enter a valid contact number (7 to 15 digits, optional + at the start, no spaces or dashes).',
        400
    );
}

// Validate column lengths
if (textLen($preferredDestination) > 100) {
    respond(false, 'Preferred destination must be 100 characters or fewer.', 400);
}
if (textLen($topic) > 100) {
    respond(false, 'Topic must be 100 characters or fewer.', 400);
}
if (textLen($message) > 2000) {
    respond(false, 'Message must be 2,000 characters or fewer.', 400);
}

try {
    require __DIR__ . '/db.php';

    $sql = "INSERT INTO client_inquiries
            (client_name, email, contact_number, preferred_destination, topic, message)
            VALUES
            (:client_name, :email, :contact_number, :preferred_destination, :topic, :message)";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':client_name' => $clientName,
        ':email' => $email,
        ':contact_number' => $contactNumber,
        ':preferred_destination' => $preferredDestination,
        ':topic' => $topic,
        ':message' => $message,
    ]);

    respond(true, 'Your inquiry has been submitted successfully!', 201, [
        'inquiry_id' => (int) $pdo->lastInsertId(),
    ]);
} catch (PDOException $e) {
    error_log('submit-inquiry.php error: ' . $e->getMessage());
    respond(false, 'Unable to submit your inquiry. Please try again.', 500);
}