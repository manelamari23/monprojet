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
            if ($courseId) {
                $stmt = $conn->prepare("SELECT g.*, COUNT(se.student_id) as student_count 
                                       FROM groups g 
                                       LEFT JOIN student_enrollments se ON se.group_id = g.id 
                                       WHERE g.course_id = ? 
                                       GROUP BY g.id 
                                       ORDER BY g.group_name");
                $stmt->execute([$courseId]);
            } else {
                $stmt = $conn->query("SELECT g.*, c.course_name, COUNT(se.student_id) as student_count 
                                     FROM groups g 
                                     JOIN courses c ON c.id = g.course_id 
                                     LEFT JOIN student_enrollments se ON se.group_id = g.id 
                                     GROUP BY g.id 
                                     ORDER BY c.course_name, g.group_name");
            }
            $groups = $stmt->fetchAll();
            echo json_encode($groups);
            break;
            
        case 'POST':
            $data = json_decode(file_get_contents('php://input'), true);
            $groupName = $data['group_name'] ?? '';
            $courseId = $data['course_id'] ?? null;
            
            if (empty($groupName) || empty($courseId)) {
                http_response_code(400);
                echo json_encode(["error" => "Group name and course ID are required"]);
                exit;
            }
            
            $stmt = $conn->prepare("INSERT INTO groups (group_name, course_id) VALUES (?, ?)");
            $stmt->execute([$groupName, $courseId]);
            echo json_encode(["success" => true, "id" => $conn->lastInsertId()]);
            break;
            
        default:
            http_response_code(405);
            echo json_encode(["error" => "Method not allowed"]);
    }
} catch (Exception $e) {
    error_log("Groups API error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(["error" => "Operation failed"]);
}
?>
