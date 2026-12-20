<?php
session_start();
header('Content-Type: application/json; charset=utf-8');
date_default_timezone_set('Asia/Manila');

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

// Require logged-in traveler account (separate from Director session)
if (!isset($_SESSION['user_id']) || (int) $_SESSION['user_id'] < 1) {
    respond(false, 'Please log in to your traveler account before submitting a booking.', 401, [
        'requires_login' => true,
    ]);
}

$userId = (int) $_SESSION['user_id'];

// Get submitted form values
$packageId = filter_input(INPUT_POST, 'package_id', FILTER_VALIDATE_INT);
$clientName = trim($_POST['client_name'] ?? '');
$email = trim($_POST['email'] ?? '');
$contactNumber = trim($_POST['contact_number'] ?? '');
$travelDate = trim($_POST['travel_date'] ?? '');
$adults = filter_input(INPUT_POST, 'adults', FILTER_VALIDATE_INT);
$children = filter_input(INPUT_POST, 'children', FILTER_VALIDATE_INT);
$specialRequests = trim($_POST['special_requests'] ?? '');
$paymentMethod = trim($_POST['payment_method'] ?? '');
$agreeTerms = ($_POST['agree_terms'] ?? '') === '1';

// Validate required fields
if (
    $packageId === false ||
    $packageId === null ||
    $packageId < 1 ||
    $clientName === '' ||
    $email === '' ||
    $contactNumber === '' ||
    $travelDate === '' ||
    $adults === false ||
    $adults === null ||
    $children === false ||
    $children === null ||
    $paymentMethod === ''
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

// Validate contact number (matches HTML pattern="\+?[0-9]{7,15}")
if (preg_match('/\A\+?[0-9]{7,15}\z/', $contactNumber) !== 1) {
    respond(
        false,
        'Please enter a valid contact number (7 to 15 digits, optional + at the start, no spaces or dashes).',
        400
    );
}

// Validate special requests length
if (textLen($specialRequests) > 2000) {
    respond(false, 'Special requests must be 2,000 characters or fewer.', 400);
}

// Validate traveler counts (matches HTML min="0" max="99")
if ($adults < 0 || $children < 0 || ($adults + $children) < 1) {
    respond(false, 'Please add at least one traveler.', 400);
}

if ($adults > 99 || $children > 99) {
    respond(false, 'Adults and children must each be 99 or fewer.', 400);
}

// Require at least one adult
if ($adults < 1) {
    respond(
        false,
        'Your booking cannot be processed automatically because at least one adult is required. If a minor or minors need to travel without an adult, please submit an inquiry so our agency can review and manually handle your request.',
        400
    );
}

// Validate travel date (Asia/Manila)
$date = DateTime::createFromFormat('!Y-m-d', $travelDate);
if (
    !$date ||
    $date->format('Y-m-d') !== $travelDate ||
    $date < new DateTime('today')
) {
    respond(false, 'Please enter a valid future travel date.', 400);
}

// Validate payment method
$allowedPayments = ['gcash', 'card', 'bank'];
if (!in_array($paymentMethod, $allowedPayments, true)) {
    respond(false, 'Please select a valid payment method.', 400);
}

// Validate Terms and Conditions acceptance
if (!$agreeTerms) {
    respond(false, 'Please agree to the Terms and Conditions before submitting your booking.', 400);
}

try {
    require __DIR__ . '/db.php';

    // Confirm the logged-in user account still exists
    $checkUser = $pdo->prepare('SELECT user_id FROM users WHERE user_id = :user_id LIMIT 1');
    $checkUser->execute([':user_id' => $userId]);
    if (!$checkUser->fetch()) {
        unset($_SESSION['user_id'], $_SESSION['user_name'], $_SESSION['user_email']);
        respond(false, 'Your session has expired. Please log in again.', 401, [
            'requires_login' => true,
        ]);
    }

    // Confirm that the selected package exists
    $checkPackage = $pdo->prepare(
        'SELECT package_id FROM tour_packages WHERE package_id = :package_id LIMIT 1'
    );
    $checkPackage->execute([':package_id' => $packageId]);
    if (!$checkPackage->fetch()) {
        respond(false, 'Selected tour package does not exist.', 400);
    }

    // Save booking request linked to the logged-in traveler
    $sql = "INSERT INTO booking_requests
        (user_id, package_id, client_name, email, contact_number,
         travel_date, adults, children, special_requests, payment_method)
        VALUES
        (:user_id, :package_id, :client_name, :email, :contact_number,
         :travel_date, :adults, :children, :special_requests, :payment_method)";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':user_id' => $userId,
        ':package_id' => $packageId,
        ':client_name' => $clientName,
        ':email' => $email,
        ':contact_number' => $contactNumber,
        ':travel_date' => $travelDate,
        ':adults' => $adults,
        ':children' => $children,
        ':special_requests' => $specialRequests !== '' ? $specialRequests : null,
        ':payment_method' => $paymentMethod,
    ]);

    respond(true, 'Your booking request has been submitted successfully!', 201, [
        'booking_id' => (int) $pdo->lastInsertId(),
    ]);
} catch (PDOException $e) {
    error_log('submit_booking.php error: ' . $e->getMessage());
    respond(false, 'Unable to save your booking. Please try again.', 500);
}