$(document).ready(function() {
    const courseId = parseInt(sessionStorage.getItem('currentCourseId'));
    const courseName = sessionStorage.getItem('currentCourseName');
    
    if (!courseId) {
        window.location.href = 'home.html';
        return;
    }
    
    $('#courseTitle').text(courseName + ' - Sessions');
    
    loadGroups(courseId);
    loadSessions(courseId);
    
    $('#groupFilter').on('change', function() {
        loadSessions(courseId, $(this).val() ? parseInt($(this).val()) : null);
    });
    
    $('#createSessionBtn').on('click', function() {
        $('#createSessionModal').show();
        loadGroupsForModal(courseId);
    });
    
    $('.close').on('click', function() {
        $('#createSessionModal').hide();
    });
    
    $(window).on('click', function(e) {
        if ($(e.target).is('.modal')) {
            $('.modal').hide();
        }
    });
    
    $('#createSessionForm').on('submit', function(e) {
        e.preventDefault();
        createSession(courseId);
    });
    
    $('#toggleSidebar').on('click', function() {
        $('.sidebar').toggleClass('closed');
    });
});

function loadGroups(courseId) {
    const groups = MockData.getGroupsByCourse(courseId);
    let html = '<option value="">All Groups</option>';
    groups.forEach(function(group) {
        html += `<option value="${group.id}">${group.group_name}</option>`;
    });
    $('#groupFilter').html(html);
}

function loadGroupsForModal(courseId) {
    const groups = MockData.getGroupsByCourse(courseId);
    let html = '<option value="">Select Group</option>';
    groups.forEach(function(group) {
        html += `<option value="${group.id}">${group.group_name}</option>`;
    });
    $('#sessionGroup').html(html);
}

function loadSessions(courseId, groupId = null) {
    const sessions = MockData.getSessionsByCourse(courseId, groupId);
    
    if (sessions.length === 0) {
        $('#sessionsList').html('<div class="empty-state">No sessions found. Create a new session to get started.</div>');
        return;
    }
    
    let html = '';
    sessions.forEach(function(session) {
        const statusClass = session.status === 'open' ? 'status-open' : 'status-closed';
        html += `
            <div class="session-card">
                <div class="session-header">
                    <h3>${escapeHtml(session.session_name)}</h3>
                    <span class="status-badge ${statusClass}">${session.status}</span>
                </div>
                <div class="session-info">
                    <p><strong>Group:</strong> ${escapeHtml(session.group_name)}</p>
                    <p><strong>Date:</strong> ${formatDate(session.session_date)}</p>
                    <p><strong>Created:</strong> ${formatDate(session.created_at)}</p>
                </div>
                <div class="session-actions">
                    ${session.status === 'open' 
                        ? `<button class="btn btn-primary" onclick="openSession(${session.id})">Mark Attendance</button>
                           <button class="btn btn-secondary" onclick="closeSession(${session.id})">Close Session</button>`
                        : `<button class="btn btn-primary" onclick="viewSummary(${session.id})">View Summary</button>
                           <button class="btn btn-secondary" onclick="openSession(${session.id})">Reopen</button>`
                    }
                </div>
            </div>
        `;
    });
    $('#sessionsList').html(html);
}

function createSession(courseId) {
    const sessionName = $('#sessionName').val();
    const groupId = parseInt($('#sessionGroup').val());
    const sessionDate = $('#sessionDate').val();
    
    if (!sessionName || !groupId || !sessionDate) {
        showNotification('Please fill all fields', 'error');
        return;
    }
    
    const newSession = MockData.createSession(sessionName, courseId, groupId, sessionDate);
    if (MockData.save) MockData.save();
    
    showNotification('Session created successfully');
    $('#createSessionModal').hide();
    $('#createSessionForm')[0].reset();
    loadSessions(courseId);
}

function openSession(sessionId) {
    sessionStorage.setItem('currentSessionId', sessionId);
    window.location.href = 'session-attendance.html';
}

function closeSession(sessionId) {
    if (!confirm('Are you sure you want to close this session? You can reopen it later.')) {
        return;
    }
    
    MockData.updateSessionStatus(sessionId, 'closed');
    if (MockData.save) MockData.save();
    
    showNotification('Session closed successfully');
    const courseId = parseInt(sessionStorage.getItem('currentCourseId'));
    loadSessions(courseId);
}

function viewSummary(sessionId) {
    sessionStorage.setItem('currentSessionId', sessionId);
    window.location.href = 'attendance-summary.html';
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
