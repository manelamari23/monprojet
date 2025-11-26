$(document).ready(function() {
    // Load mock data
    if (typeof MockData === 'undefined') {
        console.error('MockData not loaded. Make sure mock-data.js is included before login.js');
    }
    
    // Check if already logged in (from sessionStorage)
    const currentUser = sessionStorage.getItem('currentUser');
    if (currentUser) {
        const user = JSON.parse(currentUser);
        MockData.currentUser = user;
        redirectToDashboard(user.role);
        return;
    }

    $('#loginForm').on('submit', function(e) {
        e.preventDefault();
        
        const username = $('#username').val().trim();
        const password = $('#password').val();
        
        if (!username || !password) {
            showError('Please enter both username and password');
            return;
        }
        
        // Mock login - check credentials
        const user = MockData.getUserByCredentials(username, password);
        
        if (user) {
            // Store user in sessionStorage
            const userData = {
                id: user.id,
                username: user.username,
                email: user.email,
                first_name: user.first_name,
                last_name: user.last_name,
                role: user.role,
                student_id: user.student_id
            };
            MockData.currentUser = userData;
            sessionStorage.setItem('currentUser', JSON.stringify(userData));
            redirectToDashboard(user.role);
        } else {
            showError('Invalid credentials. Try: admin/password, prof1/password, or student1/password');
        }
    });
    
    function showError(message) {
        $('#loginError').text(message).show();
        setTimeout(function() {
            $('#loginError').fadeOut();
        }, 5000);
    }
    
    function redirectToDashboard(role) {
        switch(role) {
            case 'professor':
                window.location.href = 'professor/home.html';
                break;
            case 'student':
                window.location.href = 'student/home.html';
                break;
            case 'administrator':
                window.location.href = 'admin/home.html';
                break;
            default:
                showError('Unknown user role');
        }
    }
});
