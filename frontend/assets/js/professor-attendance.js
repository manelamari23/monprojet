$(document).ready(function() {
    const sessionId = parseInt(sessionStorage.getItem('currentSessionId'));
    
    if (!sessionId) {
        window.location.href = 'sessions.html';
        return;
    }
    
    loadSessionInfo(sessionId);
    loadAttendance(sessionId);
    
    $('#saveAttendanceBtn').on('click', function() {
        saveAttendance(sessionId);
    });
    
    $('#toggleSidebar').on('click', function() {
        $('.sidebar').toggleClass('closed');
    });
    
    // Prevent participation if not present
    $(document).on('change', '.attendance-present', function() {
        const row = $(this).closest('tr');
        const participationCheck = row.find('.attendance-participation');
        if (!$(this).is(':checked')) {
            participationCheck.prop('checked', false);
        }
    });
    
    $(document).on('change', '.attendance-participation', function() {
        const row = $(this).closest('tr');
        const presentCheck = row.find('.attendance-present');
        if (!presentCheck.is(':checked')) {
            $(this).prop('checked', false);
            showNotification('Student must be present to participate', 'error');
        }
    });
});

function loadSessionInfo(sessionId) {
    const session = MockData.sessions.find(s => s.id === sessionId);
    if (session) {
        $('#sessionTitle').text('Mark Attendance - ' + session.session_name);
    }
}

function loadAttendance(sessionId) {
    const records = MockData.getAttendanceBySession(sessionId);
    
    if (records.length === 0) {
        $('#attendanceTableBody').html('<tr><td colspan="6" class="empty-state">No students enrolled in this session.</td></tr>');
        return;
    }
    
    let html = '';
    records.forEach(function(record) {
        html += `
            <tr data-student-id="${record.student_id}">
                <td>${record.student_id_display || 'N/A'}</td>
                <td>${escapeHtml(record.last_name)}</td>
                <td>${escapeHtml(record.first_name)}</td>
                <td>
                    <input type="checkbox" class="attendance-present" 
                           ${record.is_present ? 'checked' : ''} 
                           data-student-id="${record.student_id}">
                </td>
                <td>
                    <input type="checkbox" class="attendance-participation" 
                           ${record.participation ? 'checked' : ''} 
                           data-student-id="${record.student_id}">
                </td>
                <td>
                    <input type="text" class="attendance-notes" 
                           value="${escapeHtml(record.behavior_notes || '')}" 
                           placeholder="Optional notes"
                           data-student-id="${record.student_id}">
                </td>
            </tr>
        `;
    });
    $('#attendanceTableBody').html(html);
}

function saveAttendance(sessionId) {
    const records = [];
    
    $('#attendanceTableBody tr').each(function() {
        const studentId = parseInt($(this).data('student-id'));
        const isPresent = $(this).find('.attendance-present').is(':checked');
        const participation = $(this).find('.attendance-participation').is(':checked');
        const notes = $(this).find('.attendance-notes').val() || null;
        
        MockData.updateAttendance(sessionId, studentId, isPresent, participation, notes);
    });
    
    if (MockData.save) MockData.save();
    showNotification('Attendance saved successfully');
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
