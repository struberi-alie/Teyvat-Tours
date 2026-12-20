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

function textLen($value) {
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Invalid request method.', 405);
}

if (!isset($_SESSION['admin_id'])) {
    respond(false, 'Unauthorized. Please log in.', 401);
}

$action = $_POST['action'] ?? '';

try {
    require __DIR__ . '/db.php';

    if ($action === 'save_package') {
        $rawPackageId = trim($_POST['package_id'] ?? '');
        $packageId = 0;

        if ($rawPackageId !== '') {
            $parsedId = filter_var($rawPackageId, FILTER_VALIDATE_INT);
            if ($parsedId === false || $parsedId < 1) {
                respond(false, 'Invalid package ID.', 400);
            }
            $packageId = $parsedId;
        }

        $regionName = trim($_POST['region_name'] ?? '');
        $packageName = trim($_POST['package_name'] ?? '');
        $description = trim($_POST['description'] ?? '');
        $duration = trim($_POST['duration'] ?? '');
        $basePriceRaw = trim((string) ($_POST['base_price'] ?? ''));

        if ($regionName === '' || $packageName === '' || $duration === '') {
            respond(false, 'Package name, destination, and duration are required.', 400);
        }
        if (textLen($regionName) > 100 || textLen($packageName) > 150 || textLen($duration) > 100) {
            respond(false, 'Destination/duration max is 100 characters; package name max is 150 characters.', 400);
        }
        if (textLen($description) > 2000) {
            respond(false, 'Description must be 2,000 characters or fewer.', 400);
        }
        // Matches DECIMAL(10, 2): non-negative, up to 2 decimals, max 99,999,999.99
        if (
            preg_match('/\A\d+(?:\.\d{1,2})?\z/', $basePriceRaw) !== 1 ||
            (float) $basePriceRaw > 99999999.99
        ) {
            respond(false, 'Please enter a valid price between 0.00 and 99,999,999.99 (up to 2 decimal places).', 400);
        }

        $basePrice = (float) $basePriceRaw;

        if ($packageId > 0) {
            $exists = $pdo->prepare('SELECT package_id FROM tour_packages WHERE package_id = :id');
            $exists->execute([':id' => $packageId]);
            if (!$exists->fetch()) {
                respond(false, 'Package not found.', 404);
            }

            $stmt = $pdo->prepare(
                'UPDATE tour_packages
                 SET region_name = :region,
                     package_name = :name,
                     description = :description,
                     base_price = :price,
                     duration = :duration
                 WHERE package_id = :id'
            );
            $stmt->execute([
                ':region' => $regionName,
                ':name' => $packageName,
                ':description' => $description !== '' ? $description : null,
                ':price' => $basePrice,
                ':duration' => $duration,
                ':id' => $packageId,
            ]);
            respond(true, 'Package updated.');
        }

        $stmt = $pdo->prepare(
            'INSERT INTO tour_packages (region_name, package_name, description, base_price, duration)
             VALUES (:region, :name, :description, :price, :duration)'
        );
        $stmt->execute([
            ':region' => $regionName,
            ':name' => $packageName,
            ':description' => $description !== '' ? $description : null,
            ':price' => $basePrice,
            ':duration' => $duration,
        ]);
        respond(true, 'Package created.', 201, [
            'package_id' => (int) $pdo->lastInsertId(),
        ]);
    }

    if ($action === 'delete_package') {
        $packageId = filter_input(INPUT_POST, 'package_id', FILTER_VALIDATE_INT);
        if ($packageId === false || $packageId === null || $packageId < 1) {
            respond(false, 'Invalid package ID.', 400);
        }

        $countStmt = $pdo->prepare('SELECT COUNT(*) FROM booking_requests WHERE package_id = :id');
        $countStmt->execute([':id' => $packageId]);
        if ((int) $countStmt->fetchColumn() > 0) {
            respond(false, 'Cannot delete this package because existing bookings reference it.', 409);
        }

        $stmt = $pdo->prepare('DELETE FROM tour_packages WHERE package_id = :id');
        $stmt->execute([':id' => $packageId]);
        if ($stmt->rowCount() === 0) {
            respond(false, 'Package not found.', 404);
        }
        respond(true, 'Package deleted.');
    }

    if ($action === 'delete_booking') {
        $bookingId = filter_input(INPUT_POST, 'booking_id', FILTER_VALIDATE_INT);
        if ($bookingId === false || $bookingId === null || $bookingId < 1) {
            respond(false, 'Invalid booking ID.', 400);
        }

        $stmt = $pdo->prepare('DELETE FROM booking_requests WHERE booking_id = :id');
        $stmt->execute([':id' => $bookingId]);
        if ($stmt->rowCount() === 0) {
            respond(false, 'Booking not found.', 404);
        }
        respond(true, 'Booking deleted.');
    }

    if ($action === 'delete_inquiry') {
        $inquiryId = filter_input(INPUT_POST, 'inquiry_id', FILTER_VALIDATE_INT);
        if ($inquiryId === false || $inquiryId === null || $inquiryId < 1) {
            respond(false, 'Invalid inquiry ID.', 400);
        }

        $stmt = $pdo->prepare('DELETE FROM client_inquiries WHERE inquiry_id = :id');
        $stmt->execute([':id' => $inquiryId]);
        if ($stmt->rowCount() === 0) {
            respond(false, 'Inquiry not found.', 404);
        }
        respond(true, 'Inquiry deleted.');
    }

    respond(false, 'Invalid action.', 400);
} catch (PDOException $e) {
    error_log('director_action.php error: ' . $e->getMessage());
    if ($e->getCode() === '23000') {
        respond(false, 'Cannot delete this record because it is linked to other records.', 409);
    }
    respond(false, 'Database action failed.', 500);
}