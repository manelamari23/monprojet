<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Setup Check - Attendance System</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 900px;
            margin: 50px auto;
            padding: 20px;
            background: linear-gradient(135deg, #8A2BE2 0%, #BA55D3 100%);
            color: white;
        }
        .check-box {
            background: white;
            color: #333;
            padding: 20px;
            border-radius: 10px;
            margin: 20px 0;
        }
        .success { color: green; font-weight: bold; }
        .error { color: red; font-weight: bold; }
        .warning { color: orange; font-weight: bold; }
        h1 { text-align: center; }
        code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; }
        .step { margin: 15px 0; padding: 10px; background: #f9f9f9; border-left: 4px solid #8A2BE2; }
    </style>
</head>
<body>
    <h1>Attendance System - Setup Check</h1>
    
    <div class="check-box">
        <h2>Database Connection Test</h2>
        <div id="db-check">Testing...</div>
    </div>
    
    <div class="check-box">
        <h2>Setup Instructions</h2>
        
        <div class="step">
            <h3>Step 1: Create Database</h3>
            <p>Open phpMyAdmin or MySQL command line and run:</p>
            <code>CREATE DATABASE attendance_system;</code>
        </div>
        
        <div class="step">
            <h3>Step 2: Import Schema</h3>
            <p>Import the SQL file:</p>
            <code>database/schema.sql</code>
            <p>Or run in MySQL:</p>
            <code>mysql -u root -p attendance_system < database/schema.sql</code>
        </div>
        
        <div class="step">
            <h3>Step 3: Check Database Config</h3>
            <p>Edit <code>config/database.php</code> and update:</p>
            <ul>
                <li>Database host (usually 'localhost')</li>
                <li>Database name ('attendance_system')</li>
                <li>Username (usually 'root')</li>
                <li>Password (your MySQL password)</li>
            </ul>
        </div>
        
        <div class="step">
            <h3>Step 4: Test Login</h3>
            <p>Once database is set up, try logging in with:</p>
            <ul>
                <li><strong>Admin:</strong> username: <code>admin</code>, password: <code>password</code></li>
                <li><strong>Professor:</strong> username: <code>prof1</code>, password: <code>password</code></li>
                <li><strong>Student:</strong> username: <code>student1</code>, password: <code>password</code></li>
            </ul>
        </div>
    </div>
    
    <div class="check-box">
        <h2>Quick Links</h2>
        <p><a href="login.html" style="color: #8A2BE2; font-weight: bold;">Go to Login Page</a></p>
        <p><a href="api/test_connection.php" style="color: #8A2BE2; font-weight: bold;" target="_blank">Test Database Connection (API)</a></p>
        <p><a href="create_users.php" style="color: #8A2BE2; font-weight: bold;">Create Users (if database is set up)</a></p>
    </div>
    
    <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
    <script>
        $(document).ready(function() {
            // Test database connection
            $.ajax({
                url: 'api/test_connection.php',
                method: 'GET',
                success: function(response) {
                    if (response.success) {
                        $('#db-check').html(
                            '<span class="success">✓ Database connected successfully!</span><br>' +
                            'Users in database: ' + response.users_count
                        );
                    } else {
                        $('#db-check').html(
                            '<span class="error">✗ Database connection failed</span><br>' +
                            '<strong>Error:</strong> ' + response.error + '<br>' +
                            '<strong>Message:</strong> ' + response.message
                        );
                    }
                },
                error: function(xhr) {
                    $('#db-check').html(
                        '<span class="error">✗ Cannot connect to API</span><br>' +
                        'Status: ' + xhr.status + '<br>' +
                        'Please check if your web server is running and PHP is configured correctly.'
                    );
                }
            });
        });
    </script>
</body>
</html>
