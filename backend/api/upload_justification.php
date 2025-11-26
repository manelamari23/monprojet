<?php
require_once '../config/auth.php';

header('Content-Type: application/json');
requireRole(['student']);

$uploadDir = '../uploads/justifications/';
if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !isset($_FILES['file'])) {
    http_response_code(400);
    echo json_encode(["error" => "File upload required"]);
    exit;
}

$file = $_FILES['file'];
$allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
$maxSize = 5 * 1024 * 1024; // 5MB

if (!in_array($file['type'], $allowedTypes)) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid file type. Only PDF, JPEG, PNG allowed"]);
    exit;
}

if ($file['size'] > $maxSize) {
    http_response_code(400);
    echo json_encode(["error" => "File size exceeds 5MB limit"]);
    exit;
}

$fileName = uniqid() . '_' . basename($file['name']);
$filePath = $uploadDir . $fileName;

if (move_uploaded_file($file['tmp_name'], $filePath)) {
    echo json_encode([
        "success" => true,
        "file_path" => "uploads/justifications/" . $fileName
    ]);
} else {
    http_response_code(500);
    echo json_encode(["error" => "File upload failed"]);
}
?>
