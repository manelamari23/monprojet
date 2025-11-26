<?php
require_once '../config/database.php';
require_once '../config/auth.php';

header('Content-Type: application/json');
requireRole(['professor', 'administrator', 'student']);

$db = new Database();
$conn = $db->getConnection();
$method = $_SERVER['REQUEST_METHOD'];
$role = getCurrentUserRole();
$userId = getCurrentUserId();

try {
    switch ($method) {
        case 'GET':
            if ($role === 'professor') {
                $stmt = $conn->prepare("SELECT c.*, COUNT(DISTINCT g.id) as group_count 
                                       FROM courses c 
                                       LEFT JOIN groups g ON g.course_id = c.id 
                                       WHERE c.professor_id = ? 
                                       GROUP BY c.id 
                                       ORDER BY c.course_name");
                $stmt->execute([$userId]);
            } elseif ($role === 'student') {
                $stmt = $conn->prepare("SELECT DISTINCT c.*, COUNT(DISTINCT g.id) as group_count
                                       FROM courses c
                                       JOIN groups g ON g.course_id = c.id
                                       JOIN student_enrollments se ON se.group_id = g.id
                                       WHERE se.student_id = ?
                                       GROUP BY c.id
                                       ORDER BY c.course_name");
                $stmt->execute([$userId]);
            } else {
                $stmt = $conn->query("SELECT c.*, COUNT(DISTINCT g.id) as group_count 
                                     FROM courses c 
                                     LEFT JOIN groups g ON g.course_id = c.id 
                                     GROUP BY c.id 
                                     ORDER BY c.course_name");
            }
            $courses = $stmt->fetchAll();
            echo json_encode($courses);
            break;
            
        case 'POST':
            requireRole(['professor', 'administrator']);
            $data = json_decode(file_get_contents('php://input'), true);
            $courseCode = $data['course_code'] ?? '';
            $courseName = $data['course_name'] ?? '';
            $professorId = $data['professor_id'] ?? $userId;
            
            if (empty($courseCode) || empty($courseName)) {
                http_response_code(400);
                echo json_encode(["error" => "Course code and name are required"]);
                exit;
            }
            
            $stmt = $conn->prepare("INSERT INTO courses (course_code, course_name, professor_id) VALUES (?, ?, ?)");
            $stmt->execute([$courseCode, $courseName, $professorId]);
            echo json_encode(["success" => true, "id" => $conn->lastInsertId()]);
            break;
            
        default:
            http_response_code(405);
            echo json_encode(["error" => "Method not allowed"]);
    }
} catch (Exception $e) {
    error_log("Courses API error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(["error" => "Operation failed"]);
}
?>
