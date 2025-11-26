<?php
require_once '../config/database.php';
require_once '../config/auth.php';

header('Content-Type: application/json');
requireRole(['professor', 'administrator']);

$db = new Database();
$conn = $db->getConnection();
$method = $_SERVER['REQUEST_METHOD'];
$userId = getCurrentUserId();

try {
    switch ($method) {
        case 'GET':
            $courseId = $_GET['course_id'] ?? null;
            $groupId = $_GET['group_id'] ?? null;
            
            if ($courseId && $groupId) {
                $stmt = $conn->prepare("SELECT s.*, c.course_name, g.group_name 
                                       FROM attendance_sessions s
                                       JOIN courses c ON c.id = s.course_id
                                       JOIN groups g ON g.id = s.group_id
                                       WHERE s.course_id = ? AND s.group_id = ?
                                       ORDER BY s.session_date DESC, s.created_at DESC");
                $stmt->execute([$courseId, $groupId]);
            } elseif ($courseId) {
                $stmt = $conn->prepare("SELECT s.*, c.course_name, g.group_name 
                                       FROM attendance_sessions s
                                       JOIN courses c ON c.id = s.course_id
                                       JOIN groups g ON g.id = s.group_id
                                       WHERE s.course_id = ?
                                       ORDER BY s.session_date DESC");
                $stmt->execute([$courseId]);
            } else {
                $stmt = $conn->query("SELECT s.*, c.course_name, g.group_name 
                                     FROM attendance_sessions s
                                     JOIN courses c ON c.id = s.course_id
                                     JOIN groups g ON g.id = s.group_id
                                     ORDER BY s.session_date DESC");
            }
            $sessions = $stmt->fetchAll();
            echo json_encode($sessions);
            break;
            
        case 'POST':
            $data = json_decode(file_get_contents('php://input'), true);
            $sessionName = $data['session_name'] ?? '';
            $courseId = $data['course_id'] ?? null;
            $groupId = $data['group_id'] ?? null;
            $sessionDate = $data['session_date'] ?? date('Y-m-d');
            
            if (empty($sessionName) || empty($courseId) || empty($groupId)) {
                http_response_code(400);
                echo json_encode(["error" => "Session name, course ID, and group ID are required"]);
                exit;
            }
            
            $stmt = $conn->prepare("INSERT INTO attendance_sessions (session_name, course_id, group_id, session_date, created_by) VALUES (?, ?, ?, ?, ?)");
            $stmt->execute([$sessionName, $courseId, $groupId, $sessionDate, $userId]);
            $sessionId = $conn->lastInsertId();
            
            // Auto-enroll all students from the group
            $enrollStmt = $conn->prepare("INSERT INTO attendance_records (session_id, student_id, is_present, participation) 
                                         SELECT ?, se.student_id, FALSE, FALSE 
                                         FROM student_enrollments se 
                                         WHERE se.group_id = ?");
            $enrollStmt->execute([$sessionId, $groupId]);
            
            echo json_encode(["success" => true, "id" => $sessionId]);
            break;
            
        case 'PUT':
            $data = json_decode(file_get_contents('php://input'), true);
            $sessionId = $data['id'] ?? null;
            $action = $data['action'] ?? '';
            
            if ($action === 'close') {
                $stmt = $conn->prepare("UPDATE attendance_sessions SET status = 'closed', closed_at = NOW() WHERE id = ?");
                $stmt->execute([$sessionId]);
            } elseif ($action === 'open') {
                $stmt = $conn->prepare("UPDATE attendance_sessions SET status = 'open', closed_at = NULL WHERE id = ?");
                $stmt->execute([$sessionId]);
            }
            
            echo json_encode(["success" => true]);
            break;
            
        default:
            http_response_code(405);
            echo json_encode(["error" => "Method not allowed"]);
    }
} catch (Exception $e) {
    error_log("Sessions API error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(["error" => "Operation failed"]);
}
?>
