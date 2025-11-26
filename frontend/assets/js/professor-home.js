$(document).ready(function() {
    loadCourses();
    
    $('#toggleSidebar').on('click', function() {
        $('.sidebar').toggleClass('closed');
    });
});

function loadCourses() {
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    if (!currentUser) {
        window.location.href = '../login.html';
        return;
    }
    
    const courses = MockData.getCoursesByRole(currentUser.id, currentUser.role);
    
    if (courses.length === 0) {
        $('#coursesGrid').html('<div class="empty-state">No courses found. Please contact an administrator.</div>');
        return;
    }
    
    let html = '';
    courses.forEach(function(course) {
        html += `
            <div class="course-card">
                <div class="course-header">
                    <h3>${course.course_name}</h3>
                    <span class="course-code">${course.course_code}</span>
                </div>
                <div class="course-info">
                    <p><strong>Groups:</strong> ${course.group_count || 0}</p>
                </div>
                <div class="course-actions">
                    <button class="btn btn-primary" onclick="viewCourse(${course.id}, '${escapeHtml(course.course_name)}')">View Sessions</button>
                </div>
            </div>
        `;
    });
    $('#coursesGrid').html(html);
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

function viewCourse(courseId, courseName) {
    sessionStorage.setItem('currentCourseId', courseId);
    sessionStorage.setItem('currentCourseName', courseName);
    window.location.href = 'sessions.html';
}
