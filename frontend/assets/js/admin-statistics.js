$(document).ready(function() {
    loadStatistics();
    
    $('#toggleSidebar').on('click', function() {
        $('.sidebar').toggleClass('closed');
    });
});

let courseChart = null;
let trendsChart = null;
let justificationChart = null;

function loadStatistics() {
    const stats = MockData.getStatistics();
    renderCourseChart(stats.by_course);
    renderTrendsChart(stats.trends);
    renderJustificationChart(stats.justifications);
}

function renderCourseChart(courseData) {
    const ctx = document.getElementById('courseChart').getContext('2d');
    
    if (courseChart) {
        courseChart.destroy();
    }
    
    const labels = courseData.map(c => c.course_name);
    const presentData = courseData.map(c => c.present_count || 0);
    const totalData = courseData.map(c => c.total_records || 0);
    
    courseChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Present',
                data: presentData,
                backgroundColor: '#3B82F6',
                borderColor: '#1E3A8A',
                borderWidth: 1
            }, {
                label: 'Total Records',
                data: totalData,
                backgroundColor: '#60A5FA',
                borderColor: '#2563EB',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function renderTrendsChart(trendsData) {
    const ctx = document.getElementById('trendsChart').getContext('2d');
    
    if (trendsChart) {
        trendsChart.destroy();
    }
    
    // Generate sample trend data if empty
    const labels = trendsData.length > 0 ? trendsData.map(t => t.month) : ['Nov', 'Oct', 'Sep'];
    const presentData = trendsData.length > 0 ? trendsData.map(t => t.present_count || 0) : [15, 12, 10];
    
    trendsChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Present Count',
                data: presentData,
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderColor: '#1E3A8A',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function renderJustificationChart(justificationData) {
    const ctx = document.getElementById('justificationChart').getContext('2d');
    
    if (justificationChart) {
        justificationChart.destroy();
    }
    
    const labels = justificationData.map(j => j.status);
    const counts = justificationData.map(j => j.count);
    
    justificationChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: counts,
                backgroundColor: [
                    '#3B82F6',
                    '#10B981',
                    '#EF4444'
                ],
                borderColor: [
                    '#1E3A8A',
                    '#059669',
                    '#DC2626'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true
        }
    });
}
