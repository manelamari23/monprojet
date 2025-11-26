<?php
require_once '../config/database.php';
require_once '../config/auth.php';

header('Content-Type: application/json');
requireRole(['professor', 'administrator']);

$db = new Database();
$conn = $db->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            $groupId = $_GET['group_id'] ?? null;
            if ($groupId) {
                $stmt = $conn->prepare("SELECT se.*, u.first_name, u.last_name, u.student_id, u.email
                                       FROM student_enrollments se
                                       JOIN users u ON u.id = se.student_id
                                       WHERE se.group_id = ?
                                       ORDER BY u.last_name, u.first_name");
                $stmt->execute([$groupId]);
            } else {
                $stmt = $conn->query("SELECT se.*, u.first_name, u.last_name, g.group_name, c.course_name
                                     FROM student_enrollments se
                                     JOIN users u ON u.id = se.student_id
                                     JOIN groups g ON g.id = se.group_id
                                     JOIN courses c ON c.id = g.course_id
                                     ORDER BY c.course_name, g.group_name, u.last_name");
            }
            $enrollments = $stmt->fetchAll();
            echo json_encode($enrollments);
            break;
            
        case 'POST':
            $data = json_decode(file_get_contents('php://input'), true);
            $studentId = $data['student_id'] ?? null;
            $groupId = $data['group_id'] ?? null;
            
            if (empty($studentId) || empty($groupId)) {
                http_response_code(400);
                echo json_encode(["error" => "Student ID and group ID are required"]);
                exit;
            }
            
            $stmt = $conn->prepare("INSERT INTO student_enrollments (student_id, group_id) VALUES (?, ?)");
            $stmt->execute([$studentId, $groupId]);
            echo json_encode(["success" => true, "id" => $conn->lastInsertId()]);
            break;
            
        case 'DELETE':
            $enrollmentId = $_GET['id'] ?? null;
            if (empty($enrollmentId)) {
                http_response_code(400);
                echo json_encode(["error" => "Enrollment ID is required"]);
                exit;
            }
            $stmt = $conn->prepare("DELETE FROM student_enrollments WHERE id = ?");
            $stmt->execute([$enrollmentId]);
            echo json_encode(["success" => true]);
            break;
            
        default:
            http_response_code(405);
            echo json_encode(["error" => "Method not allowed"]);
    }
} catch (Exception $e) {
    error_log("Enrollments API error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(["error" => "Operation failed"]);
}
?>
