<?php
session_start();
header('Content-Type: application/json');

if (!isset($_SESSION['admin_id'])) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'message' => 'Unauthorized. Please log in.',
    ]);
    exit;
}

try {
    require __DIR__ . '/db.php';

    $packages = $pdo->query(
        'SELECT package_id, region_name, package_name, description, base_price, duration
         FROM tour_packages
         ORDER BY package_id ASC'
    )->fetchAll(PDO::FETCH_ASSOC);

    $bookings = $pdo->query(
        'SELECT b.booking_id, b.package_id, p.region_name, p.package_name, p.base_price,
                b.client_name, b.email, b.contact_number, b.travel_date,
                b.adults, b.children, b.special_requests, b.payment_method
         FROM booking_requests b
         LEFT JOIN tour_packages p ON b.package_id = p.package_id
         ORDER BY b.booking_id DESC'
    )->fetchAll(PDO::FETCH_ASSOC);

    $inquiries = $pdo->query(
        'SELECT inquiry_id, client_name, email, contact_number,
                preferred_destination, topic, message
         FROM client_inquiries
         ORDER BY inquiry_id DESC'
    )->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'success' => true,
        'admin' => $_SESSION['admin_username'] ?? 'Director',
        'packages' => $packages,
        'bookings' => $bookings,
        'inquiries' => $inquiries,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Unable to load dashboard data.',
    ]);
}