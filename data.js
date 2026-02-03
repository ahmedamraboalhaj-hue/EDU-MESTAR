/**
 * EduMaster Data Storage File
 * This file serves as a permanent backup for your system data.
 * Even if the browser clears its cache, you can restore your data from here.
 */

window.edu_initial_data = {
    students: [
        { id: 999, name: 'طالب تجريبي (تأكيد الحفظ)', phone: '01000000000', grade: 1, groupId: 1, qrCode: 'TEST999', points: 100, joinDate: new Date().toISOString() }
    ],
    attendance: [],
    exams: [],
    scores: [],
    expenses: [],
    handouts: [],
    studentHandouts: [],
    materials: [],
    quizzes: [],
    rewards: [],
    payments: [],
    waQueue: [],
    groups: [
        { id: 1, name: 'المجموعة التجريبية', time: '10:00 AM', grade: 1 }
    ],

    // System Settings
    gradesList: [
        { id: 1, name: 'الصف الأول الثانوي', icon: 'fa-book-reader' },
        { id: 2, name: 'الصف الثاني الثانوي', icon: 'fa-flask' },
        { id: 3, name: 'الصف الثالث الثانوي', icon: 'fa-graduation-cap' }
    ]
};
