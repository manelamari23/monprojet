// Common JavaScript functions for all pages

$(document).ready(function() {
    // Check authentication on page load
    checkAuth();
    
    // Logout functionality
    $(document).on('click', '#logoutBtn', function() {
        sessionStorage.removeItem('currentUser');
        if (typeof MockData !== 'undefined') {
            MockData.currentUser = null;
        }
        window.location.href = '../login.html';
    });
});

function checkAuth() {
    const currentUser = sessionStorage.getItem('currentUser');
    if (!currentUser) {
        window.location.href = '../login.html';
        return;
    }
    
    const user = JSON.parse(currentUser);
    if (typeof MockData !== 'undefined') {
        MockData.currentUser = user;
    }
    
    // Update user info in header if element exists
    if ($('#userInfo').length) {
        $('#userInfo').text(user.username);
    }
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function showNotification(message, type = 'success') {
    const notification = $('<div class="notification notification-' + type + '">' + message + '</div>');
    $('body').append(notification);
    notification.fadeIn();
    setTimeout(function() {
        notification.fadeOut(function() {
            $(this).remove();
        });
    }, 3000);
}

function handleApiError(xhr) {
    // This function is kept for compatibility but not used in frontend-only mode
    const error = xhr?.responseJSON?.error || 'An error occurred. Please try again.';
    showNotification(error, 'error');
}
