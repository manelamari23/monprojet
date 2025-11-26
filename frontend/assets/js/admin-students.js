$(document).ready(function() {
    loadStudents();
    
    $('#toggleSidebar').on('click', function() {
        $('.sidebar').toggleClass('closed');
    });
    
    $('#addStudentBtn').on('click', function() {
        $('#addStudentModal').show();
    });
    
    $('#importBtn').on('click', function() {
        $('#importModal').show();
    });
    
    $('.close').on('click', function() {
        $('.modal').hide();
    });
    
    $(window).on('click', function(e) {
        if ($(e.target).is('.modal')) {
            $('.modal').hide();
        }
    });
    
    $('#addStudentForm').on('submit', function(e) {
        e.preventDefault();
        addStudent();
    });
    
    $('#importForm').on('submit', function(e) {
        e.preventDefault();
        importStudents();
    });
    
    $('#exportBtn').on('click', function() {
        exportStudents();
    });
});

function loadStudents() {
    const students = MockData.getAllStudents();
    
    if (students.length === 0) {
        $('#studentsTableBody').html('<tr><td colspan="6" class="empty-state">No students found.</td></tr>');
        return;
    }
    
    let html = '';
    students.forEach(function(student) {
        html += `
            <tr>
                <td>${escapeHtml(student.student_id || 'N/A')}</td>
                <td>${escapeHtml(student.first_name)}</td>
                <td>${escapeHtml(student.last_name)}</td>
                <td>${escapeHtml(student.email)}</td>
                <td>${escapeHtml(student.username)}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="deleteStudent(${student.id})">Delete</button>
                </td>
            </tr>
        `;
    });
    $('#studentsTableBody').html(html);
}

function addStudent() {
    const studentData = {
        student_id: $('#studentId').val(),
        first_name: $('#firstName').val(),
        last_name: $('#lastName').val(),
        email: $('#email').val(),
        username: $('#username').val(),
        password: $('#password').val() || 'password'
    };
    
    MockData.addStudent(studentData);
    if (MockData.save) MockData.save();
    
    showNotification('Student added successfully');
    $('#addStudentModal').hide();
    $('#addStudentForm')[0].reset();
    loadStudents();
}

function deleteStudent(studentId) {
    if (!confirm('Are you sure you want to delete this student?')) {
        return;
    }
    
    MockData.deleteStudent(studentId);
    if (MockData.save) MockData.save();
    
    showNotification('Student deleted successfully');
    loadStudents();
}

function importStudents() {
    showNotification('Excel import is not available in frontend-only mode. Please add students manually.', 'error');
    $('#importModal').hide();
}

function exportStudents() {
    const students = MockData.getAllStudents();
    const data = students.map(function(s) {
        return {
            'Student ID': s.student_id || '',
            'First Name': s.first_name,
            'Last Name': s.last_name,
            'Email': s.email,
            'Username': s.username
        };
    });
    
    // Simple CSV export
    let csv = 'Student ID,First Name,Last Name,Email,Username\n';
    data.forEach(function(row) {
        csv += `"${row['Student ID']}","${row['First Name']}","${row['Last Name']}","${row['Email']}","${row['Username']}"\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students_export.csv';
    a.click();
    window.URL.revokeObjectURL(url);
    
    showNotification('Students exported successfully');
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
