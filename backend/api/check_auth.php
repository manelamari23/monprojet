<?php
require_once '../config/auth.php';

header('Content-Type: application/json');

if (isLoggedIn()) {
    echo json_encode([
        "authenticated" => true,
        "user" => [
            "id" => $_SESSION['user_id'],
            "username" => $_SESSION['username'],
            "role" => $_SESSION['role']
        ]
    ]);
} else {
    http_response_code(401);
    echo json_encode(["authenticated" => false]);
}
?>
