<?php
require_once '../config/database.php';
require_once '../config/auth.php';

header('Content-Type: application/json');
requireRole(['administrator', 'professor']);

$db = new Database();
$conn = $db->getConnection();

try {
    $stats = [];
    
    // Overall statistics
    $stmt = $conn->query("SELECT 
        (SELECT COUNT(*) FROM users WHERE role = 'student') as total_students,
        (SELECT COUNT(*) FROM courses) as total_courses,
        (SELECT COUNT(*) FROM attendance_sessions) as total_sessions,
        (SELECT COUNT(*) FROM attendance_records) as total_attendance_records");
    $stats['overall'] = $stmt->fetch();
    
    // Attendance by course
    $stmt = $conn->query("SELECT 
        c.course_name,
        COUNT(DISTINCT s.id) as session_count,
        COUNT(DISTINCT ar.student_id) as student_count,
        SUM(CASE WHEN ar.is_present = 1 THEN 1 ELSE 0 END) as present_count,
        COUNT(ar.id) as total_records
        FROM courses c
        LEFT JOIN attendance_sessions s ON s.course_id = c.id
        LEFT JOIN attendance_records ar ON ar.session_id = s.id
        GROUP BY c.id
        ORDER BY c.course_name");
    $stats['by_course'] = $stmt->fetchAll();
    
    // Attendance trends (by month)
    $stmt = $conn->query("SELECT 
        DATE_FORMAT(s.session_date, '%Y-%m') as month,
        COUNT(DISTINCT s.id) as session_count,
        SUM(CASE WHEN ar.is_present = 1 THEN 1 ELSE 0 END) as present_count,
        COUNT(ar.id) as total_records
        FROM attendance_sessions s
        LEFT JOIN attendance_records ar ON ar.session_id = s.id
        GROUP BY DATE_FORMAT(s.session_date, '%Y-%m')
        ORDER BY month DESC
        LIMIT 12");
    $stats['trends'] = $stmt->fetchAll();
    
    // Justification statistics
    $stmt = $conn->query("SELECT 
        status,
        COUNT(*) as count
        FROM justification_requests
        GROUP BY status");
    $stats['justifications'] = $stmt->fetchAll();
    
    echo json_encode($stats);
} catch (Exception $e) {
    error_log("Statistics API error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(["error" => "Operation failed"]);
}
?>
