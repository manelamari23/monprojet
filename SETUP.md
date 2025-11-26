# Setup Instructions

## Quick Start Guide

### 1. Database Setup

1. **Create Database:**
   \`\`\`sql
   CREATE DATABASE attendance_system;
   \`\`\`

2. **Import Schema:**
   \`\`\`bash
   mysql -u root -p attendance_system < database/schema.sql
   \`\`\`
   
   Or using phpMyAdmin:
   - Go to phpMyAdmin
   - Select `attendance_system` database
   - Click "Import" tab
   - Choose `database/schema.sql` file
   - Click "Go"

3. **Verify Tables:**
   You should see these tables:
   - users
   - courses
   - groups
   - student_enrollments
   - attendance_sessions
   - attendance_records
   - justification_requests

### 2. Configure Database Connection

Edit `config/database.php` and update these values:
\`\`\`php
private $host = "localhost";        // Your MySQL host
private $db_name = "attendance_system";
private $username = "root";          // Your MySQL username
private $password = "";               // Your MySQL password
\`\`\`

### 3. Create Upload Directory

Create the uploads directory and set permissions:
\`\`\`bash
mkdir -p uploads/justifications
chmod 777 uploads/justifications
\`\`\`

Or on Windows, create the folder manually and ensure it's writable.

### 4. Web Server Configuration

#### For Apache:
- Ensure mod_rewrite is enabled
- Document root should point to project directory
- `.htaccess` file is included

#### For Nginx:
Add this to your server block:
\`\`\`nginx
location / {
    try_files $uri $uri/ /login.html;
}
\`\`\`

### 5. PHP Requirements

- PHP 7.4 or higher
- PDO MySQL extension enabled
- File uploads enabled in `php.ini`
- Session support enabled

Check PHP version:
\`\`\`bash
php -v
\`\`\`

### 6. Test Installation

1. Open browser and navigate to: `http://localhost/dawtp2/login.html`

2. Try logging in with default credentials:
   - **Admin**: username: `admin`, password: `password`
   - **Professor**: username: `prof1`, password: `password`
   - **Student**: username: `student1`, password: `password`

### 7. Common Issues

#### Database Connection Error
- Check database credentials in `config/database.php`
- Ensure MySQL service is running
- Verify database exists

#### File Upload Not Working
- Check `uploads/justifications/` directory exists and is writable
- Check PHP `upload_max_filesize` and `post_max_size` in `php.ini`

#### Session Not Working
- Check PHP session configuration
- Ensure cookies are enabled in browser
- Check file permissions on session directory

#### API Returns 404
- Check web server rewrite rules
- Verify `.htaccess` file is present
- Check Apache mod_rewrite is enabled

### 8. Sample Data

The schema includes sample data:
- 1 administrator (admin)
- 1 professor (prof1)
- 3 students (student1, student2, student3)

You can add more data through the admin interface or directly in the database.

### 9. Security Recommendations

Before deploying to production:

1. Change default passwords
2. Update database credentials
3. Set proper file permissions
4. Enable HTTPS
5. Review and update error handling
6. Add rate limiting for API endpoints
7. Implement CSRF protection

### 10. Testing Checklist

- [ ] Login works for all roles
- [ ] Professor can create sessions
- [ ] Professor can mark attendance
- [ ] Student can view attendance
- [ ] Student can submit justifications
- [ ] Admin can manage students
- [ ] Admin can view statistics
- [ ] Excel import/export works
- [ ] File uploads work
- [ ] Mobile responsive design works

## Need Help?

Check the main `README.md` for more detailed documentation.
