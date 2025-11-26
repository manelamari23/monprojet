$(document).ready(function() {
    const sessionId = parseInt(sessionStorage.getItem('currentSessionId'));
    
    if (!sessionId) {
        window.location.href = 'sessions.html';
        return;
    }
    
    loadSummary(sessionId);
    
    $('#toggleSidebar').on('click', function() {
        $('.sidebar').toggleClass('closed');
    });
});

function loadSummary(sessionId) {
    const records = MockData.getAttendanceBySession(sessionId);
    
    if (records.length === 0) {
        $('#summaryTableBody').html('<tr><td colspan="7" class="empty-state">No attendance records found.</td></tr>');
        return;
    }
    
    let totalStudents = records.length;
    let presentCount = 0;
    let absentCount = 0;
    let participationCount = 0;
    
    let html = '';
    records.forEach(function(record) {
        const isPresent = record.is_present === true || record.is_present == 1;
        const participation = record.participation === true || record.participation == 1;
        
        if (isPresent) presentCount++;
        else absentCount++;
        if (participation) participationCount++;
        
        const statusClass = isPresent ? 'status-present' : 'status-absent';
        const statusText = isPresent ? 'Present' : 'Absent';
        
        html += `
            <tr class="${statusClass}">
                <td>${record.student_id_display || 'N/A'}</td>
                <td>${escapeHtml(record.last_name)}</td>
                <td>${escapeHtml(record.first_name)}</td>
                <td>${isPresent ? '✓' : ''}</td>
                <td>${!isPresent ? '✗' : ''}</td>
                <td>${participation ? '⭐' : ''}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            </tr>
        `;
    });
    
    $('#summaryTableBody').html(html);
    
    // Display statistics
    const statsHtml = `
        <div class="stat-card">
            <h3>Total Students</h3>
            <p class="stat-number">${totalStudents}</p>
        </div>
        <div class="stat-card">
            <h3>Present</h3>
            <p class="stat-number">${presentCount}</p>
        </div>
        <div class="stat-card">
            <h3>Absent</h3>
            <p class="stat-number">${absentCount}</p>
        </div>
        <div class="stat-card">
            <h3>Participation</h3>
            <p class="stat-number">${participationCount}</p>
        </div>
    `;
    $('#summaryStats').html(statsHtml);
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
