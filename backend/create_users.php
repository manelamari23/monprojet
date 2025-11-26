<?php
// Script to create users if database is set up but users don't exist
require_once 'config/database.php';

header('Content-Type: text/html; charset=utf-8');
?>
<!DOCTYPE html>
<html>
<head>
    <title>Create Users</title>
    <style>
        body { font-family: Arial; max-width: 800px; margin: 50px auto; padding: 20px; }
        .success { color: green; }
        .error { color: red; }
        .info { background: #e3f2fd; padding: 15px; border-radius: 5px; margin: 10px 0; }
    </style>
</head>
<body>
    <h1>Create Default Users</h1>
    
<?php
try {
    $db = new Database();
    $conn = $db->getConnection();
    
    echo "<div class='info'>Database connection successful!</div>";
    
    // Check if users exist
    $stmt = $conn->query("SELECT COUNT(*) as count FROM users");
    $result = $stmt->fetch();
    
    if ($result['count'] > 0) {
        echo "<div class='success'>✓ Users already exist in database (" . $result['count'] . " users)</div>";
        echo "<p><a href='login.html'>Go to Login Page</a></p>";
    } else {
        echo "<div class='info'>No users found. Creating default users...</div>";
        
        // Password hash for 'password'
        $passwordHash = password_hash('password', PASSWORD_DEFAULT);
        
        // Create admin
        $stmt = $conn->prepare("INSERT INTO users (username, email, password_hash, first_name, last_name, role) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute(['admin', 'admin@univ-alger.dz', $passwordHash, 'Admin', 'System', 'administrator']);
        echo "<div class='success'>✓ Created admin user</div>";
        
        // Create professor
        $stmt->execute(['prof1', 'prof1@univ-alger.dz', $passwordHash, 'Mohamed', 'Boutaba', 'professor']);
        echo "<div class='success'>✓ Created professor user</div>";
        
        // Create students
        $stmt = $conn->prepare("INSERT INTO users (username, email, password_hash, first_name, last_name, role, student_id) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $students = [
            ['student1', 'student1@univ-alger.dz', 'Sara', 'Ahmed', 'ST001'],
            ['student2', 'student2@univ-alger.dz', 'Ali', 'Yacine', 'ST002'],
            ['student3', 'student3@univ-alger.dz', 'John', 'Bella', 'ST003']
        ];
        
        foreach ($students as $student) {
            $stmt->execute([$student[0], $student[1], $passwordHash, $student[2], $student[3], 'student', $student[4]]);
            echo "<div class='success'>✓ Created student: {$student[0]}</div>";
        }
        
        echo "<div class='success'><strong>All users created successfully!</strong></div>";
        echo "<p><strong>Default credentials:</strong></p>";
        echo "<ul>";
        echo "<li>Admin: username: <code>admin</code>, password: <code>password</code></li>";
        echo "<li>Professor: username: <code>prof1</code>, password: <code>password</code></li>";
        echo "<li>Student: username: <code>student1</code>, password: <code>password</code></li>";
        echo "</ul>";
        echo "<p><a href='login.html' style='background: #8A2BE2; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;'>Go to Login Page</a></p>";
    }
    
} catch (Exception $e) {
    echo "<div class='error'><strong>Error:</strong> " . htmlspecialchars($e->getMessage()) . "</div>";
    echo "<div class='info'>";
    echo "<h3>Setup Instructions:</h3>";
    echo "<ol>";
    echo "<li>Create database: <code>CREATE DATABASE attendance_system;</code></li>";
    echo "<li>Import schema: <code>mysql -u root -p attendance_system < database/schema.sql</code></li>";
    echo "<li>Check database config in <code>config/database.php</code></li>";
    echo "</ol>";
    echo "<p><a href='setup_check.php'>Run Setup Check</a></p>";
    echo "</div>";
}
?>
</body>
</html>
