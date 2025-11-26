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
            $sessionId = $_GET['session_id'] ?? null;
            $studentId = $_GET['student_id'] ?? null;
            
            if ($sessionId) {
                if ($role === 'student') {
                    $stmt = $conn->prepare("SELECT ar.*, s.session_name, s.session_date, s.status 
                                           FROM attendance_records ar
                                           JOIN attendance_sessions s ON s.id = ar.session_id
                                           WHERE ar.session_id = ? AND ar.student_id = ?");
                    $stmt->execute([$sessionId, $userId]);
                    $record = $stmt->fetch();
                    echo json_encode($record ?: null);
                } else {
                    $stmt = $conn->prepare("SELECT ar.*, u.first_name, u.last_name, u.student_id, s.session_name
                                           FROM attendance_records ar
                                           JOIN users u ON u.id = ar.student_id
                                           JOIN attendance_sessions s ON s.id = ar.session_id
                                           WHERE ar.session_id = ?
                                           ORDER BY u.last_name, u.first_name");
                    $stmt->execute([$sessionId]);
                    $records = $stmt->fetchAll();
                    echo json_encode($records);
                }
            } elseif ($studentId && $role !== 'student') {
                $stmt = $conn->prepare("SELECT ar.*, s.session_name, s.session_date, c.course_name, g.group_name
                                       FROM attendance_records ar
                                       JOIN attendance_sessions s ON s.id = ar.session_id
                                       JOIN courses c ON c.id = s.course_id
                                       JOIN groups g ON g.id = s.group_id
                                       WHERE ar.student_id = ?
                                       ORDER BY s.session_date DESC");
                $stmt->execute([$studentId]);
                $records = $stmt->fetchAll();
                echo json_encode($records);
            } else {
                http_response_code(400);
                echo json_encode(["error" => "session_id or student_id required"]);
            }
            break;
            
        case 'POST':
        case 'PUT':
            requireRole(['professor', 'administrator']);
            $data = json_decode(file_get_contents('php://input'), true);
            $sessionId = $data['session_id'] ?? null;
            $studentId = $data['student_id'] ?? null;
            $isPresent = isset($data['is_present']) ? (bool)$data['is_present'] : false;
            $participation = isset($data['participation']) ? (bool)$data['participation'] : false;
            $behaviorNotes = $data['behavior_notes'] ?? null;
            
            if (empty($sessionId) || empty($studentId)) {
                http_response_code(400);
                echo json_encode(["error" => "Session ID and student ID are required"]);
                exit;
            }
            
            // Check if record exists
            $checkStmt = $conn->prepare("SELECT id FROM attendance_records WHERE session_id = ? AND student_id = ?");
            $checkStmt->execute([$sessionId, $studentId]);
            $existing = $checkStmt->fetch();
            
            if ($existing) {
                $stmt = $conn->prepare("UPDATE attendance_records 
                                       SET is_present = ?, participation = ?, behavior_notes = ?, marked_at = NOW()
                                       WHERE session_id = ? AND student_id = ?");
                $stmt->execute([$isPresent, $participation, $behaviorNotes, $sessionId, $studentId]);
            } else {
                $stmt = $conn->prepare("INSERT INTO attendance_records (session_id, student_id, is_present, participation, behavior_notes) 
                                       VALUES (?, ?, ?, ?, ?)");
                $stmt->execute([$sessionId, $studentId, $isPresent, $participation, $behaviorNotes]);
            }
            
            echo json_encode(["success" => true]);
            break;
            
        default:
            http_response_code(405);
            echo json_encode(["error" => "Method not allowed"]);
    }
} catch (Exception $e) {
    error_log("Attendance API error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(["error" => "Operation failed"]);
}
?>
