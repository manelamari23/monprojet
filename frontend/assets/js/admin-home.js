$(document).ready(function() {
    loadDashboardStats();
    
    $('#toggleSidebar').on('click', function() {
        $('.sidebar').toggleClass('closed');
    });
});

function loadDashboardStats() {
    const stats = MockData.getStatistics();
    
    $('#totalStudents').text(stats.overall.total_students);
    $('#totalCourses').text(stats.overall.total_courses);
    $('#totalSessions').text(stats.overall.total_sessions);
    
    const pendingJust = stats.justifications.find(j => j.status === 'pending');
    $('#pendingJustifications').text(pendingJust ? pendingJust.count : 0);
}
