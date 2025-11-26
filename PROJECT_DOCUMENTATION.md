# Attendance Management System - Technical Documentation

## Overview
This is a university attendance tracking system with role-based access (Admin, Professor, Student) built with PHP backend and vanilla JavaScript frontend.

## Project Structure

### Frontend (`/frontend`)
- **login.html** - Login page for all users
- **admin/** - Administrator dashboard
- **professor/** - Professor course management
- **student/** - Student course attendance tracking
- **assets/js/** - JavaScript logic for each role
- **assets/css/style.css** - Professional violet-themed styling

### Backend (`/backend`)
- **config/database.php** - MySQL connection handler using PDO
- **config/auth.php** - Session-based authentication helpers
- **api/** - RESTful API endpoints for all operations
- **create_users.php** - User database setup script

---

## How It Works

### 1. Authentication Flow
**File: `/backend/api/login.php`**

\`\`\`
User submits login form (username + password)
    ↓
Server queries MySQL users table
    ↓
password_verify() compares input password with stored hash
    ↓
If valid: Session created with user_id, username, role
    ↓
Redirect to role-specific dashboard (admin/professor/student)
\`\`\`

**Key Functions** (`auth.php`):
- `isLoggedIn()` - Checks if session exists
- `login()` - Creates session for user
- `requireLogin()` - Blocks API calls without authentication
- `requireRole()` - Blocks API calls from wrong role

### 2. Database Architecture

**Users Table**: Stores credentials and roles
\`\`\`
id, username, email, password_hash, role (admin/professor/student), first_name, last_name
\`\`\`

**Courses Table**: Academic courses
\`\`\`
id, course_name, course_code, professor_id, students_count, semester
\`\`\`

**Attendance Table**: Attendance records
\`\`\`
id, student_id, session_id, status (present/absent/excused), timestamp
\`\`\`

**Sessions Table**: Class sessions
\`\`\`
id, course_id, professor_id, session_date, start_time, end_time, status (open/closed)
\`\`\`

**Justifications Table**: Absence justifications
\`\`\`
id, student_id, session_id, reason, file_path, status (pending/approved/rejected)
\`\`\`

### 3. Role-Based Views

**ADMIN**
- Dashboard with statistics (total students, courses, sessions)
- Student management (view all students)
- Statistical reports
- API calls: `/api/courses.php`, `/api/students.php`, `/api/statistics.php`

**PROFESSOR**
- My Courses (enrolled courses only)
- Create/manage sessions
- Record attendance
- Justification approvals
- API calls: `/api/enrollments.php`, `/api/sessions.php`, `/api/attendance.php`, `/api/justifications.php`

**STUDENT**
- My Enrolled Courses
- View attendance records
- Submit justifications for absences
- API calls: `/api/enrollments.php`, `/api/attendance.php`, `/api/justifications.php`, `/api/upload_justification.php`

---

## PHP Backend Explanation

### Database Connection (`database.php`)
\`\`\`php
// Creates PDO connection to MySQL
// Uses prepared statements to prevent SQL injection
// Auto-converts errors to JSON for API responses
\`\`\`

### Authentication Flow (`auth.php`)
\`\`\`php
1. session_start() - Enable PHP sessions
2. login() - Store user data in $_SESSION
3. requireLogin() - Check if user is authenticated
4. requireRole() - Check if user has required role
5. logout() - Destroy session on logout
\`\`\`

### API Pattern (e.g., `login.php`)
\`\`\`php
1. Check request method (POST required)
2. Extract JSON data from request body
3. Validate input data
4. Query database with prepared statements
5. Hash password verification
6. Return JSON response
\`\`\`

### Key Security Practices
- **PDO Prepared Statements** - Prevents SQL injection
- **password_verify()** - Secure password checking
- **HTTP Status Codes** - 400 (bad request), 401 (unauthorized), 403 (forbidden), 500 (server error)
- **Error Logging** - Errors logged, generic messages returned to clients

---

## Frontend JavaScript Structure

### `mock-data.js`
Provides demo data when backend isn't available (testing mode).

### `common.js`
Shared utilities:
- `checkAuth()` - Verify user is logged in
- `logout()` - Clear session and redirect to login
- `showNotification()` - Display success/error messages

### Role-Specific Scripts
- `admin-home.js` - Load dashboard statistics
- `professor-home.js` - Load professor's courses
- `student-home.js` - Load enrolled courses
- `professor-attendance.js` - Attendance form handling

### API Call Pattern
\`\`\`javascript
fetch('/backend/api/endpoint.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
})
.then(response => response.json())
.then(data => /* Handle success or error */)
\`\`\`

---

## Design System

### Color Palette (Violet Theme)
- **Primary**: #6D28D9 (Deep Violet) - Buttons, headers, accents
- **Secondary**: #7C3AED (Medium Violet) - Hover states
- **Accent**: #A78BFA (Light Violet) - Badges, highlights
- **Success**: #10B981 (Green) - Present/Approved status
- **Error**: #DC2626 (Red) - Absent/Rejected status
- **Neutrals**: Grays for text and borders

### Component Styling
- **Cards**: 12px border-radius, subtle shadows, border-top accent
- **Buttons**: Gradient backgrounds, hover lift effect (-2px transform)
- **Inputs**: 8px border-radius, violet focus state
- **Tables**: Gradient headers, hover row highlighting
- **Sidebar**: Gradient background, smooth transitions

### Responsive Breakpoints
- **Mobile**: < 576px - Stack layout, full-width sidebar
- **Tablet**: 576px - 768px - Adjusted sidebar width
- **Desktop**: > 768px - Full layout

---

## API Endpoints Reference

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/login.php` | POST | User authentication |
| `/api/logout.php` | POST | Clear session |
| `/api/check_auth.php` | GET | Verify login status |
| `/api/courses.php` | GET | List courses (role-based) |
| `/api/students.php` | GET | List students (admin) |
| `/api/enrollments.php` | GET | Get course enrollments |
| `/api/sessions.php` | GET/POST | Manage class sessions |
| `/api/attendance.php` | GET/POST | Record attendance |
| `/api/justifications.php` | GET/POST | Handle absence justifications |
| `/api/statistics.php` | GET | Admin statistics |

---

## Quick Start

1. **Setup Database**
   - Create MySQL database: `attendance_system`
   - Run `/backend/create_users.php` to populate users and sample data

2. **Test Users**
   - Admin: `admin` / `password`
   - Professor: `prof1` / `password`
   - Student: `student1` / `password`

3. **Access Application**
   - Navigate to `/frontend/login.html`
   - Login with test credentials
   - Explore role-specific dashboards

---

## Troubleshooting

**Cannot Connect to Database**
- Check MySQL is running
- Verify credentials in `database.php`
- Check database name exists

**API Returns 500 Error**
- Check PHP error logs
- Verify database connection
- Check JSON request format

**Sessions Not Working**
- Clear browser cookies
- Verify session files writable
- Check PHP session.save_path setting

**Authentication Issues**
- Verify users exist in database
- Check password hashes are correct
- Clear browser cache and login again
