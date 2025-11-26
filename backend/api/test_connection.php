<?php
// Test database connection
header('Content-Type: application/json');

try {
    require_once '../config/database.php';
    $db = new Database();
    $conn = $db->getConnection();
    
    // Test query
    $stmt = $conn->query("SELECT COUNT(*) as count FROM users");
    $result = $stmt->fetch();
    
    echo json_encode([
        "success" => true,
        "message" => "Database connection successful",
        "users_count" => $result['count']
    ]);
} catch (Exception $e) {
    echo json_encode([
        "success" => false,
        "error" => $e->getMessage(),
        "message" => "Database connection failed. Please check your database configuration."
    ]);
}
?>
