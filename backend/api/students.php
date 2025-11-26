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
            $courseId = $_GET['course_id'] ?? null;
            
            if ($groupId) {
                $stmt = $conn->prepare("SELECT u.*, COUNT(DISTINCT ar.id) as total_sessions,
                                       SUM(CASE WHEN ar.is_present = 1 THEN 1 ELSE 0 END) as present_count,
                                       SUM(CASE WHEN ar.participation = 1 THEN 1 ELSE 0 END) as participation_count
                                       FROM users u
                                       JOIN student_enrollments se ON se.student_id = u.id
                                       LEFT JOIN groups g ON g.id = se.group_id
                                       LEFT JOIN attendance_sessions s ON s.group_id = g.id
                                       LEFT JOIN attendance_records ar ON ar.student_id = u.id AND ar.session_id = s.id
                                       WHERE se.group_id = ? AND u.role = 'student'
                                       GROUP BY u.id
                                       ORDER BY u.last_name, u.first_name");
                $stmt->execute([$groupId]);
            } elseif ($courseId) {
                $stmt = $conn->prepare("SELECT DISTINCT u.*
                                       FROM users u
                                       JOIN student_enrollments se ON se.student_id = u.id
                                       JOIN groups g ON g.id = se.group_id
                                       WHERE g.course_id = ? AND u.role = 'student'
                                       ORDER BY u.last_name, u.first_name");
                $stmt->execute([$courseId]);
            } else {
                $stmt = $conn->query("SELECT u.* FROM users u WHERE u.role = 'student' ORDER BY u.last_name, u.first_name");
            }
            $students = $stmt->fetchAll();
            echo json_encode($students);
            break;
            
        case 'POST':
            $data = json_decode(file_get_contents('php://input'), true);
            $username = $data['username'] ?? '';
            $email = $data['email'] ?? '';
            $password = $data['password'] ?? 'password';
            $firstName = $data['first_name'] ?? '';
            $lastName = $data['last_name'] ?? '';
            $studentId = $data['student_id'] ?? '';
            
            if (empty($username) || empty($email) || empty($firstName) || empty($lastName)) {
                http_response_code(400);
                echo json_encode(["error" => "Required fields are missing"]);
                exit;
            }
            
            $passwordHash = password_hash($password, PASSWORD_DEFAULT);
            $stmt = $conn->prepare("INSERT INTO users (username, email, password_hash, first_name, last_name, role, student_id) 
                                   VALUES (?, ?, ?, ?, ?, 'student', ?)");
            $stmt->execute([$username, $email, $passwordHash, $firstName, $lastName, $studentId]);
            echo json_encode(["success" => true, "id" => $conn->lastInsertId()]);
            break;
            
        case 'DELETE':
            $studentId = $_GET['id'] ?? null;
            if (empty($studentId)) {
                http_response_code(400);
                echo json_encode(["error" => "Student ID is required"]);
                exit;
            }
            $stmt = $conn->prepare("DELETE FROM users WHERE id = ? AND role = 'student'");
            $stmt->execute([$studentId]);
            echo json_encode(["success" => true]);
            break;
            
        default:
            http_response_code(405);
            echo json_encode(["error" => "Method not allowed"]);
    }
} catch (Exception $e) {
    error_log("Students API error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(["error" => "Operation failed"]);
}
?>
