// Mock Data - Simulated Database
const MockData = {
    users: [
        { id: 1, username: 'admin', email: 'admin@univ-alger.dz', password: 'password', first_name: 'Admin', last_name: 'System', role: 'administrator', student_id: null },
        { id: 2, username: 'prof1', email: 'prof1@univ-alger.dz', password: 'password', first_name: 'Mohamed', last_name: 'Boutaba', role: 'professor', student_id: null },
        { id: 3, username: 'student1', email: 'student1@univ-alger.dz', password: 'password', first_name: 'Sara', last_name: 'Ahmed', role: 'student', student_id: 'ST001' },
        { id: 4, username: 'student2', email: 'student2@univ-alger.dz', password: 'password', first_name: 'Ali', last_name: 'Yacine', role: 'student', student_id: 'ST002' },
        { id: 5, username: 'student3', email: 'student3@univ-alger.dz', password: 'password', first_name: 'John', last_name: 'Bella', role: 'student', student_id: 'ST003' }
    ],
    
    courses: [
        { id: 1, course_code: 'CS101', course_name: 'Advanced Web Programming', professor_id: 2, group_count: 2 },
        { id: 2, course_code: 'CS102', course_name: 'Database Systems', professor_id: 2, group_count: 1 }
    ],
    
    groups: [
        { id: 1, group_name: 'Group A', course_id: 1, student_count: 3 },
        { id: 2, group_name: 'Group B', course_id: 1, student_count: 2 },
        { id: 3, group_name: 'Group A', course_id: 2, student_count: 3 }
    ],
    
    enrollments: [
        { id: 1, student_id: 3, group_id: 1 },
        { id: 2, student_id: 4, group_id: 1 },
        { id: 3, student_id: 5, group_id: 1 },
        { id: 4, student_id: 3, group_id: 3 }
    ],
    
    sessions: [
        { id: 1, session_name: 'Session 1 - Introduction', course_id: 1, group_id: 1, session_date: '2024-11-01', status: 'closed', created_by: 2, created_at: '2024-11-01', course_name: 'Advanced Web Programming', group_name: 'Group A' },
        { id: 2, session_name: 'Session 2 - HTML/CSS', course_id: 1, group_id: 1, session_date: '2024-11-08', status: 'closed', created_by: 2, created_at: '2024-11-08', course_name: 'Advanced Web Programming', group_name: 'Group A' },
        { id: 3, session_name: 'Session 3 - JavaScript', course_id: 1, group_id: 1, session_date: '2024-11-15', status: 'open', created_by: 2, created_at: '2024-11-15', course_name: 'Advanced Web Programming', group_name: 'Group A' }
    ],
    
    attendance: [
        { id: 1, session_id: 1, student_id: 3, is_present: true, participation: true, behavior_notes: null, first_name: 'Sara', last_name: 'Ahmed', student_id_display: 'ST001' },
        { id: 2, session_id: 1, student_id: 4, is_present: true, participation: false, behavior_notes: null, first_name: 'Ali', last_name: 'Yacine', student_id_display: 'ST002' },
        { id: 3, session_id: 1, student_id: 5, is_present: false, participation: false, behavior_notes: null, first_name: 'John', last_name: 'Bella', student_id_display: 'ST003' },
        { id: 4, session_id: 2, student_id: 3, is_present: true, participation: true, behavior_notes: null, first_name: 'Sara', last_name: 'Ahmed', student_id_display: 'ST001' },
        { id: 5, session_id: 2, student_id: 4, is_present: false, participation: false, behavior_notes: null, first_name: 'Ali', last_name: 'Yacine', student_id_display: 'ST002' },
        { id: 6, session_id: 2, student_id: 5, is_present: true, participation: false, behavior_notes: null, first_name: 'John', last_name: 'Bella', student_id_display: 'ST003' },
        { id: 7, session_id: 3, student_id: 3, is_present: false, participation: false, behavior_notes: null, first_name: 'Sara', last_name: 'Ahmed', student_id_display: 'ST001' },
        { id: 8, session_id: 3, student_id: 4, is_present: true, participation: true, behavior_notes: null, first_name: 'Ali', last_name: 'Yacine', student_id_display: 'ST002' },
        { id: 9, session_id: 3, student_id: 5, is_present: true, participation: false, behavior_notes: null, first_name: 'John', last_name: 'Bella', student_id_display: 'ST003' }
    ],
    
    justifications: [
        { id: 1, student_id: 3, session_id: 3, reason: 'Medical appointment', file_path: null, status: 'pending', created_at: '2024-11-15' }
    ],
    
    currentUser: null,
    
    // Helper functions
    getUserByCredentials: function(username, password) {
        return this.users.find(u => (u.username === username || u.email === username) && u.password === password);
    },
    
    getCoursesByRole: function(userId, role) {
        if (role === 'professor') {
            return this.courses.filter(c => c.professor_id === userId);
        } else if (role === 'student') {
            const studentEnrollments = this.enrollments.filter(e => e.student_id === userId);
            const groupIds = studentEnrollments.map(e => e.group_id);
            const studentGroups = this.groups.filter(g => groupIds.includes(g.id));
            const courseIds = [...new Set(studentGroups.map(g => g.course_id))];
            return this.courses.filter(c => courseIds.includes(c.id));
        }
        return this.courses;
    },
    
    getGroupsByCourse: function(courseId) {
        return this.groups.filter(g => g.course_id === courseId);
    },
    
    getSessionsByCourse: function(courseId, groupId = null) {
        let sessions = this.sessions.filter(s => s.course_id === courseId);
        if (groupId) {
            sessions = sessions.filter(s => s.group_id === groupId);
        }
        return sessions;
    },
    
    getAttendanceBySession: function(sessionId) {
        return this.attendance.filter(a => a.session_id === sessionId);
    },
    
    getAttendanceByStudent: function(studentId) {
        return this.attendance.filter(a => a.student_id === studentId);
    },
    
    updateAttendance: function(sessionId, studentId, isPresent, participation, notes) {
        const index = this.attendance.findIndex(a => a.session_id === sessionId && a.student_id === studentId);
        if (index >= 0) {
            this.attendance[index].is_present = isPresent;
            this.attendance[index].participation = participation;
            this.attendance[index].behavior_notes = notes;
        } else {
            const student = this.users.find(u => u.id === studentId);
            this.attendance.push({
                id: this.attendance.length + 1,
                session_id: sessionId,
                student_id: studentId,
                is_present: isPresent,
                participation: participation,
                behavior_notes: notes,
                first_name: student.first_name,
                last_name: student.last_name,
                student_id_display: student.student_id
            });
        }
    },
    
    createSession: function(sessionName, courseId, groupId, sessionDate) {
        const course = this.courses.find(c => c.id === courseId);
        const group = this.groups.find(g => g.id === groupId);
        const newSession = {
            id: this.sessions.length + 1,
            session_name: sessionName,
            course_id: courseId,
            group_id: groupId,
            session_date: sessionDate,
            status: 'open',
            created_by: this.currentUser.id,
            created_at: new Date().toISOString().split('T')[0],
            course_name: course.course_name,
            group_name: group.group_name
        };
        this.sessions.push(newSession);
        
        // Auto-create attendance records for all students in group
        const groupEnrollments = this.enrollments.filter(e => e.group_id === groupId);
        groupEnrollments.forEach(enrollment => {
            const student = this.users.find(u => u.id === enrollment.student_id);
            this.attendance.push({
                id: this.attendance.length + 1,
                session_id: newSession.id,
                student_id: enrollment.student_id,
                is_present: false,
                participation: false,
                behavior_notes: null,
                first_name: student.first_name,
                last_name: student.last_name,
                student_id_display: student.student_id
            });
        });
        
        return newSession;
    },
    
    updateSessionStatus: function(sessionId, status) {
        const session = this.sessions.find(s => s.id === sessionId);
        if (session) {
            session.status = status;
            if (status === 'closed') {
                session.closed_at = new Date().toISOString();
            } else {
                session.closed_at = null;
            }
        }
    },
    
    addJustification: function(sessionId, reason, filePath) {
        const newJustification = {
            id: this.justifications.length + 1,
            student_id: this.currentUser.id,
            session_id: sessionId,
            reason: reason,
            file_path: filePath,
            status: 'pending',
            created_at: new Date().toISOString()
        };
        this.justifications.push(newJustification);
        return newJustification;
    },
    
    getAllStudents: function() {
        return this.users.filter(u => u.role === 'student');
    },
    
    addStudent: function(studentData) {
        const newStudent = {
            id: this.users.length + 1,
            username: studentData.username,
            email: studentData.email,
            password: studentData.password || 'password',
            first_name: studentData.first_name,
            last_name: studentData.last_name,
            role: 'student',
            student_id: studentData.student_id || null
        };
        this.users.push(newStudent);
        return newStudent;
    },
    
    deleteStudent: function(studentId) {
        this.users = this.users.filter(u => u.id !== studentId || u.role !== 'student');
        this.enrollments = this.enrollments.filter(e => e.student_id !== studentId);
        this.attendance = this.attendance.filter(a => a.student_id !== studentId);
    },
    
    getStatistics: function() {
        return {
            overall: {
                total_students: this.users.filter(u => u.role === 'student').length,
                total_courses: this.courses.length,
                total_sessions: this.sessions.length,
                total_attendance_records: this.attendance.length
            },
            by_course: this.courses.map(course => {
                const courseSessions = this.sessions.filter(s => s.course_id === course.id);
                const courseAttendance = this.attendance.filter(a => 
                    courseSessions.some(s => s.id === a.session_id)
                );
                return {
                    course_name: course.course_name,
                    session_count: courseSessions.length,
                    student_count: new Set(courseAttendance.map(a => a.student_id)).size,
                    present_count: courseAttendance.filter(a => a.is_present).length,
                    total_records: courseAttendance.length
                };
            }),
            trends: [],
            justifications: [
                { status: 'pending', count: this.justifications.filter(j => j.status === 'pending').length },
                { status: 'approved', count: this.justifications.filter(j => j.status === 'approved').length },
                { status: 'rejected', count: this.justifications.filter(j => j.status === 'rejected').length }
            ]
        };
    }
};

// Save to localStorage for persistence
if (typeof(Storage) !== "undefined") {
    // Load from localStorage if available
    const saved = localStorage.getItem('mockData');
    if (saved) {
        Object.assign(MockData, JSON.parse(saved));
    }
    
    // Save function
    MockData.save = function() {
        localStorage.setItem('mockData', JSON.stringify({
            users: this.users,
            courses: this.courses,
            groups: this.groups,
            enrollments: this.enrollments,
            sessions: this.sessions,
            attendance: this.attendance,
            justifications: this.justifications
        }));
    };
}
