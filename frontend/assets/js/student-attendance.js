$(document).ready(function() {
    const courseId = parseInt(sessionStorage.getItem('currentCourseId'));
    const courseName = sessionStorage.getItem('currentCourseName');
    
    if (!courseId) {
        window.location.href = 'home.html';
        return;
    }
    
    $('#courseTitle').text(courseName + ' - My Attendance');
    
    loadAttendance(courseId);
    loadJustifications();
    
    $('.close').on('click', function() {
        $('#justificationModal').hide();
    });
    
    $(window).on('click', function(e) {
        if ($(e.target).is('.modal')) {
            $('.modal').hide();
        }
    });
    
    $('#justificationForm').on('submit', function(e) {
        e.preventDefault();
        submitJustification();
    });
    
    $('#toggleSidebar').on('click', function() {
        $('.sidebar').toggleClass('closed');
    });
});

function loadAttendance(courseId) {
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    const sessions = MockData.getSessionsByCourse(courseId);
    
    if (sessions.length === 0) {
        $('#sessionsList').html('<div class="empty-state">No attendance sessions found for this course.</div>');
        return;
    }
    
    let totalSessions = sessions.length;
    let presentCount = 0;
    let absentCount = 0;
    let participationCount = 0;
    
    let html = '';
    sessions.forEach(function(session) {
        const attendance = MockData.attendance.find(a => 
            a.session_id === session.id && a.student_id === currentUser.id
        );
        
        if (attendance) {
            const isPresent = attendance.is_present === true || attendance.is_present == 1;
            const participation = attendance.participation === true || attendance.participation == 1;
            
            if (isPresent) presentCount++;
            else absentCount++;
            if (participation) participationCount++;
            
            const statusClass = isPresent ? 'status-present' : 'status-absent';
            const statusText = isPresent ? 'Present' : 'Absent';
            const canJustify = !isPresent && session.status === 'closed';
            
            html += `
                <div class="session-card">
                    <div class="session-header">
                        <h3>${escapeHtml(session.session_name)}</h3>
                        <span class="status-badge ${statusClass}">${statusText}</span>
                    </div>
                    <div class="session-info">
                        <p><strong>Date:</strong> ${formatDate(session.session_date)}</p>
                        <p><strong>Group:</strong> ${escapeHtml(session.group_name)}</p>
                        <p><strong>Participation:</strong> ${participation ? '⭐ Yes' : 'No'}</p>
                    </div>
                    ${canJustify ? `
                        <div class="session-actions">
                            <button class="btn btn-primary" onclick="openJustificationModal(${session.id})">Submit Justification</button>
                        </div>
                    ` : ''}
                </div>
            `;
        } else {
            absentCount++;
            html += `
                <div class="session-card">
                    <div class="session-header">
                        <h3>${escapeHtml(session.session_name)}</h3>
                        <span class="status-badge status-absent">Not Marked</span>
                    </div>
                    <div class="session-info">
                        <p><strong>Date:</strong> ${formatDate(session.session_date)}</p>
                        <p><strong>Group:</strong> ${escapeHtml(session.group_name)}</p>
                    </div>
                </div>
            `;
        }
    });
    
    updateStats(presentCount, absentCount, participationCount, totalSessions);
    $('#sessionsList').html(html);
}

function updateStats(present, absent, participation, total) {
    const presentPercent = total > 0 ? Math.round((present / total) * 100) : 0;
    const statsHtml = `
        <div class="stat-card">
            <h3>Total Sessions</h3>
            <p class="stat-number">${total}</p>
        </div>
        <div class="stat-card">
            <h3>Present</h3>
            <p class="stat-number">${present} (${presentPercent}%)</p>
        </div>
        <div class="stat-card">
            <h3>Absent</h3>
            <p class="stat-number">${absent}</p>
        </div>
        <div class="stat-card">
            <h3>Participation</h3>
            <p class="stat-number">${participation}</p>
        </div>
    `;
    $('#attendanceStats').html(statsHtml);
}

function loadJustifications() {
    // Justifications are loaded as needed
}

function openJustificationModal(sessionId) {
    $('#justificationSessionId').val(sessionId);
    $('#justificationForm')[0].reset();
    $('#justificationModal').show();
}

function submitJustification() {
    const sessionId = parseInt($('#justificationSessionId').val());
    const reason = $('#justificationReason').val();
    const fileInput = $('#justificationFile')[0];
    
    if (!reason.trim()) {
        showNotification('Please provide a reason for your absence', 'error');
        return;
    }
    
    const filePath = fileInput.files.length > 0 ? 'uploads/' + fileInput.files[0].name : null;
    MockData.addJustification(sessionId, reason, filePath);
    if (MockData.save) MockData.save();
    
    showNotification('Justification submitted successfully');
    $('#justificationModal').hide();
    $('#justificationForm')[0].reset();
}

function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return String(text).replace(/[&<>"']/g, m => map[m]);
}
