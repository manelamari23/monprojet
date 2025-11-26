<?php
require_once '../config/database.php';
require_once '../config/auth.php';

header('Content-Type: application/json');
requireLogin();

$db = new Database();
$conn = $db->getConnection();
$method = $_SERVER['REQUEST_METHOD'];
$role = getCurrentUserRole();
$userId = getCurrentUserId();

try {
    switch ($method) {
        case 'GET':
            if ($role === 'student') {
                $stmt = $conn->prepare("SELECT j.*, s.session_name, s.session_date, c.course_name, g.group_name
                                       FROM justification_requests j
                                       JOIN attendance_sessions s ON s.id = j.session_id
                                       JOIN courses c ON c.id = s.course_id
                                       JOIN groups g ON g.id = s.group_id
                                       WHERE j.student_id = ?
                                       ORDER BY j.created_at DESC");
                $stmt->execute([$userId]);
            } else {
                $sessionId = $_GET['session_id'] ?? null;
                if ($sessionId) {
                    $stmt = $conn->prepare("SELECT j.*, u.first_name, u.last_name, u.student_id, s.session_name
                                           FROM justification_requests j
                                           JOIN users u ON u.id = j.student_id
                                           JOIN attendance_sessions s ON s.id = j.session_id
                                           WHERE j.session_id = ?
                                           ORDER BY j.created_at DESC");
                    $stmt->execute([$sessionId]);
                } else {
                    $stmt = $conn->query("SELECT j.*, u.first_name, u.last_name, u.student_id, s.session_name, c.course_name
                                         FROM justification_requests j
                                         JOIN users u ON u.id = j.student_id
                                         JOIN attendance_sessions s ON s.id = j.session_id
                                         JOIN courses c ON c.id = s.course_id
                                         ORDER BY j.created_at DESC");
                }
            }
            $justifications = $stmt->fetchAll();
            echo json_encode($justifications);
            break;
            
        case 'POST':
            requireRole(['student']);
            $data = json_decode(file_get_contents('php://input'), true);
            $sessionId = $data['session_id'] ?? null;
            $reason = $data['reason'] ?? '';
            $filePath = $data['file_path'] ?? null;
            
            if (empty($sessionId) || empty($reason)) {
                http_response_code(400);
                echo json_encode(["error" => "Session ID and reason are required"]);
                exit;
            }
            
            $stmt = $conn->prepare("INSERT INTO justification_requests (student_id, session_id, reason, file_path) 
                                   VALUES (?, ?, ?, ?)");
            $stmt->execute([$userId, $sessionId, $reason, $filePath]);
            echo json_encode(["success" => true, "id" => $conn->lastInsertId()]);
            break;
            
        case 'PUT':
            requireRole(['professor', 'administrator']);
            $data = json_decode(file_get_contents('php://input'), true);
            $justificationId = $data['id'] ?? null;
            $status = $data['status'] ?? '';
            
            if (empty($justificationId) || !in_array($status, ['approved', 'rejected'])) {
                http_response_code(400);
                echo json_encode(["error" => "Valid justification ID and status are required"]);
                exit;
            }
            
            $stmt = $conn->prepare("UPDATE justification_requests 
                                   SET status = ?, reviewed_by = ?, reviewed_at = NOW() 
                                   WHERE id = ?");
            $stmt->execute([$status, $userId, $justificationId]);
            echo json_encode(["success" => true]);
            break;
            
        default:
            http_response_code(405);
            echo json_encode(["error" => "Method not allowed"]);
    }
} catch (Exception $e) {
    error_log("Justifications API error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(["error" => "Operation failed"]);
}
?>
