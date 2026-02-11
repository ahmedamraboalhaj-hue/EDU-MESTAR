/**
 * الأمين في اللغة العربية v2.0 - Core Intelligence Engine
 * Specialized for Mr. Mohamed's Education Center
 */

// --- Database & Persistence ---
let currentGrade = localStorage.getItem('edu_active_grade') || null;
let currentGroupId = localStorage.getItem('edu_active_group') || null;

const db = {
    students: [],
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
    groups: [],
    settings: {
        isMonthlyActive: false,
        monthlyFee: 0,
        monthlyCollected: 0,
        activeCycle: null
    },

    load() {
        const raw = localStorage.getItem('edu_master_db');
        const master = raw ? JSON.parse(raw) : {};
        const tables = ['students', 'attendance', 'exams', 'scores', 'expenses', 'handouts', 'studentHandouts', 'materials', 'quizzes', 'rewards', 'payments', 'waQueue', 'groups', 'cycles', 'absenceSessions'];

        tables.forEach(table => {
            const initial = (window.edu_initial_data && window.edu_initial_data[table]) ? window.edu_initial_data[table] : [];
            this[table] = master[table] || initial || [];
            if (typeof this[table] === 'string') {
                try { this[table] = JSON.parse(this[table]); } catch (e) { }
            }
        });

        // Handle settings as a special object, not an array
        if (master.settings && !Array.isArray(master.settings)) {
            this.settings = { ...this.settings, ...master.settings };
        }
        if (!this.cycles) this.cycles = [];

        currentGrade = localStorage.getItem('edu_active_grade') || null;
        currentGroupId = localStorage.getItem('edu_active_group') || null;
    },

    save() {
        const snapshot = {};
        const tables = ['students', 'attendance', 'exams', 'scores', 'expenses', 'handouts', 'studentHandouts', 'materials', 'quizzes', 'rewards', 'payments', 'waQueue', 'groups', 'settings', 'cycles', 'absenceSessions'];
        tables.forEach(table => snapshot[table] = this[table]);
        localStorage.setItem('edu_master_db', JSON.stringify(snapshot));
        if (currentGrade) localStorage.setItem('edu_active_grade', currentGrade);
        if (currentGroupId) localStorage.setItem('edu_active_group', currentGroupId);

        // Auto-Sync to local file if directory is linked
        if (typeof updateDataInFile === 'function') updateDataInFile();
    }
};

// --- AUTOMATIC FILE SYSTEM SYNC (For Local Portability) ---
let directoryHandle = null;
let examScanner = null;

async function updateDataInFile() {
    if (!directoryHandle) return;
    try {
        const fileHandle = await directoryHandle.getFileHandle('edumaster_data.json', { create: true });
        const writable = await fileHandle.createWritable();

        const snapshot = {};
        const tables = ['students', 'attendance', 'exams', 'scores', 'expenses', 'handouts', 'studentHandouts', 'materials', 'quizzes', 'rewards', 'payments', 'waQueue', 'groups', 'settings'];
        tables.forEach(t => snapshot[t] = db[t]);

        await writable.write(JSON.stringify(snapshot, null, 2));
        await writable.close();

        const status = document.getElementById('sync-status');
        const indicator = document.getElementById('sync-indicator');
        if (status) status.innerText = 'متصل - تم الحفظ تلقائياً';
        if (indicator) indicator.style.background = '#22c55e';
    } catch (err) {
        console.error('Auto-save failed', err);
        const status = document.getElementById('sync-status');
        const indicator = document.getElementById('sync-indicator');
        if (status) status.innerText = 'خطأ في الحفظ!';
        if (indicator) indicator.style.background = '#ef4444';
    }
}

async function loadDataFromFile() {
    if (!directoryHandle) return;
    try {
        const fileHandle = await directoryHandle.getFileHandle('edumaster_data.json');
        const file = await fileHandle.getFile();
        const contents = await file.text();
        if (contents) {
            const master = JSON.parse(contents);
            const tables = ['students', 'attendance', 'exams', 'scores', 'expenses', 'handouts', 'studentHandouts', 'materials', 'quizzes', 'rewards', 'payments', 'waQueue', 'groups', 'settings', 'currentSessionAttendance'];
            tables.forEach(table => {
                if (master[table]) db[table] = master[table];
            });
            // Overwrite localStorage with fresh file data
            const snapshot = {};
            tables.forEach(t => snapshot[t] = db[t]);
            localStorage.setItem('edu_master_db', JSON.stringify(snapshot));

            // Sync the global variable with the loaded data
            if (db.currentSessionAttendance) currentSessionAttendance = db.currentSessionAttendance;

            if (typeof renderStudents === 'function') renderStudents();
            if (typeof showNotification === 'function') showNotification('✅ تم مزامنة البيانات من الملف بنجاح');

            const status = document.getElementById('sync-status');
            const indicator = document.getElementById('sync-indicator');
            const btn = document.getElementById('link-folder-btn');

            if (status) status.innerText = 'متصل - تم التحميل';
            if (indicator) indicator.style.background = '#22c55e';
            if (btn) {
                btn.style.background = '#dcfce7';
                btn.querySelector('span').innerText = 'المجلد مربوط ✅';
            }
        }
    } catch (err) {
        console.log('No existing data file found.');
    }
}

// Initialize from external file if localStorage is empty
const initialData = window.edu_initial_data || {};

let gradesList = JSON.parse(localStorage.getItem('edu_grades_list')) || initialData.gradesList || [
    { id: 101, name: 'الأول الابتدائي', icon: 'fa-child' },
    { id: 102, name: 'الثاني الابتدائي', icon: 'fa-child' },
    { id: 103, name: 'الثالث الابتدائي', icon: 'fa-child' },
    { id: 104, name: 'الرابع الابتدائي', icon: 'fa-book-open' },
    { id: 105, name: 'الخامس الابتدائي', icon: 'fa-book-open' },
    { id: 106, name: 'السادس الابتدائي', icon: 'fa-book-open' },
    { id: 201, name: 'الأول الإعدادي', icon: 'fa-user-graduate' },
    { id: 202, name: 'الثاني الإعدادي', icon: 'fa-user-graduate' },
    { id: 203, name: 'الثالث الإعدادي', icon: 'fa-user-graduate' },
    { id: 301, name: 'الأول الثانوي', icon: 'fa-university' },
    { id: 302, name: 'الثاني الثانوي', icon: 'fa-flask' },
    { id: 303, name: 'الثالث الثانوي', icon: 'fa-graduation-cap' }
];

let appZoom = parseFloat(localStorage.getItem('app_zoom')) || 1.0;

function applyZoom() {
    document.body.style.zoom = appZoom;
    const zoomVal = document.getElementById('zoom-value');
    if (zoomVal) zoomVal.innerText = `${Math.round(appZoom * 100)}%`;
}

function changeAppZoom(delta) {
    appZoom = Math.min(1.5, Math.max(0.7, appZoom + delta));
    localStorage.setItem('app_zoom', appZoom);
    applyZoom();
}

function resetAppZoom() {
    appZoom = 1.0;
    localStorage.setItem('app_zoom', appZoom);
    applyZoom();
}

// Check if we need to hydrate the db from data.js (if localStorage is empty)
if (!localStorage.getItem('edu_grades_list') && window.edu_initial_data) {
    Object.keys(window.edu_initial_data).forEach(key => {
        if (key !== 'gradesList') {
            const prefix = `g1_`; // Default to first grade for initial hydration
            // This is a simplified logic; in a real app, we'd handle multi-grade hydration
        }
    });
}

function saveGradesList() {
    localStorage.setItem('edu_grades_list', JSON.stringify(gradesList));
}

// --- Grade Management ---
function syncUIWithContext() {
    const gradeObj = gradesList.find(g => String(g.id) === String(currentGrade));
    const groupObj = db.groups.find(g => String(g.id) === String(currentGroupId));

    const label = gradeObj ? gradeObj.name : 'الصف الدراسي';
    const groupLabel = groupObj ? ` - ${groupObj.name}` : '';

    const badge = document.getElementById('current-grade-badge');
    if (badge) badge.innerText = label + groupLabel;

    const headerGradeLabel = document.getElementById('grade-label');
    if (headerGradeLabel) headerGradeLabel.innerText = label;

    const selGradeTitle = document.getElementById('selected-grade-title');
    if (selGradeTitle) selGradeTitle.innerText = label;
}

function selectGrade(gradeId) {
    const sid = String(gradeId);
    localStorage.setItem('edu_active_grade', sid);
    currentGrade = sid;
    db.load();

    syncUIWithContext();

    // Close any previous overlays
    document.getElementById('grade-selection-overlay').style.display = 'none';

    // Instead of the blue group selection, use the Portal's modern group selection
    enterPortalMode();
    showPortalStep('group', sid);
}

function renderGroupSelection(gradeId) {
    const container = document.getElementById('group-selection-container');
    const overlay = document.getElementById('group-selection-overlay');
    if (!container || !overlay) return;

    overlay.style.display = 'flex';

    // Ensure we use string comparison for grade IDs
    const gradeGroups = db.groups.filter(g => String(g.grade) === String(gradeId));

    let html = `
        <div class="grade-card-modern fade-in" onclick="toggleModal('group-modal', true)" style="--accent-color: var(--primary); background: rgba(255,255,255,0.05); border: 2px dashed rgba(255,255,255,0.2);">
            <div class="card-icon-modern" style="background: rgba(255,255,255,0.1);"><i class="fas fa-plus"></i></div>
            <h2>مجموعة جديدة</h2>
            <p>تعريف كود وموعد حصة جديد</p>
            <div class="card-stats-modern">اضغط للإضافة</div>
        </div>
    `;

    html += gradeGroups.map((group, idx) => `
        <div class="grade-card-modern fade-in" onclick="enterGroup('${group.id}')" style="--accent-color: hsl(${200 + idx * 40}, 70%, 50%); animation-delay: ${idx * 0.1}s">
            <div class="card-icon-modern"><i class="fas fa-users"></i></div>
            <h2>${group.name}</h2>
            <p>الموعد: ${group.time}</p>
            <div class="card-stats-modern">${db.students.filter(s => String(s.groupId) === String(group.id)).length} طالب مقيد</div>
        </div>
    `).join('');

    container.innerHTML = html;
}

function enterGroup(groupId) {
    localStorage.setItem('edu_active_group', groupId);
    currentGroupId = groupId;

    syncUIWithContext();

    document.getElementById('grade-selection-overlay').style.display = 'none';
    document.getElementById('group-selection-overlay').style.display = 'none';

    showSection('dashboard');
    const groupObj = db.groups.find(g => g.id == groupId);
    const label = (gradesList.find(g => g.id == currentGrade) || {}).name || '';
    showNotification(`تم الدخول إلى: ${label} (${groupObj ? groupObj.name : ''})`);

    // Initial data refresh for the selected context
    updateDashboardStats();
}

function showGradeSelection() {
    enterPortalMode();
}

function renderGradesList() {
    const container = document.getElementById('grades-container');
    if (!container) return;

    let html = `
        <div class="grade-card-modern fade-in" onclick="toggleModal('add-grade-modal', true)" style="--accent-color: var(--primary); border: 2px dashed rgba(255,255,255,0.2); background: rgba(255,255,255,0.05);">
            <div class="card-icon-modern" style="background: rgba(255,255,255,0.1);"><i class="fas fa-plus"></i></div>
            <h2>إضافة سنة جديدة</h2>
            <p>قم بتعريف مرحلة دراسية مخصصة</p>
            <div class="card-stats-modern">اضغط للإضافة</div>
        </div>
    `;

    html += gradesList.map((g, idx) => `
        <div class="grade-card-modern fade-in" onclick="selectGrade(${g.id})" style="--accent-color: hsl(${idx * 137.5}, 70%, 60%); border: 1px solid rgba(255,255,255,0.1); animation-delay: ${idx * 0.1}s">
            <div class="card-icon-modern"><i class="fas ${g.icon || 'fa-graduation-cap'}"></i></div>
            <h2>${g.name}</h2>
            <p>إدارة بيانات مستقلة لـ ${g.name}</p>
            <div class="card-stats-modern">اضغط للدخول</div>
            <button class="btn" style="position: absolute; top: 15px; left: 15px; color: rgba(255,255,255,0.2); background: transparent; padding: 5px;" onclick="event.stopPropagation(); deleteGrade(${g.id})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');

    container.innerHTML = html;
}

function addNewGrade() {
    const nameInput = document.getElementById('new-grade-name');
    const name = nameInput.value.trim();
    if (!name) return showNotification('يرجى إدخال مسمى السنة', 'error');

    const newGrade = { id: Date.now(), name, icon: 'fa-graduation-cap' };
    gradesList.push(newGrade);
    saveGradesList();
    renderGradesList();

    // Refresh portal if open
    if (document.getElementById('portal-overlay').style.display !== 'none') {
        renderPortalGrades();
    }

    initGradeSelects();
    toggleModal('add-grade-modal', false);
    nameInput.value = '';
    showNotification(`تم إضافة ${name} بنجاح`);
}

function deleteGrade(id) {
    if (!confirm('هل أنت متأكد من حذف هذه السنة الدراسية؟ سيتم مسح كافة بياناتها نهائياً!')) return;
    gradesList = gradesList.filter(g => g.id != id);
    saveGradesList();
    renderGradesList();
    const prefix = `g${id}_`;
    for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && key.startsWith(prefix)) localStorage.removeItem(key);
    }
}

// --- Global State ---
let activeHandoutId = null;
let html5QrCode = null;
let portalScanner = null;
let activePortalGroupId = null; // Track which group is being scanned
let activeGroupDetailId = null; // Track which group is being viewed in detail
let searchScanner = null;
let activeAbsenceSessionId = null; // Track current session in details view

// --- Lesson Coding Session State ---
let isLessonCodingActive = false;
let isLessonCodingPaused = false;
let currentSessionAttendance = [];
const waTemplates = JSON.parse(localStorage.getItem('edu_wa_templates')) || {
    welcome: "أهلاً بك يا *[[name]]*! 👋 تم تسجيل حضورك بنجاح. نقاطك الحالية: [[points]] 💎",
    absence: "نحيطكم علماً بغياب الطالب: *[[name]]* اليوم. يرجى المتابعة.",
    payment: "تم استلام اشتراك الشهر للطالب: *[[name]]*. شكراً لكم."
};

// --- 1. Global Navigation ---
function showSection(sectionId, btnEl) {
    // STOP all background camera scanners when switching sections to avoid conflicts
    stopAllCameraScanners();

    const sections = [
        'dashboard-section', 'students-section', 'attendance-section',
        'absence-section', 'payments-section', 'analytics-section',
        'exams-section', 'fame-section', 'backup-section',
        'whatsapp-section', 'fast-grading-section', 'certificates-section',
        'groups-section', 'group-detail-section', 'idcards-section'
    ];
    sections.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });

    const activeSection = document.getElementById(`${sectionId}-section`);
    if (activeSection) activeSection.style.display = 'block';

    if (btnEl) {
        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
        btnEl.classList.add('active');
    }

    const titles = {
        'dashboard': 'الرئيسية | ملخص اليوم', 'students': 'إدارة الطلاب',
        'attendance': 'الماسح الذكي', 'absence': 'متابعة الغياب اليومي',
        'exams': 'النتائج', 'groups': 'إدارة المجموعات',
        'certificates': 'الشهادات', 'hall': 'لوحة الشرف',
        'idcards': 'طباعة الأكواد'
    };
    document.getElementById('page-title').innerText = titles[sectionId] || 'الأمين في اللغة العربية';

    if (sectionId === 'absence') {
        initAbsenceGroupFilter();
        generateAbsenceReport();
    }

    // Special initializers
    if (sectionId === 'attendance') {
        startQRScanner();
        renderQuickAttendance();
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('history-date-picker').value = today;
        toggleAttendanceView('scanner'); // Default to scanner
        initHistoryGroups();
    }
    if (sectionId === 'students') { initFilters(); renderStudents(); }
    if (sectionId === 'exams') renderExams();
    if (sectionId === 'groups') renderGroups();
    if (sectionId === 'hall') renderHallOfFame();
    if (sectionId === 'absence') initAbsenceManager();
    if (sectionId === 'certificates') initCertificatesSection();
    if (sectionId === 'fame') calculateHallOfFame();
    if (sectionId === 'payments') { renderFinances(); renderSubscriptionTracker(); }
    if (sectionId === 'make-exam') initMakeExamSection();
    if (sectionId === 'fast-grading') initFastGrading();
    if (sectionId === 'idcards') initIDCardsSection();
    if (sectionId === 'whatsapp') renderWABot();

    updateDashboardStats();
}

function stopAllCameraScanners() {
    [html5QrCode, examScanner, searchScanner, portalScanner, fastGradingScanner].forEach(s => {
        if (s) {
            try {
                // Robust stop: Check state or just try to stop
                const state = s.getState ? s.getState() : (s.isScanning ? 2 : 0);
                if (state > 1 || s.isScanning) {
                    s.stop().catch(() => { });
                }
            } catch (e) { }
        }
    });
}

let currentExamMode = null;
let questionCount = 0;

function initFollowupSection() {
    const examSelect = document.getElementById('followup-exam-select');
    const groupSelect = document.getElementById('followup-group-select');
    if (!examSelect || !groupSelect) return;

    // Exams of current grade (either specific to current group or general grade-wide exams)
    const exams = db.exams.filter(e =>
        String(e.grade) === String(currentGrade) &&
        (!e.groupId || String(e.groupId) === String(currentGroupId))
    );
    examSelect.innerHTML = '<option value="">-- اختر الامتحان --</option>' +
        exams.map(e => `<option value="${e.id}">${e.title}</option>`).join('');

    // Groups of current grade
    const groups = db.groups.filter(g => g.grade == currentGrade);
    groupSelect.innerHTML = groups.map(g => `<option value="${g.id}" ${String(g.id) === String(currentGroupId) ? 'selected' : ''}>${g.name}</option>`).join('');
}

function initAbsenceManager() {
    if (typeof generateAbsenceReport === 'function') {
        generateAbsenceReport();
    }
}

function renderFollowupList() {
    const examId = document.getElementById('followup-exam-select').value;
    const groupId = document.getElementById('followup-group-select').value;
    const list = document.getElementById('followup-list');

    if (!examId || !groupId) {
        list.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:2rem; color:var(--text-muted);">يرجى اختيار الامتحان والمجموعة للمتابعة</td></tr>';
        return;
    }

    const students = db.students.filter(s => s.groupId == groupId);
    // Already marked scores for this exam
    const existingScores = db.scores.filter(sc => sc.examId == examId);

    list.innerHTML = students.map(s => {
        const isAttended = existingScores.some(sc => sc.studentId == s.id);
        return `
            <tr class="fade-in">
                <td><strong>${s.name}</strong></td>
                <td><code style="background:var(--bg-light); padding:0.2rem 0.5rem; border-radius:4px;">${s.qrCode}</code></td>
                <td style="text-align:center;">
                    <label class="switch">
                        <input type="checkbox" class="attendance-check" data-student-id="${s.id}" ${isAttended ? 'checked' : ''}>
                        <span class="slider round"></span>
                    </label>
                    <span style="display:inline-block; width:60px; font-weight:700; color:${isAttended ? 'var(--accent)' : 'var(--danger)'}">
                        ${isAttended ? 'حاضر' : 'غائب'}
                    </span>
                </td>
                <td><input type="text" class="form-input followup-note" style="margin-bottom:0; font-size:0.8rem;" placeholder="مثلاً: بعذر"></td>
            </tr>
        `;
    }).join('') || '<tr><td colspan="4">لا يوجد طلاب في هذه المجموعة</td></tr>';

    // Add CSS for the switch if not exists
    if (!document.getElementById('switch-styles')) {
        const style = document.createElement('style');
        style.id = 'switch-styles';
        style.innerHTML = `
            .switch { position: relative; display: inline-block; width: 45px; height: 24px; vertical-align: middle; margin-left: 10px; }
            .switch input { opacity: 0; width: 0; height: 0; }
            .slider { position: absolute; cursor: pointer; inset: 0; background-color: #ccc; transition: .4s; border-radius: 34px; }
            .slider:before { position: absolute; content: ""; height: 18px; width: 18px; left: 3px; bottom: 3px; background-color: white; transition: .4s; border-radius: 50%; }
            input:checked + .slider { background-color: var(--accent); }
            input:checked + .slider:before { transform: translateX(21px); }
        `;
        document.head.appendChild(style);
    }
}

function saveExamAttendance() {
    const examId = document.getElementById('followup-exam-select').value;
    if (!examId) return showNotification('يرجى اختيار الامتحان', 'error');

    const rows = document.querySelectorAll('#followup-list tr');
    let markedCount = 0;

    rows.forEach(row => {
        const check = row.querySelector('.attendance-check');
        if (!check) return;

        const studentId = parseInt(check.dataset.studentId);
        const isAttended = check.checked;

        if (!isAttended) {
            db.scores = db.scores.filter(sc => !(sc.studentId == studentId && sc.examId == examId));
        } else {
            const exists = db.scores.some(sc => sc.studentId == studentId && sc.examId == examId);
            if (!exists) {
                db.scores.push({
                    id: Date.now() + Math.random(),
                    studentId: studentId,
                    examId: parseInt(examId),
                    mark: null, // null means "attended but not yet graded"
                    date: new Date().toISOString()
                });
            }
        }
        markedCount++;
    });

    db.save();
    showNotification('تم تحديث سجل حضور الامتحان بنجاح ✅');
    renderFollowupList();
}


function toggleExamScanner() {
    const container = document.getElementById('exam-scan-container');
    if (container.style.display === 'none') {
        container.style.display = 'block';
        startExamScanner();
    } else {
        stopExamScanner();
    }
}

function startExamScanner() {
    const examId = document.getElementById('followup-exam-select').value;
    if (!examId) {
        showNotification('يرجى اختيار الامتحان أولاً', 'error');
        return;
    }

    if (!examScanner) {
        examScanner = new Html5Qrcode("exam-reader");
    }

    examScanner.start({ facingMode: "environment" }, { fps: 10, qrbox: 250 },
        (decodedText) => {
            handleExamAttendanceScan(decodedText);
            const reader = document.getElementById('exam-reader');
            reader.style.borderColor = 'var(--accent)';
            setTimeout(() => reader.style.borderColor = 'var(--primary)', 500);
        }
    ).catch(err => showNotification('فشل تشغيل الكاميرا', 'error'));
}

function stopExamScanner() {
    if (examScanner) {
        examScanner.stop().then(() => {
            document.getElementById('exam-scan-container').style.display = 'none';
        });
    } else {
        document.getElementById('exam-scan-container').style.display = 'none';
    }
}

function handleExamAttendanceScan(code) {
    const examId = document.getElementById('followup-exam-select').value;
    const student = db.students.find(s => s.qrCode === code);

    if (!student) return showNotification('طالب غير مسجل!', 'error');

    // --- STRICT CONTEXT CHECK ---
    if (String(student.grade) !== String(currentGrade)) {
        return showNotification('هذا الطالب غير مسجل في هذه السنة الدراسية', 'error');
    }

    const targetGroupId = document.getElementById('followup-group-select').value;
    if (String(student.groupId) !== String(targetGroupId)) {
        const studentGroupObj = db.groups.find(g => g.id == student.groupId);
        playSound('error');
        return showNotification(`🛑 خطأ: الطالب ${student.name} مقيد في مجموعة (${studentGroupObj ? studentGroupObj.name : 'أخرى'}). يرجى التبديل للمجموعة الصحيحة.`, 'error');
    }

    const exists = db.scores.some(sc => sc.studentId == student.id && sc.examId == examId);
    if (!exists) {
        db.scores.push({
            id: Date.now(),
            studentId: student.id,
            examId: parseInt(examId),
            mark: null,
            date: new Date().toISOString()
        });
        db.save();
        renderFollowupList();
        showNotification(`تم تسجيل حضور: ${student.name}`, 'success');
    } else {
        showNotification('تم تسجيل هذا الطالب مسبقاً', 'warning');
    }
}

function initAbsenceGroupFilter() {
    const select = document.getElementById('absence-group-filter');
    if (select) {
        const groups = db.groups.filter(g => g.grade == currentGrade);
        select.innerHTML = groups.map(g => `<option value="${g.id}" ${String(g.id) === String(currentGroupId) ? 'selected' : ''}>${g.name}</option>`).join('');
    }
}

// --- Helper to check for existing parents during registration ---
function checkParentPhone(phone) {
    const results = document.getElementById('std-parent-results');
    if (!results) return;
    if (!phone || phone.length < 4) {
        results.innerHTML = '';
        return;
    }
    const matches = db.students.filter(s => s.parentPhone.includes(phone) || (s.phone && s.phone.includes(phone)));
    if (matches.length > 0) {
        results.innerHTML = matches.map(s => `<div style="padding:4px 8px; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:4px; margin-bottom:2px; color:#166534">
            <i class="fas fa-user-friends"></i> مَسجل: <b>${s.name}</b> (${s.phone || 'بدون هاتف'})
        </div>`).join('');
    } else {
        results.innerHTML = '';
    }
}

function initFilters() {
    initStudentGroups(); // Populate Student Modal
    const filter = document.getElementById('filter-group');
    if (filter) {
        const groups = db.groups.filter(g => String(g.grade) === String(currentGrade));
        filter.innerHTML = '<option value="all">كل المجموعات (الكل)</option>' +
            groups.map(g => `<option value="${g.id}" ${String(g.id) === String(currentGroupId) ? 'selected' : ''}>${g.name}</option>`).join('');
    }
}

// --- 2. Students & Groups Logic ---
function handleStudentSubmit() {
    const name = document.getElementById('std-name').value;
    const phone = document.getElementById('std-phone').value;
    const groupId = document.getElementById('std-group').value;
    const parent = document.getElementById('std-parent').value;

    if (!name || !phone || !parent || !groupId) {
        return showNotification('يرجى تعبئة كافة البيانات بما فيها المجموعة', 'error');
    }

    const student = {
        id: Date.now(), name, phone, grade: currentGrade, groupId, parentPhone: parent,
        qrCode: Math.floor(Math.random() * 900000000000 + 100000000000).toString(),
        balance: 0, points: 0, joinDate: new Date().toISOString()
    };

    db.students.push(student);
    db.save();
    renderStudents();

    // --- NEW: Add to session table immediately if in search/attendance context ---
    if (document.getElementById('attendance-section').style.display === 'block') {
        if (!db.settings.isMonthlyActive) {
            showNotification('تنبيه: تم إضافة الطالب لكن لم يتم تسجيل حضوره لعدم تفعيل الاشتراك من الخزينة', 'warning');
        } else {
            currentSessionAttendance.unshift({ ...student, scanTime: new Date().toISOString() });
            renderSessionTable();
            // Also record in database attendance
            db.attendance.push({
                id: Date.now() + 5,
                studentId: student.id,
                groupId: groupId,
                date: new Date().toISOString(),
                status: 'present'
            });
            db.save();
        }
    }

    toggleModal('student-modal', false);
    showNotification('تم إضافة الطالب بنجاح');
}

function renderStudents() {
    const list = document.getElementById('students-list');
    const searchTerm = document.getElementById('student-search-input')?.value.toLowerCase() || '';
    const groupFilter = document.getElementById('filter-group');
    const selectedGroupId = groupFilter ? groupFilter.value : currentGroupId;

    if (!list) return;

    // MANDATORY: Scope students to the chosen Grade AND Group
    let studentsToRender = db.students.filter(s => {
        const gradeMatch = String(s.grade) === String(currentGrade);
        const groupMatch = (selectedGroupId === 'all' || !selectedGroupId) ? true : String(s.groupId) === String(selectedGroupId);
        return gradeMatch && groupMatch;
    });

    if (searchTerm) {
        studentsToRender = studentsToRender.filter(s =>
            s.name.toLowerCase().includes(searchTerm) ||
            (s.qrCode && s.qrCode.includes(searchTerm)) ||
            (s.phone && s.phone.includes(searchTerm))
        );
    }

    // Sort by name
    studentsToRender.sort((a, b) => a.name.localeCompare(b.name, 'ar'));

    // Grouping logic for the UI
    const groups = {};
    studentsToRender.forEach(s => {
        const groupObj = db.groups.find(g => g.id == s.groupId);
        const groupName = groupObj ? `${groupObj.name} (${groupObj.time})` : 'بدون مجموعة مخصصة';
        if (!groups[groupName]) groups[groupName] = [];
        groups[groupName].push(s);
    });

    if (studentsToRender.length === 0) {
        list.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 3rem; color: var(--text-muted);">لا يوجد طلاب مقيدين في هذا القسم حالياً</td></tr>';
        return;
    }

    let html = '';
    Object.keys(groups).forEach(groupName => {
        // Group Header Row
        html += `
        <tr style="background: rgba(79, 70, 229, 0.05);">
            <td colspan="6" style="padding: 1rem; border-right: 4px solid var(--primary);">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <strong style="color: var(--primary); font-size: 1.1rem;"><i class="fas fa-users"></i> ${groupName}</strong>
                    <span class="status-badge" style="background: var(--primary); color:white;">${groups[groupName].length} طالب</span>
                </div>
            </td>
        </tr>`;

        // Student Rows
        html += groups[groupName].map(s => `
        <tr>
            <td style="padding-right: 2rem;"><strong>${s.name}</strong></td>
            <td>${s.phone}</td>
            <td>${s.parentPhone}</td>
            <td>${s.joinDate ? new Date(s.joinDate).toLocaleDateString('ar-EG') : '---'}</td>
            <td><span style="color:var(--primary); font-weight:bold;">${s.points} 💎</span></td>
            <td>
                <div style="display:flex; gap:5px;">
                    <button class="btn" title="طباعة الكارت" style="padding:5px 10px; background:var(--primary); color:white;" onclick="generatePrintCard(${s.id})"><i class="fas fa-barcode"></i></button>
                    <button class="btn" title="واتساب" style="padding:5px 10px; background:#25d366; color:white;" onclick="openWhatsAppMenu(${s.id})"><i class="fab fa-whatsapp"></i></button>
                    <button class="btn" title="تقرير شامل" style="padding:5px 10px; background:#3b82f6; color:white;" onclick="generateMonthlyReport(${s.id})"><i class="fas fa-file-invoice"></i></button>
                    <button class="btn" title="الملف الشخصي" style="padding:5px 10px;" onclick="viewDetailedProfile(${s.id})"><i class="fas fa-user-graduate"></i></button>
                    <button class="btn" title="حذف" style="padding:5px 10px; color:var(--danger);" onclick="deleteStudent(${s.id})"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>`).join('');
    });

    list.innerHTML = html;
}

function handleAddGroup() {
    const name = document.getElementById('group-name').value;
    const time = document.getElementById('group-time').value;
    if (!name || !time) return showNotification('يرجى ملء كافة البيانات', 'error');

    // Create group
    const newGroup = { id: Date.now(), name, time, grade: currentGrade };
    db.groups.push(newGroup);
    db.save();

    // UI Updates
    renderGroups();

    // Refresh portal/overlays if open
    if (document.getElementById('group-selection-overlay').style.display !== 'none') {
        renderGroupSelection(currentGrade);
    }
    if (document.getElementById('portal-overlay').style.display !== 'none') {
        renderPortalGroups(currentGrade);
    }

    refreshGroupContexts(); // Update all dropdowns

    // Force close modal
    const modal = document.getElementById('group-modal');
    if (modal) modal.style.display = 'none';

    // Reset inputs
    document.getElementById('group-name').value = '';
    document.getElementById('group-time').value = '';

    showNotification('✅ تم إضافة المجموعة بنجاح');
}

function refreshGroupContexts() {
    // Refresh all places that show group dropdowns
    if (typeof initHistoryGroups === 'function') initHistoryGroups();
    if (typeof initFilters === 'function') initFilters();
    if (typeof initIDCardsSection === 'function') initIDCardsSection();

    if (typeof initFollowupSection === 'function') initFollowupSection();
    if (typeof initFastGrading === 'function') initFastGrading();
    if (typeof initStudentGroups === 'function') initStudentGroups();
    if (typeof initAbsenceGroupFilter === 'function') initAbsenceGroupFilter();

    // Also update portal group select
    const portalSelect = document.getElementById('portal-group-select');
    if (portalSelect) {
        const gradeGroups = db.groups.filter(g => g.grade == currentGrade);
        portalSelect.innerHTML = gradeGroups.map(g => `<option value="${g.id}">${g.name} (${g.time})</option>`).join('') || '<option value="">لا يوجد مجموعات في هذا الصف</option>';
    }
    initGradeSelects();
    if (typeof initCertificatesSection === 'function') initCertificatesSection();
}

function initGradeSelects() {
    const selects = ['std-grade']; // Add more IDs if needed
    const html = gradesList.map(g => `<option value="${g.id}">${g.name}</option>`).join('');
    selects.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = html;
    });
}

function renderGroups() {
    const list = document.getElementById('groups-list');
    if (!list) return;
    const groups = db.groups.filter(g => g.grade == currentGrade);
    list.innerHTML = groups.map(g => `
        <tr>
            <td><strong>${g.name}</strong></td>
            <td>${g.time}</td>
            <td><span class="badge" style="background:var(--primary); color:white">${db.students.filter(s => s.groupId == g.id).length} طالب</span></td>
            <td>
                <div style="display:flex; gap:10px;">
                    <button class="btn btn-primary" style="padding: 5px 15px; background: var(--accent);" onclick="viewGroupDetails(${g.id})">
                        <i class="fas fa-eye"></i> عرض المجموعة
                    </button>
                    <button class="btn" style="color:var(--danger)" onclick="deleteGroup(${g.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>`).join('') || '<tr><td colspan="4" style="text-align:center">لا يوجد مجموعات حالياً في هذا الصف</td></tr>';
}

function viewGroupDetails(groupId) {
    const group = db.groups.find(g => g.id == groupId);
    if (!group) return;

    activeGroupDetailId = groupId;
    showSection('group-detail');

    document.getElementById('active-group-detail-title').innerText = group.name;
    renderGroupStudents();
    updateGroupDetailStats(groupId);
}

function renderGroupStudents() {
    const list = document.getElementById('active-group-students-list');
    const searchQuery = document.getElementById('group-student-search')?.value.toLowerCase() || '';
    if (!list || !activeGroupDetailId) return;

    let students = db.students.filter(s => s.groupId == activeGroupDetailId);

    if (searchQuery) {
        students = students.filter(s =>
            s.name.toLowerCase().includes(searchQuery) ||
            s.qrCode.toLowerCase().includes(searchQuery)
        );
    }

    list.innerHTML = students.map(s => `
        <tr>
            <td>
                <div style="display:flex; align-items:center; gap:10px;">
                    <div class="avatar" style="width:35px; height:35px; font-size:0.8rem;">${s.name.charAt(0)}</div>
                    <div>
                        <div style="font-weight:700;">${s.name}</div>
                        <div style="font-size:0.75rem; color:var(--text-muted);">${s.qrCode}</div>
                    </div>
                </div>
            </td>
            <td>${s.phone || '---'}</td>
            <td><span style="color:var(--warning); font-weight:700;"><i class="fas fa-star"></i> ${s.points || 0}</span></td>
            <td>
                <div style="display:flex; gap:8px;">
                    <button class="btn" style="padding:4px 8px; font-size:0.8rem;" onclick="viewDetailedProfile(${s.id})"><i class="fas fa-user"></i></button>
                    <button class="btn" style="padding:4px 8px; font-size:0.8rem; color:var(--danger);" onclick="removeStudentFromGroup(${s.id})"><i class="fas fa-user-minus"></i></button>
                </div>
            </td>
        </tr>
    `).join('') || '<tr><td colspan="4" style="text-align:center; padding:2rem; color:var(--text-muted);">لا يوجد طلاب في هذه المجموعة حالياً</td></tr>';
}

function updateGroupDetailStats(groupId) {
    const today = new Date().toISOString().split('T')[0];
    const presentCount = db.attendance.filter(a => a.groupId == groupId && a.date === today).length;

    document.getElementById('active-group-present-today').innerText = presentCount;

    const recentActivity = db.attendance
        .filter(a => a.groupId == groupId && a.date === today)
        .reverse()
        .slice(0, 10);

    const activityList = document.getElementById('active-group-recent-activity');
    if (activityList) {
        activityList.innerHTML = recentActivity.map(a => {
            const student = db.students.find(s => s.id == a.studentId);
            return `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:10px; border-bottom:1px solid #f1f5f9;">
                    <span style="font-weight:600; font-size:0.9rem;">${student ? student.name : 'طالب محذوف'}</span>
                    <span style="font-size:0.8rem; color:var(--accent); font-weight:700;">${a.time}</span>
                </div>
            `;
        }).join('') || '<p style="text-align:center; padding:1rem; color:var(--text-muted); font-size:0.9rem;">لا يوجد حضور مسجل اليوم حتى الآن</p>';
    }
}

function openAddStudentForGroup() {
    toggleModal('student-modal', true);
    // Pre-select the current group in the modal if it exists
    const groupSelect = document.getElementById('student-group');
    if (groupSelect) {
        groupSelect.value = activeGroupDetailId;
    }
}

function openGroupScanner() {
    showSection('attendance');
    // We could potentially auto-select the group in the scanner, but let's just go there for now
}

function removeStudentFromGroup(studentId) {
    if (!confirm('هل أنت متأكد من رغبتك في إزالة الطالب من هذه المجموعة؟')) return;
    const student = db.students.find(s => s.id == studentId);
    if (student) {
        student.groupId = null;
        db.save();
        renderGroupStudents();
        renderGroups();
        showNotification('تم إزالة الطالب من المجموعة بنجاح');
    }
}

function deleteGroup(id) {
    if (!confirm('هل أنت متأكد؟')) return;
    db.groups = db.groups.filter(g => g.id != id);
    db.save();
    renderGroups();
    refreshGroupContexts(); // Update all dropdowns
}

function initStudentGroups() {
    const select = document.getElementById('std-group');
    if (!select) return;
    const groups = db.groups.filter(g => g.grade == currentGrade);
    select.innerHTML = '<option value="">-- اختر المجموعة --</option>' +
        groups.map(g => `<option value="${g.id}" ${g.id == currentGroupId ? 'selected' : ''}>${g.name} (${g.time})</option>`).join('');
}

// --- 3. Hall of Fame & Shop ---
function calculateHallOfFame() {
    const studentsWithPoints = db.students.map(s => {
        const attCount = db.attendance.filter(a => a.studentId === s.id).length;
        const scoreTotal = db.scores.filter(sc => sc.studentId === s.id).reduce((sum, m) => sum + m.mark, 0);
        return { ...s, totalScore: (attCount * 50) + (scoreTotal * 10) };
    }).sort((a, b) => b.totalScore - a.totalScore);

    const podium = document.getElementById('fame-podium');
    if (!podium) return;

    const top3 = studentsWithPoints.slice(0, 3);
    podium.innerHTML = '';

    const displayOrder = [top3[1], top3[0], top3[2]];

    displayOrder.forEach((s, idx) => {
        if (!s) return;
        const rank = idx === 0 ? 2 : (idx === 1 ? 1 : 3);
        podium.innerHTML += `
            <div class="podium-item">
                ${rank === 1 ? '<div class="crown">👑</div>' : ''}
                <div class="podium-rank-${rank}">
                    <div style="padding-top:20px; font-weight:bold; color:#1e293b; font-size:1.2rem;">#${rank}</div>
                </div>
                <div class="podium-name">${s.name}</div>
            </div>
        `;
    });

    const list = document.getElementById('fame-list');
    list.innerHTML = studentsWithPoints.slice(3, 10).map((s, i) => `
        <tr>
            <td>#${i + 4}</td>
            <td>${s.name}</td>
            <td>${s.totalScore}</td>
            <td><span class="status-badge" style="background:#fef3c7; color:#92400e">طالب متميز</span></td>
        </tr>
    `).join('');
}

function handleAddReward() {
    const title = document.getElementById('rew-title').value;
    const cost = parseInt(document.getElementById('rew-cost').value);
    if (!title || !cost) return;
    db.rewards.push({ id: Date.now(), title, cost });
    db.save();
    renderShop();
    toggleModal('reward-modal', false);
}

function renderShop() {
    const grid = document.getElementById('shop-grid');
    grid.innerHTML = db.rewards.map(r => `
        <div class="card shop-card fade-in">
            <div class="points-tag">${r.cost} نقطة</div>
            <h3>${r.title}</h3>
            <p style="color:var(--text-muted); margin:1rem 0;">استبدل نقاطك بهذا العرض الرائع</p>
            <button class="btn btn-primary" style="width:100%;" onclick="redeemReward(${r.id})">استبدال الآن</button>
        </div>
    `).join('') || '<p>لا توجد عروض حالياً</p>';
}

function redeemReward(rewardId) {
    const reward = db.rewards.find(r => r.id === rewardId);
    const studentName = prompt("أدخل اسم الطالب الذي سيتم الخصم منه:");
    const student = db.students.find(s => s.name === studentName);

    if (student && student.points >= reward.cost) {
        student.points -= reward.cost;
        db.save();
        showNotification(`تم الاستبدال بنجاح لـ ${student.name}`);
        renderShop();
    } else {
        showNotification('النقاط غير كافية أو الطالب غير موجود', 'error');
    }
}

// --- 4. Absence & Portal & Camera ---
function generateAbsenceReport() {
    const absenceList = document.getElementById('absence-list');
    const presentList = document.getElementById('absence-present-list');
    const filterGroup = document.getElementById('absence-group-filter');
    if (!absenceList || !presentList) return;

    const today = new Date().toLocaleDateString('en-CA');
    const selectedGroupValue = filterGroup ? filterGroup.value : currentGroupId;

    // 1. Get expected students strictly for the active group
    const expectedStudents = db.students.filter(s =>
        String(s.grade) === String(currentGrade) &&
        String(s.groupId) === String(selectedGroupValue)
    );

    // 2. Identify attendance records for today in this context
    const dailyAttendance = db.attendance.filter(a => {
        const aDate = new Date(a.date).toLocaleDateString('en-CA');
        return aDate === today;
    });

    // We look at all students who have a 'present' record today in this grade/group
    const presentIds = dailyAttendance.filter(a => a.status === 'present').map(a => a.studentId);

    const presentStudents = expectedStudents.filter(s => presentIds.includes(s.id));
    const absentees = expectedStudents.filter(s => !presentIds.includes(s.id));

    // 3. Render Present List
    presentList.innerHTML = presentStudents.map(s => {
        const att = dailyAttendance.find(a => a.studentId === s.id && a.status === 'present');
        return `
            <tr>
                <td><strong>${s.name}</strong></td>
                <td>${att ? new Date(att.date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) : '---'}</td>
                <td style="display:flex; justify-content:space-between; align-items:center;">
                    <span class="status-badge" style="background:#dcfce7; color:#166534">حاضر ✅</span>
                    <button class="btn" style="color:var(--danger); padding:2px 8px; font-size:0.7rem;" onclick="removeStudentFromPresentToday(${s.id})">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </td>
            </tr>
        `;
    }).join('') || '<tr><td colspan="3" style="text-align:center; padding:2rem;">لا يوجد حضور مسجل لهذه المجموعة اليوم</td></tr>';

    // 4. Render Absence List
    absenceList.innerHTML = absentees.map(s => {
        const group = db.groups.find(g => g.id == s.groupId);
        const isExplicitAbsent = dailyAttendance.some(a => a.studentId === s.id && a.status === 'absent');

        return `
            <tr>
                <td><strong>${s.name}</strong></td>
                <td>${group ? group.name : '---'}</td>
                <td>
                    <span class="status-badge" style="background:${isExplicitAbsent ? '#fee2e2' : '#fff7ed'}; color:${isExplicitAbsent ? '#991b1b' : '#c2410c'}">
                        ${isExplicitAbsent ? 'غائب (مؤكد)' : 'لم يحضر بعد'}
                    </span>
                </td>
                <td style="display:flex; gap:10px;">
                    <button class="btn btn-primary" style="padding:5px 15px; background:var(--accent);" onclick="sendAbsenceWhatsApp(${s.id})">
                        <i class="fab fa-whatsapp"></i> تذكير
                    </button>
                    ${!isExplicitAbsent ? `
                    <button class="btn" style="background:#f1f5f9; color:var(--danger);" onclick="markStudentAbsentToday(${s.id})">
                        <i class="fas fa-user-times"></i> تسجيل غياب
                    </button>` : ''}
                </td>
            </tr>
        `;
    }).join('') || '<tr><td colspan="4" style="text-align:center; padding:2rem; color:var(--accent);">تم تسجيل حضور جميع طلاب هذه المجموعة! 🎉</td></tr>';
}

function removeStudentFromPresentToday(studentId) {
    if (!confirm('هل تريد حذف تسجيل حضور هذا الطالب لليوم؟ سيتم إعادته إلى قائمة الغياب.')) return;

    const todayStr = new Date().toLocaleDateString('en-CA');

    // 1. Remove from global attendance
    db.attendance = db.attendance.filter(a => !(
        a.studentId === studentId &&
        new Date(a.date).toLocaleDateString('en-CA') === todayStr &&
        a.status === 'present'
    ));

    // 2. Remove from active session staging
    currentSessionAttendance = currentSessionAttendance.filter(s => s.id !== studentId);
    db.currentSessionAttendance = currentSessionAttendance;

    db.save();

    // 3. Refresh UI
    generateAbsenceReport();
    renderSessionTable();
    showNotification('تم حذف تسجيل الحضور وإعادة الطالب للغياب');
}

function archiveAbsenceSession() {
    const filterGroup = document.getElementById('absence-group-filter');
    const selectedGroupId = filterGroup && filterGroup.value !== 'all' ? filterGroup.value : currentGroupId;

    const today = new Date().toLocaleDateString('ar-EG');
    const groupObj = db.groups.find(g => String(g.id) === String(selectedGroupId));

    // Auto-generate name based on date and group
    const defaultName = groupObj ? `جلسة ${groupObj.name} - ${today}` : `جلسة يوم ${today}`;
    const sessionName = prompt("أدخل اسماً لهذه الجلسة للرجوع إليها في الأرشيف:", defaultName);

    if (!sessionName) return;

    const expectedStudents = db.students.filter(s =>
        s.grade == currentGrade &&
        (selectedGroupId && selectedGroupId !== 'all' ? String(s.groupId) === String(selectedGroupId) : true)
    );

    const attendances = db.attendance.filter(a => {
        const aDate = new Date(a.date).toLocaleDateString('en-CA');
        return aDate === new Date().toLocaleDateString('en-CA');
    });

    // SYNCED LOGIC: Archive should match exactly what's in the currentSessionAttendance (top table)
    // and the students who are NOT in it from the expected list (bottom table).
    const presentIds = currentSessionAttendance.map(s => s.id);

    // Students from this group who ARE in the active session
    const presentStudents = expectedStudents.filter(s => presentIds.includes(s.id));

    // Students from this group who are NOT in the active session
    const absentStudents = expectedStudents.filter(s => !presentIds.includes(s.id));

    // --- NEW: Officially mark them as absent in db.attendance for records/reports ---
    absentStudents.forEach(s => {
        const alreadyRecorded = db.attendance.some(a =>
            a.studentId === s.id &&
            new Date(a.date).toLocaleDateString('en-CA') === new Date().toLocaleDateString('en-CA')
        );

        if (!alreadyRecorded) {
            db.attendance.push({
                id: Date.now() + Math.random(),
                studentId: s.id,
                groupId: s.groupId || selectedGroupId,
                date: new Date().toISOString(),
                status: 'absent'
            });
        }
    });

    // --- NEW: Check if a session for this group and day already exists to avoid duplication ---
    const existingSessionIndex = (db.absenceSessions || []).findIndex(s =>
        new Date(s.date).toLocaleDateString('en-CA') === new Date().toLocaleDateString('en-CA') &&
        String(s.groupId) === String(selectedGroupId)
    );

    if (existingSessionIndex !== -1) {
        if (!confirm('توجد جلسة مؤرشفة لهذه المجموعة اليوم بالفعل. هل تريد استبدالها بالجلسة الحالية؟')) {
            return;
        }
        // Remove the existing one to be replaced by the new push
        db.absenceSessions.splice(existingSessionIndex, 1);
    }

    const session = {
        id: Date.now(),
        name: sessionName,
        date: new Date().toISOString(),
        grade: currentGrade,
        groupId: selectedGroupId === 'all' ? null : selectedGroupId,
        presentCount: presentStudents.length,
        absentCount: absentStudents.length,
        presentNames: presentStudents.map(s => s.name),
        absenteeNames: absentStudents.map(s => s.name),
        presentIds: presentStudents.map(s => s.id),
        absentIds: absentStudents.map(s => s.id)
    };

    if (!db.absenceSessions) db.absenceSessions = [];
    db.absenceSessions.push(session);
    db.save();

    showNotification('تم حفظ الجلسة في الأرشيف بنجاح وتسجيل غياب الطلاب المتغيبين ✅');
    generateAbsenceReport();
}

function viewAbsenceSessionDetails(id) {
    const session = db.absenceSessions.find(s => s.id === id);
    if (!session) return;
    activeAbsenceSessionId = id; // Store ID for printing

    document.getElementById('session-det-title').innerText = session.name;
    document.getElementById('session-det-info').innerHTML = `
        <span><strong>حاضر:</strong> ${session.presentCount}</span>
        <span><strong>غائب:</strong> ${session.absentCount}</span>
    `;

    document.getElementById('session-det-present').innerHTML = (session.presentNames || [])
        .map(name => `<div style="padding:5px; border-bottom:1px solid #eee;">${name}</div>`).join('') || 'لا يوجد حاضرين';

    document.getElementById('session-det-absent').innerHTML = (session.absenteeNames || [])
        .map(name => `<div style="padding:5px; border-bottom:1px solid #eee; color:var(--danger);">${name}</div>`).join('') || 'لا يوجد غائبين';

    toggleModal('session-details-modal', true);
}

function showAbsenceArchive() {
    const list = document.getElementById('absence-archive-list');
    if (!list) return;

    const mySessions = (db.absenceSessions || []).filter(s => s.grade == currentGrade).reverse();

    list.innerHTML = mySessions.map(s => {
        const group = db.groups.find(g => g.id == s.groupId);
        return `
            <tr>
                <td><strong>${s.name}</strong></td>
                <td>${new Date(s.date).toLocaleDateString('ar-EG')}</td>
                <td>${group ? group.name : 'الكل'}</td>
                <td><span style="color:var(--accent)">${s.presentCount} حاضر</span> / <span style="color:var(--danger)">${s.absentCount} غائب</span></td>
                <td>
                    <button class="btn btn-primary" style="padding:5px 10px;" onclick="viewAbsenceSessionDetails(${s.id})">
                        <i class="fas fa-eye"></i> التفاصيل
                    </button>
                    <button class="btn" style="color:var(--danger);" onclick="deleteAbsenceSession(${s.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('') || '<tr><td colspan="5" style="text-align:center;">لا يوجد جلسات مؤرشفة لهذا الصف بعد</td></tr>';

    toggleModal('absence-archive-modal', true);
}

function deleteAbsenceSession(id) {
    if (!confirm('هل أنت متأكد من حذف هذا السجل من الأرشيف؟')) return;
    db.absenceSessions = db.absenceSessions.filter(s => s.id !== id);
    db.save();
    showAbsenceArchive();
}


function markStudentAbsentToday(studentId) {
    const s = db.students.find(x => x.id === studentId);
    db.attendance.push({
        id: Date.now(),
        studentId: studentId,
        groupId: s ? s.groupId : currentGroupId,
        date: new Date().toISOString(),
        status: 'absent'
    });
    db.save();
    generateAbsenceReport();
    showNotification('تم تسجيل الطالب غائب لليوم');
}

function sendAbsenceWhatsApp(id) {
    const s = db.students.find(x => x.id === id);
    if (!s) return;

    const message = `السلام عليكم ورحمة الله، والد الطالب ${s.name}، نحيط سيادتكم علماً بأن الطالب لم يحضر اليوم.`;
    const url = `https://wa.me/2${s.parentPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
    showNotification('تم فتح واتساب للإرسال المباشر');
}

function startSearchScanner() {
    toggleModal('search-scanner-modal', true);
    if (!searchScanner) searchScanner = new Html5Qrcode("search-reader");
    searchScanner.start(
        { facingMode: "environment" },
        { fps: 20, qrbox: { width: 300, height: 200 } },
        (decodedText) => {
            const input = document.getElementById('student-search-input');
            if (input) {
                input.value = decodedText;
                renderStudents();
                stopSearchScanner();
                showNotification('تم العثور على الطالب بنجاح ✅');

                // Highlight the student in the list if possible
                setTimeout(() => {
                    const rows = document.querySelectorAll('#students-list tr');
                    rows.forEach(row => {
                        if (row.innerText.includes(decodedText)) {
                            row.style.background = 'rgba(79, 70, 229, 0.2)';
                            row.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }
                    });
                }, 500);
            }
        }
    ).catch(err => {
        console.error("Search scanner failed", err);
        showNotification('تعذر تشغيل الكاميرا', 'error');
    });
}

function stopSearchScanner() {
    if (searchScanner && searchScanner.isScanning) {
        searchScanner.stop().then(() => {
            toggleModal('search-scanner-modal', false);
        });
    } else {
        toggleModal('search-scanner-modal', false);
    }
}

function startQRScanner() {
    if (!html5QrCode) html5QrCode = new Html5Qrcode("reader");
    html5QrCode.start({ facingMode: "environment" }, { fps: 10, qrbox: 250 }, processScan)
        .catch(err => console.error("Scanner failed to start", err));
}

// --- NEW: Attendance History Functions ---
function toggleAttendanceView(view) {
    const scannerView = document.getElementById('attendance-scanner-view');
    const historyView = document.getElementById('attendance-history-view');
    const scannerBtn = document.getElementById('attendance-mode-btn');
    const historyBtn = document.getElementById('history-mode-btn');

    if (view === 'scanner') {
        scannerView.style.display = 'block';
        historyView.style.display = 'none';
        scannerBtn.style.background = 'var(--primary)';
        scannerBtn.style.color = 'white';
        historyBtn.style.background = 'var(--bg-white)';
        historyBtn.style.color = 'var(--text-main)';
        startQRScanner();
    } else {
        scannerView.style.display = 'none';
        historyView.style.display = 'block';
        scannerBtn.style.background = 'var(--bg-white)';
        scannerBtn.style.color = 'var(--text-main)';
        historyBtn.style.background = 'var(--primary)';
        historyBtn.style.color = 'white';
        if (html5QrCode) html5QrCode.stop().catch(() => { });
        renderHistoryByDate();
    }
}

function initHistoryGroups() {
    const select = document.getElementById('history-group-select');
    if (select) {
        const groups = db.groups.filter(g => g.grade == currentGrade);
        select.innerHTML = '<option value="all">كل المجموعات</option>' +
            groups.map(g => `<option value="${g.id}" ${String(g.id) === String(currentGroupId) ? 'selected' : ''}>${g.name}</option>`).join('');
    }
}

function renderHistoryByDate() {
    let targetDate = document.getElementById('history-date-picker').value;
    if (!targetDate) {
        targetDate = new Date().toISOString().split('T')[0];
        document.getElementById('history-date-picker').value = targetDate;
    }

    const groupSelect = document.getElementById('history-group-select');
    const selectedGroup = groupSelect ? groupSelect.value : 'all';
    const list = document.getElementById('history-attendance-list');
    if (!list) return;

    document.getElementById('history-title').innerText = `سجل حضور يوم ${new Date(targetDate).toLocaleDateString('ar-EG')}`;

    // Filter students strictly by Active Group context
    const targetStudents = db.students.filter(s =>
        s.grade == currentGrade &&
        String(s.groupId) === String(selectedGroup)
    );

    const attendanceRecords = db.attendance.filter(a => {
        const aDate = new Date(a.date).toLocaleDateString('en-CA');
        return aDate === targetDate;
    });

    let presentCount = 0;
    let absentCount = 0;

    list.innerHTML = targetStudents.map(student => {
        const record = attendanceRecords.find(a => a.studentId === student.id && a.status === 'present');
        const groupObj = db.groups.find(g => g.id == student.groupId);

        if (record) presentCount++; else absentCount++;

        const dateObj = new Date(targetDate);
        const dayName = dateObj.toLocaleDateString('ar-EG', { weekday: 'long' });
        const dayFormatted = `${dayName} ${dateObj.getDate()}/${dateObj.getMonth() + 1}`;

        return `
            <tr>
                <td><strong>${student.name}</strong></td>
                <td>${groupObj ? groupObj.name : '---'}</td>
                <td>${record ? new Date(record.date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) : dayFormatted}</td>
                <td>
                    <span class="status-badge" style="background:${record ? '#dcfce7' : '#fee2e2'}; color:${record ? '#166534' : '#991b1b'}">
                        ${record ? 'حاضر ✅' : 'غائب ❌'}
                    </span>
                </td>
            </tr>
        `;
    }).join('') || `<tr><td colspan="4" style="text-align:center; padding:3rem; color:var(--text-muted);">
        <i class="fas fa-users-slash" style="font-size:3rem; display:block; margin-bottom:1rem; opacity:0.3;"></i>
        لا يوجد طلاب مقيدين في هذه المجموعة حالياً
    </td></tr>`;

    document.getElementById('history-present-count').innerText = presentCount;
    document.getElementById('history-absent-count').innerText = absentCount;
}

function printHistoryReport() {
    const targetDate = document.getElementById('history-date-picker').value;
    if (!targetDate) return;
    window.print();
}

function enterPortalMode() {
    document.getElementById('portal-overlay').style.display = 'block';
    document.getElementById('portal-setup-container').style.display = 'flex';
    document.getElementById('portal-scanner-container').style.display = 'none';
    showPortalStep('grade');
}

function showPortalStep(step, data) {
    const gradeStep = document.getElementById('portal-step-grade');
    const groupStep = document.getElementById('portal-step-group');
    const setupContainer = document.getElementById('portal-setup-container');
    const scannerContainer = document.getElementById('portal-scanner-container');

    setupContainer.style.display = 'flex';
    scannerContainer.style.display = 'none';

    if (step === 'grade') {
        gradeStep.style.display = 'block';
        groupStep.style.display = 'none';
        renderPortalGrades();
    } else {
        gradeStep.style.display = 'none';
        groupStep.style.display = 'block';
        if (data) {
            currentGrade = String(data);
            renderPortalGroups(data);
        }
    }
}

function renderPortalGrades() {
    const container = document.getElementById('portal-grades-list');
    if (!container) return;

    // Show years first
    let html = gradesList.map((g, idx) => `
        <div class="grade-card-modern shadow-hover fade-in" onclick="showPortalStep('group', '${g.id}')" style="--accent-color: hsl(${idx * 137.5}, 70%, 50%); background: #fff; color: var(--text-main); border: 1px solid #eee; height: 260px; width: 220px; cursor: pointer;">
            <div class="card-icon-modern"><i class="fas ${g.icon || 'fa-graduation-cap'}"></i></div>
            <h2 style="font-size: 1.5rem;">${g.name}</h2>
            <p style="font-size: 0.9rem;">إدارة بيانات ${g.name}</p>
            <div class="card-stats-modern">دخول البوابة</div>
        </div>
    `).join('');

    // Add Grade at the end
    html += `
        <div class="grade-card-modern fade-in" onclick="toggleModal('add-grade-modal', true)" style="--accent-color: var(--primary); border: 2px dashed rgba(0,0,0,0.1); background: #f8fafc; color: var(--text-main); height: 260px; width: 220px; cursor: pointer;">
            <div class="card-icon-modern" style="background: var(--bg-light); color: var(--primary);"><i class="fas fa-plus"></i></div>
            <h2 style="font-size: 1.4rem;">إضافة سنة جديدة</h2>
            <p style="font-size: 0.85rem;">تعريف مرحلة دراسية مخصصة</p>
            <div class="card-stats-modern" style="color: var(--primary);">اضغط للإضافة</div>
        </div>
    `;

    container.innerHTML = html;
}

function renderPortalGroups(gradeId) {
    const container = document.getElementById('portal-groups-list');
    if (!container) return;

    const gradeObj = gradesList.find(g => String(g.id) === String(gradeId));
    document.getElementById('portal-grade-title-active').innerText = gradeObj ? gradeObj.name : 'السنة الدراسية';

    const gradeGroups = db.groups.filter(g => String(g.grade) === String(gradeId));

    // Groups first
    let html = gradeGroups.map((group, idx) => `
        <div class="grade-card-modern shadow-hover fade-in" onclick="enterSystemFromPortal('${group.id}')" style="--accent-color: hsl(${200 + idx * 40}, 70%, 50%); background: #fff; color: var(--text-main); border: 1px solid #eee; height: 260px; width: 220px; cursor: pointer;">
            <div class="card-icon-modern"><i class="fas fa-users"></i></div>
            <h2 style="font-size: 1.5rem;">${group.name}</h2>
            <p style="font-size: 0.9rem;">الموعد: ${group.time}</p>
            
            <div style="display: flex; gap: 8px; margin-top: 15px; width: 100%; padding: 0 10px; box-sizing: border-box;">
                 <button class="btn" onclick="event.stopPropagation(); startPortalSession('${group.id}')" style="flex: 1; height: 40px; font-size: 0.8rem; border-radius: 8px; background: var(--bg-light); color: var(--accent); border: 1px solid var(--border);">
                    <i class="fas fa-qrcode"></i> نظام الماسح
                </button>
                <button class="btn btn-primary" onclick="event.stopPropagation(); enterSystemFromPortal('${group.id}')" style="flex: 1.2; height: 40px; font-size: 0.8rem; border-radius: 8px;">
                    <i class="fas fa-cog"></i> الإدارة
                </button>
            </div>
            <div class="card-stats-modern">اضغط لدخول السيستم</div>
        </div>
    `).join('');

    // Add group at the end
    html += `
        <div class="grade-card-modern fade-in" onclick="toggleModal('group-modal', true)" style="--accent-color: var(--secondary); border: 2px dashed rgba(0,0,0,0.1); background: #f8fafc; color: var(--text-main); height: 260px; width: 220px; cursor: pointer;">
            <div class="card-icon-modern" style="background: var(--bg-light); color: var(--secondary);"><i class="fas fa-plus"></i></div>
            <h2 style="font-size: 1.4rem;">مجموعة جديدة</h2>
            <p style="font-size: 0.85rem;">تعريف وقت حصة جديد</p>
            <div class="card-stats-modern" style="color: var(--secondary);">اضغط للإضافة</div>
        </div>
    `;

    container.innerHTML = html;
}

function enterSystemFromPortal(groupId) {
    exitPortalMode();
    enterGroup(groupId);
}

function startPortalSession(groupId) {
    if (!groupId) return;

    activePortalGroupId = groupId;
    const groupObj = db.groups.find(g => g.id == groupId);

    currentGrade = String(groupObj.grade);
    currentGroupId = String(groupId);
    localStorage.setItem('edu_active_grade', currentGrade);
    localStorage.setItem('edu_active_group', currentGroupId);

    syncUIWithContext();

    document.getElementById('active-group-label').innerText = `المجموعة النشطة: ${groupObj ? groupObj.name : 'مجهولة'}`;

    // Switch containers
    document.getElementById('portal-setup-container').style.display = 'none';
    document.getElementById('portal-scanner-container').style.display = 'grid';

    renderPortalAttendance();
    if (!portalScanner) portalScanner = new Html5Qrcode("portal-reader");
    portalScanner.start({ facingMode: "environment" }, { fps: 25, qrbox: { width: 350, height: 250 } }, processScan);
}

function renderPortalAttendance() {
    const today = new Date().toISOString().split('T')[0];
    const presentToday = db.attendance.filter(a => a.date.startsWith(today));
    const list = document.getElementById('portal-attendance-list');
    const badge = document.getElementById('portal-stats-badge');

    // Filter to only show students of the CURRENT GRADE
    const gradeStudents = db.students.filter(s => s.grade == currentGrade);
    const gradeStudentIds = gradeStudents.map(s => s.id);
    const gradePresence = presentToday.filter(a => gradeStudentIds.includes(a.studentId));

    if (badge) badge.innerText = `${gradePresence.length} طلاب`;

    if (!list) return;

    list.innerHTML = gradePresence.map(att => {
        const s = db.students.find(x => x.id === att.studentId);
        if (!s) return '';

        // Check if paid for current cycle
        const isPaid = db.payments.some(p =>
            p.studentId === s.id &&
            p.category === 'اشتراك شهري' &&
            p.cycleId === db.settings.activeCycle
        );

        return `
            <tr>
                <td>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <div class="avatar" style="width:30px; height:30px; font-size:0.8rem;">${s.name.charAt(0)}</div>
                        <div style="text-align:right;">
                            <div style="font-weight:700;">${s.name}</div>
                            <div style="font-size:0.75rem; color:var(--text-muted);">كود: ${s.qrCode}</div>
                        </div>
                    </div>
                </td>
                <td style="font-family:monospace;">${new Date(att.date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</td>
                <td>
                    <button class="btn" style="padding: 4px 12px; border-radius: 50px; font-size: 0.8rem; background: ${isPaid ? '#dcfce7' : 'var(--payment-orange)'}; color: ${isPaid ? '#166534' : 'white'}; width: 80px;" onclick="toggleMonthlyPayment(${s.id})">
                        ${isPaid ? 'خالص ✅' : 'دفع؟'}
                    </button>
                </td>
                <td style="text-align:center;">
                    <button class="btn" style="color:var(--danger); background:transparent;" onclick="removeAttendance(${att.id})">حذف</button>
                </td>
            </tr>
        `;
    }).join('') || '<tr class="no-data"><td colspan="4" style="text-align:center; padding:2rem; color:var(--text-muted);">لا يوجد حضور في هذا الصف اليوم حتى الآن..</td></tr>';
}

function renderSubscriptionTracker() {
    const list = document.getElementById('subscription-tracker-list');
    if (!list) return;

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();
    const search = (document.getElementById('sub-search-input')?.value || '').toLowerCase();

    const filteredStudents = db.students.filter(s => s.name.toLowerCase().includes(search));

    let paidCount = 0;

    list.innerHTML = filteredStudents.map(s => {
        const payment = db.payments.find(p =>
            p.studentId === s.id &&
            p.category === 'اشتراك شهري' &&
            p.cycleId === db.settings.activeCycle
        );
        if (payment) paidCount++;

        return `
            <tr>
                <td><strong>${s.name}</strong></td>
                <td><span style="font-family:monospace; color:var(--text-muted)">${s.qrCode}</span></td>
                <td>
                    ${payment ?
                `<span class="status-badge" style="background:#dcfce7; color:#166534"><i class="fas fa-check-circle"></i> تم السداد</span>` :
                `<span class="status-badge" style="background:#fee2e2; color:#991b1b"><i class="fas fa-clock"></i> لم يسدد</span>`
            }
                </td>
                <td>${payment ? new Date(payment.date).toLocaleString('ar-EG', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '---'}</td>
                <td style="text-align:center;">
                    <button class="btn" style="background:${payment ? 'var(--danger)' : 'var(--payment-orange)'}; color:white; padding: 6px 12px; font-size: 0.8rem;" onclick="toggleMonthlyPayment(${s.id})">
                        ${payment ? 'إلغاء السداد' : 'تسجيل دفع'}
                    </button>
                </td>
            </tr>
        `;
    }).join('') || '<tr><td colspan="5" style="text-align:center;">لا يوجد طلاب مطابقين للبحث</td></tr>';

    document.getElementById('stats-paid-count').innerText = paidCount;
    document.getElementById('stats-unpaid-count').innerText = Math.max(0, db.students.length - paidCount);
}

function toggleMonthlyPayment(studentId) {
    const payIndex = db.payments.findIndex(p =>
        p.studentId === studentId &&
        p.category === 'اشتراك شهري' &&
        p.cycleId === db.settings.activeCycle
    );

    if (payIndex > -1) {
        const pass = prompt('يرجى إدخال كلمة المرور لإلغاء تسجيل الدفع (مطلوب للصلاحيات):');
        if (pass === '100qwe') {
            db.payments.splice(payIndex, 1);
            showNotification('تم إلغاء تسجيل الدفع الشهري بنجاح', 'warning');
        } else {
            showNotification('كلمة المرور غير صحيحة، لم يتم الإلغاء', 'error');
            return;
        }
    } else {
        db.payments.push({
            id: Date.now(),
            studentId,
            month: new Date().getMonth() + 1,
            year: new Date().getFullYear(),
            amount: db.settings.monthlyFee || 0,
            date: new Date().toISOString(),
            category: 'اشتراك شهري',
            cycleId: db.settings.activeCycle
        });
        addToQueue(studentId, 'payment');
        showNotification('تم تسجيل الدفع بنجاح ✅');
    }
    db.save();
    renderPortalAttendance();
    renderSubscriptionTracker();
    renderFinances();
    renderMonthlySubscriptionTables();
    updateDashboardStats();
}

function removeAttendance(attId) {
    if (!confirm('هل تريد حذف سجل الحضور هذا؟')) return;
    db.attendance = db.attendance.filter(a => a.id !== attId);
    db.save();
    renderPortalAttendance();
    showNotification('تم حذف سجل الحضور', 'warning');
}

function renderQuickAttendance() {
    const today = new Date().toLocaleDateString('en-CA');
    const list = document.getElementById('quick-attendance-list');
    if (!list) return;

    const groupStudents = db.students.filter(s => s.grade == currentGrade && s.groupId == currentGroupId);
    const groupStudentIds = groupStudents.map(s => s.id);

    const presentToday = db.attendance.filter(a => {
        const aDate = new Date(a.date).toLocaleDateString('en-CA');
        return aDate === today && groupStudentIds.includes(a.studentId) && a.status === 'present';
    }).reverse();

    list.innerHTML = presentToday.map(att => {
        const s = db.students.find(x => x.id === att.studentId);
        if (!s) return '';
        return `
            <tr class="fade-in">
                <td><strong>${s.name}</strong></td>
                <td style="font-family:monospace;">${new Date(att.date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</td>
                <td><span class="status-badge" style="background:#dcfce7; color:#166534">حاضر</span></td>
                <td style="text-align:center;">
                    <button class="btn" style="color:var(--danger); padding:5px;" onclick="removeAttendance(${att.id})"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `;
    }).join('') || '<tr><td colspan="4" style="text-align:center; padding:2rem;">لم يتم تسجيل حضور للمجموعة الحالية بعد</td></tr>';
}

function endSessionAndMarkAbsent() {
    if (!activePortalGroupId) {
        showNotification('لم يتم تحديد مجموعة نشطة', 'error');
        return;
    }

    const groupObj = db.groups.find(g => g.id == activePortalGroupId);
    const groupName = groupObj ? groupObj.name : 'هذه المجموعة';

    if (!confirm(`هل تريد إنهاء الجلسة وتسجيل الغياب لطلاب (${groupName}) غير المسجلين؟`)) return;

    const today = new Date().toISOString().split('T')[0];

    // Students already marked present or absent TODAY
    const recordedIds = db.attendance
        .filter(a => a.date.startsWith(today))
        .map(a => a.studentId);

    // Students in the ACTIVE GROUP of the CURRENT GRADE who aren't recorded yet
    const absentees = db.students.filter(s =>
        s.grade == currentGrade &&
        s.groupId == activePortalGroupId &&
        !recordedIds.includes(s.id)
    );

    absentees.forEach(s => {
        db.attendance.push({
            id: Date.now() + Math.random(),
            studentId: s.id,
            groupId: activePortalGroupId,
            date: new Date().toISOString(),
            status: 'absent'
        });
        addToQueue(s.id, 'absence');
    });

    db.save();
    showNotification(`تم إنهاء الجلسة. سجل الغياب للمجموعة: ${absentees.length}`, 'success');

    // Cleanup
    activePortalGroupId = null;
    exitPortalMode();
    showSection('absence');
}

// --- 7. WhatsApp Bot Engine ---
function saveTemplates() {
    waTemplates.welcome = document.getElementById('tpl-welcome').value;
    waTemplates.absence = document.getElementById('tpl-absence').value;
    waTemplates.payment = document.getElementById('tpl-payment').value;
    localStorage.setItem('edu_wa_templates', JSON.stringify(waTemplates));
    showNotification('تم حفظ القوالب بنجاح');
}

// --- Hall of Fame Logic ---
function renderHallOfFame() {
    const podiumArea = document.getElementById('podium-area');
    const hallList = document.getElementById('hall-list');
    if (!podiumArea || !hallList) return;

    // Calculate Performance for all students
    const performance = db.students.map(s => {
        const attCount = db.attendance.filter(a => a.studentId === s.id && a.status === 'present').length;
        const marks = db.scores.filter(sc => sc.studentId === s.id);
        const avgMark = marks.length > 0
            ? (marks.reduce((sum, m) => sum + (m.mark / (db.exams.find(e => e.id === m.examId)?.maxMarks || 100)), 0) / marks.length) * 100
            : 0;

        return {
            ...s,
            score: (s.points) + (attCount * 10) + avgMark,
            avgMark: Math.round(avgMark),
            attCount
        };
    }).sort((a, b) => b.score - a.score);

    // Render Podium (Top 3)
    const top3 = performance.slice(0, 3);
    const podiumHtml = [
        // Rank 2 (Left)
        top3[1] ? `
            <div class="podium-item podium-rank-2 fade-in" style="animation-delay: 0.2s;">
                <div class="avatar" style="width:60px; height:60px; margin: 0 auto 10px;">${top3[1].name.charAt(0)}</div>
                <div style="font-weight:700;">${top3[1].name.split(' ')[0]}</div>
                <div style="font-size:0.8rem; color:var(--text-muted)">${Math.round(top3[1].score)} نقطة</div>
                <div class="podium-name">🥈 المركز الثاني</div>
            </div>` : '',
        // Rank 1 (Center)
        top3[0] ? `
            <div class="podium-item podium-rank-1 fade-in">
                <i class="fas fa-crown crown"></i>
                <div class="avatar" style="width:80px; height:80px; font-size:2rem; margin: 0 auto 10px; border: 4px solid #ffd700;">${top3[0].name.charAt(0)}</div>
                <div style="font-weight:800; font-size:1.1rem;">${top3[0].name.split(' ')[0]}</div>
                <div style="font-size:0.9rem; color:var(--primary-dark)">${Math.round(top3[0].score)} نقطة</div>
                <div class="podium-name">🥇 بطل الشهر</div>
            </div>` : '',
        // Rank 3 (Right)
        top3[2] ? `
            <div class="podium-item podium-rank-3 fade-in" style="animation-delay: 0.4s;">
                <div class="avatar" style="width:50px; height:50px; margin: 0 auto 10px;">${top3[2].name.charAt(0)}</div>
                <div style="font-weight:700;">${top3[2].name.split(' ')[0]}</div>
                <div style="font-size:0.8rem; color:var(--text-muted)">${Math.round(top3[2].score)} نقطة</div>
                <div class="podium-name">🥉 المركز الثالث</div>
            </div>` : ''
    ].join('');
    podiumArea.innerHTML = podiumHtml;

    // Render Table (Top 10)
    hallList.innerHTML = performance.slice(0, 10).map((s, idx) => `
        <tr class="fade-in" style="animation-delay: ${idx * 0.1}s">
            <td><span style="font-weight:800; color:var(--primary)">#${idx + 1}</span></td>
            <td><strong>${s.name}</strong></td>
            <td><span class="points-tag" style="margin-bottom:0">${s.points} 💎</span></td>
            <td>${s.avgMark}%</td>
            <td>
                <button class="btn" style="padding: 5px 10px; background:var(--vibrant-orange); color:white; font-size:0.7rem;" onclick="generateCertificate(${s.id})">
                    <i class="fas fa-certificate"></i> شهادة
                </button>
                <button class="btn" style="padding: 5px 10px; background:var(--bg-light); font-size:0.7rem;" onclick="viewDetailedProfile(${s.id})">
                    <i class="fas fa-user-circle"></i> بروفايل
                </button>
            </td>
        </tr>
    `).join('') || '<tr><td colspan="5" style="text-align:center;">لا يوجد بيانات كافية للتصنيف</td></tr>';
}

// --- Certificate Management Section ---
function initCertificatesSection() {
    const select = document.getElementById('cert-select-student');
    if (!select) return;

    // STRICTLY filter by active grade AND current group context
    const groupStudents = db.students.filter(s =>
        String(s.grade) === String(currentGrade) &&
        String(s.groupId) === String(currentGroupId)
    );
    const sortedStudents = groupStudents.sort((a, b) => a.name.localeCompare(b.name, 'ar'));

    select.innerHTML = '<option value="">-- اختر اسم الطالب --</option>' +
        sortedStudents.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
}

function generateCertificateFromSelect() {
    const studentId = document.getElementById('cert-select-student').value;
    if (!studentId) {
        showNotification('يرجى اختيار طالب أولاً', 'error');
        return;
    }
    generateCertificate(parseInt(studentId));
}

function sendCongratulationWA() {
    const studentId = document.getElementById('cert-select-student').value;
    if (!studentId) {
        showNotification('يرجى اختيار طالب أولاً', 'error');
        return;
    }
    const s = db.students.find(x => x.id == studentId);
    if (!s) return;

    // User requested message: "ابنكم متفوق وهذه شهادة منا له"
    const text = `السلام عليكم.. يَسرنا إعلامكم أن ابنكم الطالب المتميز *${s.name}* قد حقق تفوقاً باهراً في دروسه، وهذه شهادة تقدير وتفوق منا له تقديراً لمجهوده الرائع 🎉🏆. نسأل الله له دوام التوفيق والنجاح.`;

    window.open(`https://wa.me/2${s.parentPhone}?text=${encodeURIComponent(text)}`, '_blank');
}
let currentSelectedExamId = null;
let currentMarksFilter = 'all';

function generateCertificate(studentId) {
    let s;
    if (studentId) {
        s = db.students.find(x => x.id == studentId);
    } else {
        const profileName = document.getElementById('prof-name')?.innerText?.trim();
        if (profileName) {
            s = db.students.find(x => x.name.trim() === profileName);
        }
    }

    if (!s) {
        showNotification('يرجى اختيار طالب أولاً لإصدار الشهادة', 'error');
        return;
    }

    // Academic Data
    const marks = db.scores.filter(sc => sc.studentId == s.id);
    let totalPerc = 0;
    marks.forEach(m => {
        const ex = db.exams.find(e => e.id == m.examId);
        const max = ex ? ex.maxMarks : 100;
        totalPerc += (m.mark / max);
    });

    const avgMark = marks.length > 0 ? Math.round((totalPerc / marks.length) * 100) : 0;
    const gradeObj = gradesList.find(g => String(g.id) === String(s.grade));
    const gradeName = gradeObj ? gradeObj.name : '---';

    // Fill Modal
    document.getElementById('cert-student-name').innerText = s.name;
    document.getElementById('cert-avg').innerText = `${avgMark}%`;
    document.getElementById('cert-points').innerText = s.points || 0;
    document.getElementById('cert-grade').innerText = gradeName;
    document.getElementById('cert-date').innerText = new Date().toLocaleDateString('ar-EG');

    // Add data attribute for later capture
    document.getElementById('certificate-modal').dataset.studentId = s.id;

    toggleModal('certificate-modal', true);
}

async function sendNewCertificate(recipient) {
    const studentId = document.getElementById('certificate-modal').dataset.studentId;
    if (!studentId) {
        // If not in modal, check from select
        const selId = document.getElementById('cert-select-student').value;
        if (!selId) return showNotification('يرجى اختيار طالب أولاً', 'error');
        // Generate first to fill data
        generateCertificate(selId);
    }

    const s = db.students.find(x => x.id == (studentId || document.getElementById('cert-select-student').value));
    if (!s) return;

    showNotification('جاري تجهيز الشهادة ونسخها... يرجى الانتظار ⏳', 'success');

    const area = document.getElementById('certificate-printable-area');
    try {
        const canvas = await html2canvas(area, { scale: 2, useCORS: true });
        canvas.toBlob(async (blob) => {
            try {
                const item = new ClipboardItem({ "image/png": blob });
                await navigator.clipboard.write([item]);

                const phone = recipient === 'parent' ? s.parentPhone : s.phone;
                const msg = `ألف مبروك للطالب المتميز *${s.name}* بمناسبة تفوقه الأكاديمي! 🏆\nمرفق لسيادتكم شهادة تقدير من منصة *الأمين في اللغة العربية*.\n_(يمكنك ضغط Ctrl+V في المحادثة لإرسال صورة الشهادة فوراً)_`;

                showNotification('✅ تم نسخ الشهادة للحافظة! يمكنك الآن الضغط على Ctrl+V في واتساب', 'success');

                setTimeout(() => {
                    window.open(`https://wa.me/2${phone}?text=${encodeURIComponent(msg)}`, '_blank');
                }, 1000);
            } catch (err) {
                console.error(err);
                showNotification('عذراً، متصفحك لا يدعم نسخ الصور المباشر. يمكنك طباعة الشهادة يدوياً.', 'error');
            }
        });
    } catch (e) {
        console.error(e);
        showNotification('خطأ في معالجة الشهادة', 'error');
    }
}

function printCertificate() {
    const inner = document.getElementById('certificate-printable-area').innerHTML;
    const printWindow = window.open('', '_blank', 'width=1000,height=800');

    printWindow.document.write(`
        <html dir="rtl">
        <head>
            <title>طباعة الشهادة</title>
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
            <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700;900&display=swap" rel="stylesheet">
            <style>
                body { font-family: 'Tajawal', sans-serif; margin: 0; padding: 0; background: #fff; display: flex; align-items: center; justify-content: center; height: 100vh; overflow: hidden; }
                #printable-area { width: 100%; height: 100%; }
                @media print {
                    @page { size: landscape; margin: 0; }
                    body { -webkit-print-color-adjust: exact; margin: 0; padding: 0; }
                }
            </style>
        </head>
        <body>
            <div id="printable-area">${inner}</div>
            <script>
                window.onload = () => {
                    setTimeout(() => {
                        window.print();
                        window.close();
                    }, 500);
                }
            </script>
        </body>
        </html>
    `);
    printWindow.document.close();
}


function addToQueue(studentId, type, customText = null) {
    const s = db.students.find(x => x.id === studentId);
    if (!s) return;

    let text = customText || waTemplates[type] || "";
    text = text.replace('[[name]]', s.name).replace('[[points]]', s.points);

    db.waQueue.push({
        id: Date.now(),
        studentId,
        phone: s.parentPhone,
        text,
        type
    });
    db.save();
    if (document.getElementById('whatsapp-section').style.display === 'block') renderWAQueue();
}

function renderWABot() {
    document.getElementById('tpl-welcome').value = waTemplates.welcome;
    document.getElementById('tpl-absence').value = waTemplates.absence;
    document.getElementById('tpl-payment').value = waTemplates.payment;
    renderWAQueue();
}

function renderWAQueue() {
    const list = document.getElementById('wa-queue-list');
    const badge = document.getElementById('pending-messages');
    if (badge) badge.innerText = db.waQueue.length;
    if (!list) return;

    list.innerHTML = db.waQueue.map(item => {
        const s = db.students.find(x => x.id === item.studentId);
        const typeLabels = {
            'absence': { label: 'غـياب ❌', color: 'var(--danger)' },
            'welcome': { label: 'تـرحيب ✅', color: 'var(--accent)' },
            'payment': { label: 'دفـع 💰', color: 'var(--vibrant-orange)' }
        };
        const typeInfo = typeLabels[item.type] || { label: 'عـام', color: 'var(--primary)' };

        return `
            <div class="card" style="margin-bottom: 0.5rem; padding: 1rem; border-right: 5px solid ${typeInfo.color}; background: #f8fafc;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div style="text-align:right">
                        <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
                            <strong>إلى: ${s ? s.name : 'طالب'}</strong>
                            <span class="status-badge" style="background:${typeInfo.color}15; color:${typeInfo.color}; border:1px solid ${typeInfo.color}30; padding:2px 8px;">${typeInfo.label}</span>
                        </div>
                        <small style="color:var(--text-muted)">(${item.phone}) - ${item.text.substring(0, 60)}...</small>
                    </div>
                    <div style="display:flex; gap:8px;">
                        <button class="btn btn-primary" style="padding:6px 12px; background:var(--accent);" onclick="sendFromQueue(${item.id})">
                            <i class="fab fa-whatsapp"></i> إرسال
                        </button>
                        <button class="btn" style="padding:6px 12px; background:white; border:1px solid #ddd;" onclick="removeFromQueue(${item.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).reverse().join('') || `
        <div style="text-align:center; padding:3rem; opacity:0.5;">
            <i class="fas fa-check-double" style="font-size:3rem; margin-bottom:1rem;"></i>
            <p>لا توجد رسائل معلقة</p>
        </div>
    `;
}

function handleBarcodeGrading(val) {
    if (!val) return;
    const clean = val.trim();
    const student = db.students.find(s => s.qrCode === clean || clean.includes(s.qrCode));
    if (student && clean.length >= 4) {
        processFastScan(clean);
        const input = document.getElementById('barcode-grading-entry');
        if (input) {
            input.value = '';
            setTimeout(() => {
                if (input) {
                    input.value = '';
                    input.focus();
                }
            }, 10);
        }
    }
}

function handleBarcodeAttendance(val) {
    if (!val) return;
    const clean = val.trim();
    const student = db.students.find(s => s.qrCode === clean || clean.includes(s.qrCode));
    if (student && clean.length >= 4) {
        processScan(clean);
        const input = document.getElementById('barcode-attendance-entry');
        if (input) {
            input.value = '';
            setTimeout(() => {
                if (input) {
                    input.value = '';
                    input.focus();
                }
            }, 10);
        }
    }
}

function sendFromQueue(id) {
    const item = db.waQueue.find(x => x.id === id);
    if (!item) return;
    window.open(`https://wa.me/2${item.phone}?text=${encodeURIComponent(item.text)}`, '_blank');
    removeFromQueue(id);
}

function removeFromQueue(id) {
    db.waQueue = db.waQueue.filter(x => x.id !== id);
    db.save();
    renderWAQueue();
}

function clearQueue() {
    if (!confirm('هل تريد مسح كافة الرسائل المعلقة؟')) return;
    db.waQueue = [];
    db.save();
    renderWAQueue();
}

function addToQueueBatch() {
    const grade = document.getElementById('batch-grade').value;
    const text = document.getElementById('batch-text').value;
    if (!text) return;

    const targets = grade === 'all' ? db.students : db.students.filter(s => s.grade === grade);
    targets.forEach(s => addToQueue(s.id, 'batch', text));
    showNotification(`تمت إضافة ${targets.length} رسالة إلى الطابور`);
    document.getElementById('batch-text').value = '';
    renderWAQueue();
}

// --- 8. Analytics (Chart.js) ---
function exitPortalMode() {
    document.getElementById('portal-overlay').style.display = 'none';
    if (portalScanner) {
        try {
            portalScanner.stop();
        } catch (e) { }
    }
}



// --- 7. Fast Grading AI Engine ---
let fastGradingScanner = null;
let currentFastStudent = null;

function initFastGrading() {
    const examSelect = document.getElementById('fast-exam-select');
    const groupSelect = document.getElementById('fast-group-select');
    if (!examSelect || !groupSelect) return;

    // Filter Exams by current grade
    const exams = db.exams.filter(e => String(e.grade) === String(currentGrade));
    examSelect.innerHTML = '<option value="">-- اختر الامتحان --</option>' +
        exams.map(e => `<option value="${e.id}">${e.title} (درجة: ${e.maxMarks})</option>`).join('');

    // Filter Groups by current grade
    const groups = db.groups.filter(g => String(g.grade) === String(currentGrade));
    groupSelect.innerHTML = '<option value="">-- اختر المجموعة --</option>' +
        groups.map(g => `<option value="${g.id}" ${String(g.id) === String(currentGroupId) ? 'selected' : ''}>${g.name}</option>`).join('');

    // Add event listeners for auto-refresh
    examSelect.onchange = () => {
        updateFastExamMax();
        renderFastHistory();
        renderFastPendingList();
    };
    groupSelect.onchange = () => {
        renderFastPendingList();
    };

    renderFastHistory();
    renderFastPendingList();

    if (!fastGradingScanner) fastGradingScanner = new Html5Qrcode("fast-reader");
    fastGradingScanner.start({ facingMode: "environment" }, { fps: 20, qrbox: 250 }, processFastScan).catch(err => {
        console.error("Scanner failed", err);
        showNotification("تعذر تشغيل الكاميرا - يرجى التأكد من الصلاحيات", "error");
    });
}

function markRemainingAsExamAbsent() {
    const examId = document.getElementById('fast-exam-select').value;
    const groupId = document.getElementById('fast-group-select').value;

    if (!examId || !groupId) {
        showNotification('يرجى اختيار الامتحان والمجموعة أولاً', 'warning');
        return;
    }

    const examObj = db.exams.find(e => e.id == examId);
    const groupObj = db.groups.find(g => g.id == groupId);

    if (!confirm(`هل تريد تسجيل "غائب" لجميع طلاب مجموعة (${groupObj.name}) الذين لم يتم رصد درجاتهم في امتحان (${examObj.title})؟`)) return;

    // Students in this group and grade
    const groupStudents = db.students.filter(s => String(s.grade) === String(currentGrade) && String(s.groupId) === String(groupId));

    // Students who already have a record for this exam
    const recordedStudentIds = db.scores.filter(sc => sc.examId == examId).map(sc => sc.studentId);

    let count = 0;
    groupStudents.forEach(s => {
        if (!recordedStudentIds.includes(s.id)) {
            db.scores.push({
                id: Date.now() + Math.random(),
                studentId: s.id,
                examId: parseInt(examId),
                mark: -1,
                date: new Date().toISOString()
            });
            count++;
        }
    });

    db.save();
    showNotification(`تم تسجيل غياب ${count} طالب بنجاح`, 'success');
    renderFastHistory();
    renderFastPendingList();
}

function processFastScan(token) {
    if (typeof token === 'object' && token.decodedText) token = token.decodedText;
    const cleanToken = token.trim();

    // 1. Find the student
    let student = db.students.find(s => s.qrCode === cleanToken);
    if (!student) {
        student = db.students.find(s => cleanToken.includes(s.qrCode) || s.qrCode.includes(cleanToken));
    }

    if (!student) {
        showNotification('طالب غير مسجل', 'warning');
        return;
    }

    // 2. Prevent Re-scan flicker
    if (currentFastStudent && currentFastStudent.id === student.id) return;

    // 3. Grade Check
    if (String(student.grade) !== String(currentGrade)) {
        const studentGradeObj = gradesList.find(g => g.id == student.grade);
        playSound('error');
        showNotification(`🛑 خطأ: الطالب ${student.name} مقيد في (${studentGradeObj ? studentGradeObj.name : student.grade}).`, 'error');
        return;
    }

    // 4. Group Warning (Relaxed to warning like attendance)
    if (String(student.groupId) !== String(currentGroupId)) {
        const studentGroupObj = db.groups.find(g => g.id == student.groupId);
        showNotification(`⚠️ تنبيه: الطالب ${student.name} مقيد في مجموعة (${studentGroupObj ? studentGroupObj.name : 'أخرى'})`, 'warning');
    }

    currentFastStudent = student;
    const examId = document.getElementById('fast-exam-select').value;
    const exam = db.exams.find(e => e.id == examId);

    const infoSide = document.getElementById('fast-student-info');
    infoSide.innerHTML = `
        <div class="fade-in" style="text-align:center; padding: 2rem;">
            <div class="avatar" style="width:100px; height:100px; font-size:2.5rem; margin: 0 auto 1.5rem; background:var(--primary); color:white; border-radius:50%; display:flex; align-items:center; justify-content:center;">${student.name.charAt(0)}</div>
            <h2 style="margin-bottom:0.5rem;">${student.name}</h2>
            <p style="color:var(--primary); font-weight:700; font-size:1.1rem; margin-bottom:1rem;">رصد امتحان: ${exam ? exam.title : '---'}</p>
            
            <div class="form-group">
                <label style="font-weight:800; font-size:1.2rem; color:var(--primary);">أدخل الدرجة (من ${exam ? exam.maxMarks : '??'}):</label>
                <input type="number" id="fast-mark-input" autofocus class="form-input" 
                       style="font-size: 2.5rem; height: 80px; text-align: center; border: 3px solid var(--primary); border-radius: 20px;"
                       onkeyup="if(event.key === 'Enter') submitFastGrade()">
            </div>
            
            <button class="btn btn-primary" style="width:100%; height:60px; font-size:1.2rem; border-radius:15px; margin-top:1rem;" onclick="submitFastGrade()">
                رصد الدرجة الآن <i class="fas fa-check-double"></i>
            </button>
            <p style="margin-top:1rem; font-size:0.8rem; color:var(--text-muted);">أو استخدم ماسح الباركود للانتقال للطالب التالي</p>
        </div>
    `;

    setTimeout(() => {
        const input = document.getElementById('fast-mark-input');
        if (input) input.focus();
    }, 150);

    playSound('success');
    showNotification(`تم التعرف على: ${student.name}`);
}

function updateFastExamMax() {
    const examId = document.getElementById('fast-exam-select').value;
    const exam = db.exams.find(e => e.id == examId);
    if (exam) {
        document.getElementById('fast-max-marks').value = exam.maxMarks;
    }
    renderFastHistory();
}

function submitFastGrade() {
    const examId = document.getElementById('fast-exam-select').value;
    const inputEl = document.getElementById('fast-mark-input');
    const rawVal = inputEl ? inputEl.value.trim() : '';

    if (!examId) return showNotification('برجاء اختيار الامتحان أولاً', 'error');

    // --- MANUAL ENTRY SUPPORT ---
    // If the input value looks like a student ID and it's a manual Enter (not a scan burst handled by global listener)
    const cleanVal = rawVal.trim();
    const possibleStudent = db.students.find(s => s.qrCode === cleanVal);

    if (possibleStudent && cleanVal.length >= 4) {
        document.getElementById('fast-mark-input').value = '';
        processFastScan(cleanVal);
        return;
    }

    if (!currentFastStudent) return showNotification('برجاء مسح كود الطالب أولاً أو اختيار اسم يدوي', 'warning');
    if (!rawVal) return showNotification('يرجى إدخال درجة الطالب', 'error');

    const mark = parseFloat(rawVal);
    if (isNaN(mark)) return showNotification('يرجى إدخال درجة صحيحة', 'error');

    processAndSaveGrade(currentFastStudent, examId, mark);

    // After manual Enter, clear and wait for next scan
    currentFastStudent = null;
    if (inputEl) inputEl.value = "";

    document.getElementById('fast-student-info').innerHTML = `
        <div style="text-align: center; color: var(--accent); padding-top: 5rem;">
            <i class="fas fa-qrcode" style="font-size: 4rem; display: block; margin-bottom: 1rem; opacity: 0.3;"></i>
            <p>تم الحفظ.. وجه الكاميرا أو استخدم المسح لورقة الطالب التالي...</p>
        </div>
    `;
    updateDashboardStats();
}

function processAndSaveGrade(studentObj, examId, mark) {
    const exam = db.exams.find(e => e.id == examId);
    const maxMarksInput = document.getElementById('fast-max-marks');
    const currentMax = maxMarksInput ? parseFloat(maxMarksInput.value) : (exam ? exam.maxMarks : 100);
    if (exam && exam.maxMarks !== currentMax) {
        exam.maxMarks = currentMax;
    }

    db.scores.push({
        id: Date.now() + Math.random(),
        examId: parseInt(examId),
        studentId: studentObj.id,
        mark: mark,
        date: new Date().toISOString()
    });

    studentObj.points = (studentObj.points || 0) + 5;
    db.save();

    showNotification(`تم رصد ${mark} لـ ${studentObj.name} ✅`, 'success');
    renderFastHistory();
    renderFastPendingList();
}


function printFastGradingReport() {
    const examId = document.getElementById('fast-exam-select').value;
    if (!examId) { showNotification('اختر الامتحان أولاً لطباعة تقريره', 'error'); return; }

    const exam = db.exams.find(e => e.id == examId);
    const scores = db.scores.filter(s => s.examId == examId);

    let reportHtml = `
        <div style="direction: rtl; font-family: 'Tajawal', sans-serif; padding: 20px;">
            <h1 style="text-align: center; color: #4f46e5;">تقرير نتائج: ${exam.title}</h1>
            <p style="text-align: center; color: #64748b;">الدرجة النهائية: ${exam.maxMarks} | التاريخ: ${new Date().toLocaleDateString('ar-EG')}</p>
            <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                <thead>
                    <tr style="background: #f1f5f9;">
                        <th style="border: 1px solid #e2e8f0; padding: 12px;">اسم الطالب</th>
                        <th style="border: 1px solid #e2e8f0; padding: 12px;">الدرجة</th>
                        <th style="border: 1px solid #e2e8f0; padding: 12px;">الحالة</th>
                    </tr>
                </thead>
                <tbody>
                    ${scores.map(s => {
        const st = db.students.find(x => x.id === s.studentId);
        const percent = (s.mark / exam.maxMarks) * 100;
        return `
                            <tr>
                                <td style="border: 1px solid #e2e8f0; padding: 10px;">${st ? st.name : '---'}</td>
                                <td style="border: 1px solid #e2e8f0; padding: 10px; text-align: center;">${s.mark} / ${exam.maxMarks}</td>
                                <td style="border: 1px solid #e2e8f0; padding: 10px; text-align: center; font-weight: bold; color: ${percent >= 50 ? '#10b981' : '#ef4444'}">
                                    ${percent >= 50 ? 'ناجح' : 'راسب'}
                                </td>
                            </tr>
                        `;
    }).join('')}
                </tbody>
            </table>
        </div>
    `;

    const printWin = window.open('', '_blank');
    printWin.document.write(`<html><head><title>تقرير النتائج</title></head><body>${reportHtml}</body></html>`);
    printWin.document.close();
    setTimeout(() => {
        printWin.print();
        printWin.close();
    }, 500);
}

function renderFastHistory() {
    const examId = document.getElementById('fast-exam-select').value;
    const historyList = document.getElementById('fast-history-list');
    if (!historyList) return;

    if (!examId) {
        historyList.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:2rem; opacity:0.5;">يرجى اختيار امتحان لعرض السجل</td></tr>';
        return;
    }

    const scores = db.scores.filter(s => s.examId == examId).reverse().slice(0, 15);

    historyList.innerHTML = scores.map(s => {
        const student = db.students.find(x => x.id === s.studentId);
        const isAbsent = s.mark === -1;
        return `
            <tr class="fade-in">
                <td><strong>${student ? student.name : 'طالب'}</strong></td>
                <td>
                    <span style="font-weight:800; font-size:1.1rem; color:${isAbsent ? 'var(--danger)' : 'var(--primary)'}">
                        ${isAbsent ? 'غائب' : s.mark}
                    </span>
                </td>
                <td>${new Date(s.id).toLocaleTimeString('ar-EG')}</td>
                <td>
                    <button class="btn" style="color:var(--danger); padding:4px;" onclick="deleteScore(${s.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('') || '<tr><td colspan="4" style="text-align:center; padding:2rem;">لا يوجد رصد لهذا الامتحان حالياً</td></tr>';
}

function renderFastPendingList() {
    const examId = document.getElementById('fast-exam-select').value;
    const groupId = document.getElementById('fast-group-select').value;
    const list = document.getElementById('fast-pending-list');
    const countEl = document.getElementById('fast-pending-count');

    if (!list || !countEl) return;
    if (!examId || !groupId) {
        list.innerHTML = '<tr><td colspan="3" style="text-align:center; padding:2rem; opacity:0.5;">يرجى اختيار المجموعة لفلترة المتبقيين</td></tr>';
        countEl.innerText = '0';
        return;
    }

    // Students in this group
    const groupStudents = db.students.filter(s => String(s.groupId) === String(groupId));
    // Students who already have a score
    const recordedIds = db.scores.filter(sc => sc.examId == examId).map(sc => sc.studentId);

    const pendingStudents = groupStudents.filter(s => !recordedIds.includes(s.id));
    countEl.innerText = pendingStudents.length;

    list.innerHTML = pendingStudents.map(s => `
        <tr class="fade-in">
            <td>${s.name}</td>
            <td style="font-family:monospace; color:var(--text-muted);">${s.qrCode}</td>
            <td style="text-align:center;">
                <button class="btn btn-primary" style="padding:4px 12px; font-size:0.75rem; background:var(--danger);" onclick="markStudentExamAbsentDirect(${s.id}, ${examId})">
                    تسجيل غياب
                </button>
            </td>
        </tr>
    `).join('') || '<tr><td colspan="3" style="text-align:center; padding:2rem; color:var(--accent); font-weight:700;">✅ اكتمل رصد جميع طلاب المجموعة!</td></tr>';
}

function markStudentExamAbsentDirect(studentId, examId) {
    db.scores.push({
        id: Date.now(),
        studentId: studentId,
        examId: parseInt(examId),
        mark: -1,
        date: new Date().toISOString()
    });
    db.save();
    showNotification('تم تسجيل الطالب غائب');
    renderFastHistory();
    renderFastPendingList();
}

function deleteScore(scoreId) {
    if (!confirm('هل تريد حذف هذه الدرجة؟')) return;
    db.scores = db.scores.filter(s => s.id !== scoreId);
    db.save();
    showNotification('تم الحذف');
    renderFastHistory();
    renderFastPendingList();
}

function openGradingArchive() {
    const container = document.getElementById('grading-archive-list');
    if (!container) return;

    // Get all exams that have scores for the current grade
    const myExams = db.exams.filter(e => String(e.grade) === String(currentGrade)).reverse();

    container.innerHTML = myExams.map(ex => {
        const scores = db.scores.filter(s => s.examId === ex.id);
        const attended = scores.filter(s => s.mark !== -1).length;
        const absent = scores.filter(s => s.mark === -1).length;

        return `
            <div class="card archive-card" style="padding: 1.5rem; text-align: center; border: 2px solid var(--border);">
                <div style="font-weight: 800; font-size: 1.3rem; margin-bottom: 0.5rem; color: var(--primary);">${ex.title}</div>
                <div style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 1rem;">
                    <i class="fas fa-users"></i> إجمالي: ${attended + absent} <br>
                    <span style="color:var(--accent)">${attended} حاضر</span> | <span style="color:var(--danger)">${absent} غائب</span>
                </div>
                <button class="btn btn-primary" style="width:100%;" onclick="toggleModal('grading-archive-modal', false); openMarksModal(${ex.id})">
                    <i class="fas fa-eye"></i> عرض النتائج
                </button>
            </div>
        `;
    }).join('') || '<p style="text-align:center; padding:3rem; grid-column:span 3; opacity:0.5;">لا يوجد امتحانات مؤرشفة بعد</p>';

    toggleModal('grading-archive-modal', true);
}


function renderExams() {
    const list = document.getElementById('exams-list');
    if (!list) return;

    // Students in the active group
    const groupStudents = db.students.filter(s => s.grade == currentGrade && s.groupId == currentGroupId);
    const groupStudentIds = groupStudents.map(s => s.id);

    // Filter exams to those belonging to our active grade 
    // AND (either matching this group Specifically OR are general grade-wide/archived exams)
    const exams = db.exams.filter(e =>
        String(e.grade) === String(currentGrade) &&
        (!e.groupId || String(e.groupId) === String(currentGroupId))
    );
    list.innerHTML = exams.map(e => {
        // Filter scores to ONLY those belonging to our active group's students
        const groupScores = db.scores.filter(s => s.examId === e.id && groupStudentIds.includes(s.studentId));
        const validScores = groupScores.filter(s => s.mark !== -1);

        const avg = validScores.length > 0 ? (validScores.reduce((sum, s) => sum + s.mark, 0) / validScores.length).toFixed(1) : 0;
        return `
            <tr>
                <td><strong>${e.title}</strong></td>
                <td>${new Date(e.id).toLocaleDateString('ar-EG')}</td>
                <td>${e.maxMarks || 100}</td>
                <td><span class="status-badge" style="background:#f0f9ff; color:#0369a1">${avg} / ${e.maxMarks || 100}</span></td>
                <td style="text-align:center;">
                    <button class="btn btn-primary" style="background:var(--accent); color:white; padding:5px 15px;" onclick="openMarksModal(${e.id})">
                        عرض النتائج <i class="fas fa-chart-line"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('') || '<tr><td colspan="5" style="text-align:center; padding:2rem;">لا توجد امتحانات مضافة في هذا الصف</td></tr>';
}

function handleAddExam() {
    const title = document.getElementById('modal-exam-title').value;
    const marks = parseInt(document.getElementById('modal-exam-marks').value);
    if (!title || !marks) return;
    db.exams.push({
        id: Date.now(),
        title,
        maxMarks: marks,
        grade: currentGrade,
        groupId: currentGroupId // Tag exam with current group context
    });
    db.save();
    renderExams();
    toggleModal('exam-modal', false);
    document.getElementById('modal-exam-title').value = '';
    document.getElementById('modal-exam-marks').value = '';
    showNotification('تم إنشاء الامتحان بنجاح');
}

function openMarksModal(id) {
    currentSelectedExamId = id;
    currentMarksFilter = 'all';
    renderMarksModalContent();
    toggleModal('marks-modal', true);
}

function filterMarks(status) {
    currentMarksFilter = status;
    renderMarksModalContent();
}

function renderMarksModalContent() {
    const id = currentSelectedExamId;
    const ex = db.exams.find(e => e.id === id);
    if (!ex) return;

    document.getElementById('marks-exam-title').innerText = `نتائج: ${ex.title}`;
    const container = document.getElementById('marks-entry-container');

    const groupStudents = db.students.filter(s => String(s.grade) === String(currentGrade) && String(s.groupId) === String(currentGroupId));
    const groupStudentIds = groupStudents.map(s => s.id);

    let scores = db.scores.filter(s => s.examId === id && groupStudentIds.includes(s.studentId));

    if (currentMarksFilter === 'present') {
        scores = scores.filter(s => s.mark !== -1);
    } else if (currentMarksFilter === 'absent') {
        scores = scores.filter(s => s.mark === -1);
    }

    container.innerHTML = scores.map(s => {
        const st = db.students.find(x => x.id === s.studentId);
        const displayMark = s.mark === -1 ? '<span class="status-badge" style="background:#fee2e2; color:#991b1b">غائب</span>' : `<b>${s.mark}</b> / ${ex.maxMarks}`;
        return `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:1rem; border-bottom:1px solid #eee;">
                <span>${st ? st.name : 'طالب'}</span>
                <span>${displayMark}</span>
            </div>
        `;
    }).join('') || '<p style="text-align:center; padding:2rem; opacity:0.5;">لا يوجد طلاب في هذا التصنيف</p>';
}

function printExamResults(examId, filter = 'all') {
    const ex = db.exams.find(e => e.id === examId);
    if (!ex) return;

    const groupStudents = db.students.filter(s => String(s.grade) === String(currentGrade) && String(s.groupId) === String(currentGroupId));
    const groupStudentIds = groupStudents.map(s => s.id);
    let scores = db.scores.filter(s => s.examId === examId && groupStudentIds.includes(s.studentId));

    if (filter === 'present') {
        scores = scores.filter(s => s.mark !== -1);
    } else if (filter === 'absent') {
        scores = scores.filter(s => s.mark === -1);
    }

    const printWindow = window.open('', '_blank');
    let html = `
        <html dir="rtl">
        <head>
            <title>كشف درجات: ${ex.title}</title>
            <style>
                @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700&display=swap');
                body { font-family: 'Tajawal', sans-serif; padding: 20mm; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 12px; text-align: right; }
                th { background-color: #f1f5f9; }
                .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 15px; }
                .absent { color: red; font-weight: bold; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>كشف درجات ${ex.title}</h1>
                <p>الصف: ${gradesList.find(g => String(g.id) === String(currentGrade))?.name || '---'} | المجموعة: ${db.groups.find(g => String(g.id) === String(currentGroupId))?.name || '---'}</p>
                <p>الحالة: ${filter === 'all' ? 'الكل' : (filter === 'present' ? 'الحاضرين' : 'الغائبين')}</p>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>م</th>
                        <th>اسم الطالب</th>
                        <th>الدرجة</th>
                        <th>ملاحظات</th>
                    </tr>
                </thead>
                <tbody>
    `;

    scores.forEach((s, idx) => {
        const st = db.students.find(x => x.id === s.studentId);
        const markText = s.mark === -1 ? '<span class="absent">غائب</span>' : s.mark;
        html += `
            <tr>
                <td>${idx + 1}</td>
                <td>${st ? st.name : '---'}</td>
                <td>${markText} / ${ex.maxMarks}</td>
                <td></td>
            </tr>
        `;
    });

    html += `
                </tbody>
            </table>
            <div style="margin-top: 50px; display: flex; justify-content: space-between;">
                <p>توقيع المحاضر: ........................</p>
                <p>تاريخ الكشف: ${new Date().toLocaleDateString('ar-EG')}</p>
            </div>
            <script>window.onload = () => { window.print(); window.close(); }</script>
        </body>
        </html>
    `;
    printWindow.document.write(html);
}

// --- 8. AI & Analytics Core Engine ---
function runAIAnalytics() {
    const dropoutRiskEl = document.getElementById('ai-dropout-risk');
    const risingStarsEl = document.getElementById('ai-rising-stars');
    const avgEngagementEl = document.getElementById('ai-avg-engagement');
    const riskList = document.getElementById('ai-risk-list');

    if (!dropoutRiskEl) return;

    let dropoutCount = 0;
    let starCount = 0;
    let totalEng = 0;

    // Filter strictly to current group
    const activeStudents = db.students.filter(s => s.grade == currentGrade && s.groupId == currentGroupId);
    const studentAnalyses = activeStudents.map(s => analyzeStudent(s.id));

    // Stats
    dropoutCount = studentAnalyses.filter(a => a.riskLevel === 'CRITICAL' || a.riskLevel === 'HIGH').length;
    starCount = studentAnalyses.filter(a => a.academicTrend === 'IMPROVING').length;
    totalEng = studentAnalyses.reduce((sum, a) => sum + a.engagementScore, 0) / (activeStudents.length || 1);

    dropoutRiskEl.innerText = dropoutCount;
    risingStarsEl.innerText = starCount;
    avgEngagementEl.innerText = `${Math.round(totalEng)}%`;

    // Risk Table Rendering
    const riskyStudents = studentAnalyses
        .filter(a => a.riskScore > 40)
        .sort((a, b) => b.riskScore - a.riskScore);

    riskList.innerHTML = riskyStudents.map(a => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:1rem; border-bottom:1px solid var(--border); background:${a.riskLevel === 'CRITICAL' ? '#fff1f2' : 'transparent'}">
            <div>
                <strong>${a.name}</strong> <span class="status-badge" style="background:${a.riskColor}; color:white">${a.riskLevel}</span>
                <br><small style="color:var(--text-muted)">${a.recommendation}</small>
            </div>
            <button class="btn" onclick="viewDetailedProfile(${a.id})" style="background:var(--primary); color:white; padding:5px 12px;">مراجعة</button>
        </div>
    `).join('') || '<p style="padding:1rem;">لا يوجد مخاطر مكتشفة حالياً. العمل يسير بشكل ممتاز! ✅</p>';

    initAnalyticsCharts();
}

function analyzeStudent(id) {
    const s = db.students.find(x => x.id === id);
    if (!s) return null;

    const atts = db.attendance.filter(a => a.studentId === id);
    const marks = db.scores.filter(sc => sc.studentId === id);

    // 1. Attendance Risk (Weight: 60%)
    const today = new Date();
    const last30Days = new Date(today.setDate(today.getDate() - 30)).toISOString();
    const recentAtts = atts.filter(a => a.date >= last30Days);
    const attendanceRate = (recentAtts.length / 8) * 100; // Assuming 8 sessions/month
    const attRisk = Math.max(0, 100 - attendanceRate);

    // Check for consecutive absences
    const sortedAtts = atts.sort((a, b) => new Date(b.date) - new Date(a.date));
    let gapSessions = 0;
    if (sortedAtts.length > 0) {
        const lastSessionDate = new Date(sortedAtts[0].date);
        const daysSince = Math.floor((new Date() - lastSessionDate) / (1000 * 60 * 60 * 24));
        gapSessions = Math.floor(daysSince / 3); // Approx 3 days per session
    } else {
        gapSessions = 5; // Long term absence if never attended
    }

    // 2. Academic Risk (Weight: 30%)
    let academicTrend = 'STABLE';
    let gradeRisk = 0;
    const validMarks = marks.filter(m => m.mark !== -1);
    if (validMarks.length >= 2) {
        const latest = validMarks[validMarks.length - 1].mark;
        const previous = validMarks[validMarks.length - 2].mark;
        if (latest < previous) academicTrend = 'DECLINING';
        if (latest > previous + 5) academicTrend = 'IMPROVING';

        const avg = validMarks.reduce((sum, m) => sum + m.mark, 0) / validMarks.length;
        if (latest < avg * 0.8) gradeRisk = 50;
    }
    // Boost risk if the student has multiple exam absences
    const examAbsenceCount = marks.filter(m => m.mark === -1).length;
    if (examAbsenceCount >= 2) gradeRisk += 20;

    // 3. Engagement Score (Based on points/shop)
    const engagementScore = Math.min(100, (s.points / 100) * 100);

    // Final Risk Calculation
    let riskScore = (attRisk * 0.6) + (gradeRisk * 0.3) + (gapSessions * 10);
    riskScore = Math.min(100, riskScore);

    let riskLevel = 'LOW';
    let riskColor = '#10b981';
    let recommendation = 'الاستمرار في التحفيز';

    if (riskScore > 30) { riskLevel = 'MEDIUM'; riskColor = '#f59e0b'; recommendation = 'ملاحظة النشاط في الحصص القادمة'; }
    if (riskScore > 60) { riskLevel = 'HIGH'; riskColor = '#f97316'; recommendation = 'يرجى الاتصال بولي الأمر فوراً'; }
    if (riskScore > 85 || gapSessions >= 3) { riskLevel = 'CRITICAL'; riskColor = '#ef4444'; recommendation = 'خطر الانقطاع النهائي! مطلوب مقابلة شخصية'; }

    return {
        id: s.id,
        name: s.name,
        riskScore,
        riskLevel,
        riskColor,
        academicTrend,
        engagementScore,
        recommendation,
        gapSessions
    };
}

function initAnalyticsCharts() {
    const grades = { '1': 0, '2': 0, '3': 0 };
    db.students.forEach(s => grades[s.grade]++);

    new Chart(document.getElementById('grade-chart-canvas').getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: ['الصف الأول', 'الصف الثاني', 'الصف الثالث'],
            datasets: [{
                data: [grades['1'], grades['2'], grades['3']],
                backgroundColor: ['#4f46e5', '#10b981', '#f59e0b']
            }]
        }
    });

    const income = db.attendance.length * 50;
    const exp = db.expenses.reduce((sum, e) => sum + e.amount, 0);
    new Chart(document.getElementById('finance-chart-canvas').getContext('2d'), {
        type: 'bar',
        data: {
            labels: ['الإيرادات', 'المصروفات'],
            datasets: [{
                label: 'جنية مصري',
                data: [income, exp],
                backgroundColor: ['#10b981', '#ef4444']
            }]
        }
    });
}

// --- 7. GLOBAL SCANNER ENGINE (ROBUST & SMART) ---
let scannerBuffer = '';
let scannerLastKeyTime = 0;

window.addEventListener('keydown', (e) => {
    // Avoid interference with natural typing in long textareas
    if (e.target.tagName === 'TEXTAREA') return;

    const now = Date.now();

    // Sequence speed check: Real hardware scanners are extremely fast (< 30ms between keys)
    const isFast = (now - scannerLastKeyTime) < 100;

    // Reset buffer if this is a new "manual" typing attempt
    if (!isFast) {
        scannerBuffer = '';
    }

    if (e.key === 'Enter') {
        const code = scannerBuffer.trim();
        if (code.length >= 4) {
            // Find student to verify this is a valid scan
            const student = db.students.find(s => s.qrCode === code || code.includes(s.qrCode));
            if (student) {
                e.preventDefault();
                e.stopPropagation();

                // If focus is in a mark input, clear it to prevent the ID from leaking in
                if (e.target.tagName === 'INPUT') {
                    e.target.value = '';
                }

                handleGlobalScanDispatch(student.qrCode);
                scannerBuffer = '';
                return;
            }
        }
        scannerBuffer = '';
        return;
    }

    // Capture alphanumeric only for the buffer
    if (e.key.length === 1) {
        scannerBuffer += e.key;
        scannerLastKeyTime = now;

        // Smart matching for scanners that don't send "Enter"
        if (scannerBuffer.length >= 6) {
            const student = db.students.find(s => s.qrCode === scannerBuffer);
            if (student) {
                // Give it a tiny delay to catch any suffix before dispatching
                setTimeout(() => {
                    if (scannerBuffer !== "") {
                        handleGlobalScanDispatch(scannerBuffer);
                        scannerBuffer = '';
                    }
                }, 50);
            }
        }
    }
});

/** Global Dispatcher with UI Intelligence **/
function handleGlobalScanDispatch(code) {
    const isGrading = document.getElementById('fast-grading-section').style.display === 'block';
    const isFollowup = document.getElementById('followup-section').style.display === 'block';

    // 1. AUTO-SAVE (Context: Fast Grading)
    // If scanning student B while a mark for student A is typed, SAVE student A first.
    if (isGrading && currentFastStudent) {
        const inputEl = document.getElementById('fast-mark-input');
        const examId = document.getElementById('fast-exam-select').value;
        const markVal = inputEl ? inputEl.value.trim() : "";
        if (markVal !== "" && !isNaN(parseFloat(markVal))) {
            processAndSaveGrade(currentFastStudent, examId, parseFloat(markVal));
        }
    }

    // 2. AUTO-OPEN PROFILE (Visual Confirmation)
    // Always show the Smart Card for visual feedback when scanning (unless in specific modes that have their own UI)
    const s = db.students.find(x => x.qrCode === code || (code.length >= 8 && code.includes(x.qrCode)));
    if (s && !isGrading) {
        openSmartCard(s.id);
    }

    // 3. LOGIC DISPATCH
    if (isGrading) {
        processFastScan(code);
    } else if (isFollowup) {
        handleExamAttendanceScan(code);
    } else {
        processScan(code);
    }

    // UI Monitor Ping
    const mon = document.getElementById('scanner-monitor');
    if (mon) {
        mon.style.display = 'block';
        mon.innerHTML = `<i class='fas fa-barcode' style='color:#10b981'></i> جاري المعالجة: <span style='color:#fff'>${code}</span>`;
        setTimeout(() => mon.style.display = 'none', 1500);
    }
}

function processScan(token) {
    if (typeof token === 'object' && token.decodedText) token = token.decodedText;
    const cleanToken = token.trim();
    let student = db.students.find(s => s.qrCode === cleanToken);
    if (!student) {
        student = db.students.find(s => cleanToken.includes(s.qrCode) || s.qrCode.includes(cleanToken));
    }

    if (!student) {
        showNotification(`كود غير مسجل: ${cleanToken}`, 'warning');
        return;
    }

    // --- STRICT CONTEXT CHECK: Only allow students from CURRENT GRADE ---
    if (String(student.grade) !== String(currentGrade)) {
        const studentGradeObj = gradesList.find(g => g.id == student.grade);
        playSound('error');
        showNotification(`🛑 خطأ: الطالب ${student.name} مقيد في (${studentGradeObj ? studentGradeObj.name : 'سنة أخرى'}). يرجى التبديل للسنة الدراسية الصحيحة أولاً.`, 'error');
        return;
    }

    // --- STRICT GROUP CHECK ---
    const sessionGroupId = activePortalGroupId || currentGroupId;
    if (String(student.groupId) !== String(sessionGroupId)) {
        const studentGroupObj = db.groups.find(g => g.id == student.groupId);
        playSound('error');
        showNotification(`⚠️ تنبيه: الطالب ${student.name} مقيد في مجموعة (${studentGroupObj ? studentGroupObj.name : 'أخرى'}) وليس في هذه المجموعة.`, 'warning');
        // We warn but allow attendance if it's the right grade, but blocks grading.
    }

    // 3. Success! Visual feedback for the teacher
    const mon = document.getElementById('scanner-monitor');
    if (mon) {
        mon.innerHTML = `<i class='fas fa-check-double' style='color:#10b981'></i> تم التعرف: <span style='color:#fff'>${student.name}</span>`;
    }

    // --- NEW: Always open Smart Card for visual confirmation as requested ---
    openSmartCard(student.id);

    const todayStr = new Date().toLocaleDateString('en-CA');

    // --- NEW: Block Scanning if subscription is not active ---
    if (!db.settings.isMonthlyActive) {
        playSound('error');
        showNotification('🛑 تنبيه: يرجى تفعيل "بدء الاشتراك" من قسم الخزينة أولاً لتتمكن من رصد الحضور', 'error');
        return;
    }

    // --- 4. Permanent Attendance Logic (Unified) ---
    // (sessionGroupId already declared above)

    // Check for existing record today (regardless of status)
    let todayRecord = db.attendance.find(a =>
        a.studentId === student.id &&
        new Date(a.date).toLocaleDateString('en-CA') === todayStr
    );

    if (todayRecord) {
        if (todayRecord.status === 'present') {
            // Already marked present today, just give feedback
            showNotification(`تم رصد حضور ${student.name} مسبقاً`, 'warning');
        } else {
            // Was marked 'absent', now they are here! Update the record
            todayRecord.status = 'present';
            todayRecord.date = new Date().toISOString();
            todayRecord.groupId = sessionGroupId;
            student.points = (student.points || 0) + 5;
            showNotification(`تم تحديث حالة ${student.name} إلى حاضر ✅`, 'success');
        }
    } else {
        // First record for today
        db.attendance.push({
            id: Date.now(),
            studentId: student.id,
            groupId: sessionGroupId,
            date: new Date().toISOString(),
            status: 'present'
        });
        student.points = (student.points || 0) + 5;
        showNotification(`تم رصد حضور: ${student.name} ✅`, 'success');
    }

    // --- 5. Mode Specific Logic ---
    const isAttendanceSection = document.getElementById('attendance-section').style.display === 'block';

    const hasPaidCurrentCycle = db.payments.some(p =>
        p.studentId === student.id &&
        p.category === 'اشتراك شهري' &&
        p.cycleId === db.settings.activeCycle
    );
    // --- 5. Session List Sync ---
    const alreadyInSession = currentSessionAttendance.some(s => s.id === student.id);
    if (!alreadyInSession) {
        currentSessionAttendance.unshift({ ...student, scanTime: new Date().toISOString() });
        db.currentSessionAttendance = currentSessionAttendance; // Persistent sync
        renderSessionTable();
    }

    // Group Warning
    const studentGroup = db.groups.find(g => g.id == student.groupId);
    if (student.groupId != sessionGroupId) {
        showNotification(`⚠️ تنبيه: ${student.name} ينتمي لمجموعة (${studentGroup ? studentGroup.name : 'أخرى'})`, 'warning');
    }

    // 5. Smart Handout Distribution Integration
    if (activeHandoutId) {
        const alreadyHasHandout = db.studentHandouts.some(sh => sh.studentId === student.id && sh.handoutId === activeHandoutId);
        if (!alreadyHasHandout) {
            db.studentHandouts.push({
                id: Date.now(),
                studentId: student.id,
                handoutId: activeHandoutId,
                date: new Date().toISOString()
            });
            showNotification(`تم تسليم الملزمة لـ ${student.name}`, 'success');
        }
    }

    // 6. Reward Points (This was moved inside the !alreadyPresentToday check above for daily uniqueness)
    // student.points += 5; // Removed as points are now handled above
    db.save();

    // --- NEW: Add to session table immediately on scan as requested ---
    // (Already handled above if in attendance section, but ensuring it's here for unconditional scan logic if needed)
    if (document.getElementById('attendance-section').style.display !== 'block') {
        currentSessionAttendance.unshift({ ...student, scanTime: new Date().toISOString() });
        db.currentSessionAttendance = currentSessionAttendance; // Persistent sync
        renderSessionTable();
    }

    // Auto-update Absence Report if visible
    if (document.getElementById('absence-section').style.display === 'block') {
        generateAbsenceReport();
    }

    // 7. Open Smart Card UI
    openSmartCard(student.id);

    // Voice Feedback
    playSound('success');
    speakName(student.name);
}

function searchStudentSmart(query) {
    const results = document.getElementById('attendance-manual-results');
    if (!query || query.trim().length < 1) {
        results.style.display = 'none';
        results.innerHTML = '';
        return;
    }

    // Get active context robustly using unified keys
    const activeGrade = currentGrade || localStorage.getItem('edu_active_grade');
    const activeGroup = currentGroupId || localStorage.getItem('edu_active_group');

    if (!activeGroup || activeGroup === 'all') {
        results.style.display = 'block';
        results.innerHTML = '<div class="result-item" style="color:var(--danger); justify-content:center;">⚠️ يرجى اختيار مجموعة أولاً من قائمة المجموعات أو لوحة التحكم</div>';
        return;
    }

    // Normalize Arabic for inclusive search
    const normalize = (text) => {
        return String(text)
            .replace(/[أإآ]/g, 'ا')
            .replace(/ة/g, 'ه')
            .replace(/ى/g, 'ي')
            .toLowerCase()
            .trim();
    };

    const q = normalize(query);

    // --- NEW: Block Search selection if subscription is not active ---
    if (!db.settings.isMonthlyActive) {
        results.style.display = 'block';
        results.innerHTML = '<div class="result-item" style="color:var(--danger); justify-content:center;">⚠️ يرجى تفعيل الاشتراك من الخزينة أولاً</div>';
        return;
    }

    const matchedStudents = db.students.filter(s => {
        return String(s.grade) === String(activeGrade) &&
            String(s.groupId) === String(activeGroup) &&
            (normalize(s.name).includes(q) || String(s.qrCode).startsWith(query));
    }).slice(0, 5);

    if (matchedStudents.length > 0) {
        results.style.display = 'block';
        results.innerHTML = matchedStudents.map(s => `
            <div class="result-item" onclick="recordQuickAction(${s.id}, 'attendance'); openSmartCard(${s.id});">
                <div style="text-align:right;">
                    <div style="font-weight:700; color:var(--primary);">${s.name}</div>
                    <div style="font-size:0.75rem; color:var(--text-muted);">${s.qrCode}</div>
                </div>
                <i class="fas fa-plus-circle" style="color:var(--accent);"></i>
            </div>
        `).join('');
    } else {
        results.style.display = 'block';
        results.innerHTML = '<div class="result-item" style="color:var(--text-muted); justify-content:center;">لا يوجد نتائج لهذه المجموعة</div>';
    }
}

function openSmartCard(studentId) {
    const s = db.students.find(x => x.id == studentId);
    if (!s) return;

    // Reset Search
    document.getElementById('attendance-manual-results').style.display = 'none';
    document.getElementById('manual-student-entry').value = '';

    // 1. Fetch History & Context (Check latest archived session first)
    const todayStr = new Date().toLocaleDateString('en-CA');
    const groupSessions = (db.absenceSessions || [])
        .filter(sess => String(sess.groupId) === String(s.groupId) && new Date(sess.date).toLocaleDateString('en-CA') !== todayStr)
        .sort((a, b) => new Date(b.date) - new Date(a.date));

    let lastAttStatus = null;
    if (groupSessions.length > 0) {
        const lastSession = groupSessions[0];
        if (lastSession.presentIds && lastSession.presentIds.includes(s.id)) lastAttStatus = 'present';
        else if (lastSession.absentIds && lastSession.absentIds.includes(s.id)) lastAttStatus = 'absent';
        else if (lastSession.presentNames && lastSession.presentNames.includes(s.name)) lastAttStatus = 'present';
        else if (lastSession.absenteeNames && lastSession.absenteeNames.includes(s.name)) lastAttStatus = 'absent';
    }

    const lastAttFromLegacy = db.attendance
        .filter(a => a.studentId == s.id && new Date(a.date).toLocaleDateString('en-CA') !== todayStr)
        .sort((a, b) => new Date(b.date) - new Date(a.date))[0];

    // Determine the status to display
    const finalStatus = lastAttStatus || (lastAttFromLegacy ? lastAttFromLegacy.status : null);

    const currentCycleId = db.settings.activeCycle;
    const isPaid = db.payments.some(p =>
        p.studentId == s.id &&
        p.category === 'اشتراك شهري' &&
        p.cycleId == currentCycleId
    );

    // 2. Render Card
    const container = document.getElementById('smart-card-content');
    if (!container) return;

    container.innerHTML = `
        <div style="text-align: center; padding: 0.5rem;">
            <div class="avatar" style="width: 100px; height: 100px; font-size: 3rem; margin: 0 auto 1rem; background: var(--bg-hover); color: var(--accent); border: 2px solid var(--accent);">
                ${s.name.charAt(0)}
            </div>
            <h2 style="margin-bottom: 0.5rem; color: var(--text-main);">${s.name}</h2>
            <div style="display:flex; justify-content:center; gap:8px; margin-bottom:1.5rem;">
                <span class="status-badge" style="background:var(--bg-light);">كود: ${s.qrCode}</span>
                <span class="status-badge" style="background:#fef3c7; color:#92400e;">${s.points || 0} نقطة 💎</span>
            </div>

            <div class="grid" style="grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem;">
                <div class="card" style="padding:1rem; border:2px solid ${finalStatus === 'absent' ? 'var(--danger)' : 'var(--accent)'};">
                    <small style="color:var(--text-muted)">الحصة السابقة</small>
                    <div style="font-weight:700; color:${finalStatus === 'absent' ? 'var(--danger)' : 'var(--accent)'}">${finalStatus ? (finalStatus === 'present' ? 'حضور ✅' : 'غياب ❌') : 'أول حضور'}</div>
                </div>
                <div class="card" style="padding:1rem; border:2px solid ${isPaid ? 'var(--accent)' : 'var(--danger)'};">
                    <small style="color:var(--text-muted)">اشتراك الشهر</small>
                    <div style="font-weight:700; color:${isPaid ? 'var(--accent)' : 'var(--danger)'}">${isPaid ? 'خالص ✅' : 'غير خالص ⏳'}</div>
                </div>
            </div>

            <!-- Quick Action Buttons -->
            <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 1rem;">
                <button class="btn btn-payment" style="height: 70px; border-radius: 12px; font-size: 1.3rem; width: 100%;"
                    onclick="recordQuickAction(${s.id}, 'payment')">
                    <i class="fas fa-money-bill-wave"></i> دفع
                </button>
            </div>

            <button class="btn" style="width:100%; height:50px; background:var(--bg-light); border-radius:15px; border: 1px solid var(--border);" 
                onclick="toggleModal('smart-card-modal', false)">إغلاق النافذة</button>
        </div>
    `;

    // Apply session mode if a session is currently running to allow non-blocking scanning
    const overlay = document.getElementById('smart-card-modal');
    if (isLessonCodingActive && !isLessonCodingPaused) {
        overlay.classList.add('session-mode');
    } else {
        overlay.classList.remove('session-mode');
    }

    toggleModal('smart-card-modal', true);
}

// Function to handle the new action buttons
function recordQuickAction(studentId, action) {
    const s = db.students.find(x => x.id == studentId);
    if (!s) return;

    const todayStr = new Date().toLocaleDateString('en-CA');
    const activeGroup = currentGroupId || localStorage.getItem('edu_active_group');

    // --- NEW: Block Quick Action if subscription is not active ---
    if (!db.settings.isMonthlyActive) {
        playSound('error');
        showNotification('🛑 تنبيه: يرجى تفعيل "بدء الاشتراك" من قسم الخزينة أولاً لتتمكن من رصد الحضور', 'error');
        return;
    }

    // 1. Handle Attendance
    if (action === 'attendance' || action === 'both') {
        db.attendance.push({
            id: Date.now(),
            studentId: s.id,
            groupId: activeGroup,
            date: new Date().toISOString(),
            status: 'present'
        });
        s.points = (s.points || 0) + 5;

        // Push to session table immediately - NO MORE DUPLICATE CHECKS
        currentSessionAttendance.unshift({ ...s, scanTime: new Date().toISOString() });
        renderSessionTable();
        showNotification(`تم تسجيل حضور: ${s.name} ✅`, 'success');

        // Voice Feedback
        if (action === 'attendance') {
            playSound('success');
            speakName(s.name);
        }
    }

    // 2. Handle Payment
    if (action === 'payment' || action === 'both') {
        const hasPaid = db.payments.some(p =>
            p.studentId === s.id &&
            p.category === 'اشتراك شهري' &&
            p.cycleId === db.settings.activeCycle
        );

        if (!hasPaid) {
            if (!db.settings.activeCycle) {
                // Auto start cycle if not exists
                db.settings.isMonthlyActive = true;
                db.settings.activeCycle = Date.now();
                db.settings.monthlyFee = db.settings.monthlyFee || 100; // default
            }

            db.payments.push({
                id: Date.now() + 1, // small offset to avoid duplicate ID
                studentId: s.id,
                amount: db.settings.monthlyFee,
                month: new Date().getMonth() + 1,
                year: new Date().getFullYear(),
                date: new Date().toISOString(),
                category: 'اشتراك شهري',
                cycleId: db.settings.activeCycle
            });
            db.save();
            showNotification(`تم تسجيل دفع الاشتراك لـ ${s.name} 💸`, 'success');

            // Voice Feedback
            playSound('success');
            if (action === 'both') speakName(`${s.name}. تم تسجيل الحضور والدفع`);
            else speakName(`${s.name}. تم تسجيل الدفع`);
        } else {
            showNotification(`الطالب دفع الاشتراك مسبقاً`, 'warning');
            playSound('error');
        }
    }

    db.save();
    // Don't close if we just wanted to mark both and see updated state
    // but for search results, we want to stay open, so we handle modal elsewhere if needed.
    // However, for consistency with 'attendance' which is now called from search:
    if (action !== 'attendance') {
        toggleModal('smart-card-modal', false);
    }

    // Refresh UI
    renderQuickAttendance();
    updateDashboardStats();
    if (document.getElementById('payments-section').style.display === 'block') {
        renderFinances();
    }
}


// Helper for legacy payment flow
function handleSmartCardPayment(studentId) {
    toggleMonthlyPayment(studentId); // Assuming collectMonthlyPayment is the function to handle payment
    openSmartCard(studentId); // Refresh card to show updated payment status
}

function viewDetailedProfile(id) {
    const s = db.students.find(x => x.id === id);
    if (!s) return;

    const group = db.groups.find(g => g.id == s.groupId);
    document.getElementById('prof-name').innerText = s.name;
    const jDateRaw = s.joinDate || s.id; // Use id as fallback for old records
    const jDateObj = new Date(jDateRaw);
    const jDateStr = jDateObj.toLocaleDateString('ar-EG');
    document.getElementById('prof-info').innerText = `المجموعة: ${group ? group.name : '---'} | هاتف: ${s.phone} | انضم في: ${jDateStr}`;

    const atts = db.attendance.filter(a => a.studentId === s.id).reverse();
    const marks = db.scores.filter(sc => sc.studentId === s.id).reverse();
    const payments = db.payments.filter(p => p.studentId === s.id).reverse();

    // 1. Calculate General Attendance
    document.getElementById('prof-attendance').innerText = atts.filter(a => a.status === 'present').length;
    document.getElementById('prof-points').innerText = s.points;

    // 2. Calculate Exam Stats (Since Registration)
    // Filter exams for this grade and after joining
    const studentJoinTimestamp = jDateObj.getTime();
    const relevantExams = db.exams.filter(e => e.grade == s.grade && e.id >= (studentJoinTimestamp - 86400000));
    const examsAttended = marks.length;
    const examsMissed = Math.max(0, relevantExams.length - examsAttended);

    const attendedEl = document.getElementById('prof-exams-attended');
    const totalEl = document.getElementById('prof-exams-total');
    const missedEl = document.getElementById('prof-exams-missed');

    if (attendedEl) attendedEl.innerText = examsAttended;
    if (totalEl) totalEl.innerText = relevantExams.length;
    if (missedEl) missedEl.innerText = examsMissed;

    // Attendance Log
    const attLog = document.getElementById('prof-attendance-log');
    attLog.innerHTML = atts.map(a => {
        const d = new Date(a.date);
        const statusText = a.status === 'present' ? 'حاضر' : (a.status === 'absent' ? 'غائب' : 'تأخير');
        const statusColor = a.status === 'present' ? 'var(--accent)' : 'var(--danger)';
        return `<tr>
            <td>${d.toLocaleDateString('ar-EG')}</td>
            <td>${d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</td>
            <td><span style="color:${statusColor}; font-weight:bold;">${statusText}</span></td>
        </tr>`;
    }).join('') || '<tr><td colspan="3" style="text-align:center; padding:1rem;">لا يوجد سجل حضور</td></tr>';

    // Payment Log
    const payLog = document.getElementById('prof-payment-log');
    payLog.innerHTML = payments.map(p => `<tr>
        <td>شهر ${p.month}</td>
        <td>${new Date(p.date).toLocaleDateString('ar-EG')}</td>
        <td>${p.amount || 'تم السداد'}</td>
    </tr>`).join('') || '<tr><td colspan="3" style="text-align:center; padding:1rem;">لا يوجد سجل مدفوعات</td></tr>';

    const avg = marks.length > 0
        ? Math.round(marks.reduce((sum, m) => sum + (m.mark / (db.exams.find(e => e.id === m.examId)?.maxMarks || 100)) * 100, 0) / marks.length)
        : 0;
    document.getElementById('prof-avg-mark').innerText = `${avg}%`;

    const sList = document.getElementById('prof-scores-list');
    sList.innerHTML = marks.map(m => {
        const ex = db.exams.find(e => e.id === m.examId);
        return `<li style="padding:0.75rem; border-bottom:1px solid #f1f5f9; display:flex; justify-content:space-between;">
            <strong>${ex ? ex.title : 'امتحان'}</strong>
            <span style="font-weight:700; color:var(--primary);">${m.mark} / ${ex ? ex.maxMarks : '-'}</span>
        </li>`;
    }).join('') || '<li>لا يوجد سجل امتحانات</li>';

    const hList = document.getElementById('prof-handouts-list');
    hList.innerHTML = db.studentHandouts.filter(sh => sh.studentId === s.id).map(sh => {
        const h = db.handouts.find(x => x.id === sh.handoutId);
        return `<li style="padding:0.5rem; border-bottom:1px solid #eee;"><i class="fas fa-check-circle" style="color:var(--accent)"></i> ${h ? h.title : 'ملزمة'}</li>`;
    }).join('') || '<li>لم يستلم ملازم بعد</li>';

    const analysis = analyzeStudent(s.id);
    const aiReport = document.getElementById('prof-ai-report');
    if (aiReport) {
        aiReport.innerHTML = `
            <div style="padding:10px; border-radius:8px; border-right:4px solid ${analysis.riskColor}; background:white; margin-bottom:10px;">
                <strong>مستوى الخطر:</strong> <span style="color:${analysis.riskColor}">${analysis.riskLevel} (${Math.round(analysis.riskScore)}%)</span><br>
                <strong>توقعات الحضور:</strong> ${analysis.gapSessions > 0 ? `غائب لـ ${analysis.gapSessions} حصص متتالية` : 'ملتزم بالحضور'}<br>
                <strong>التوجه الأكاديمي:</strong> ${analysis.academicTrend === 'IMPROVING' ? '🚀 في تحسن' : (analysis.academicTrend === 'DECLINING' ? '⚠️ تراجع في المستوى' : 'مستوى ثابت')}<br>
            </div>
            <div style="background:var(--primary); color:white; padding:10px; border-radius:8px; font-size:0.9rem;">
                <i class="fas fa-lightbulb"></i> <strong>توصية AI:</strong> ${analysis.recommendation}
            </div>
        `;
    }

    toggleModal('profile-modal', true);
}

// --- System Helpers ---
function showNotification(msg, type = 'success') {
    const n = document.createElement('div');
    n.className = 'fade-in';
    n.style = `position:fixed; bottom:30px; left:30px; background:${type === 'success' ? '#10b981' : (type === 'warning' ? '#f59e0b' : '#ef4444')}; color:#fff; padding:1.2rem 2.5rem; border-radius:16px; z-index:10000; box-shadow:0 10px 25px rgba(0,0,0,0.2); font-weight:700;`;
    n.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'}"></i> ${msg}`;
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 4000);
}

function toggleModal(id, show) {
    const el = document.getElementById(id);
    if (el) el.style.display = show ? 'flex' : 'none';
}

function generatePrintCard(id) {
    const s = db.students.find(x => x.id === id);
    if (!s) return;

    // Store active student ID for thermal printing
    document.getElementById('print-modal').dataset.studentId = id;

    // Fetch the actual grade name instead of ID
    const gradeObj = gradesList.find(g => String(g.id) === String(s.grade));
    const gradeName = gradeObj ? gradeObj.name : 'طالب';

    document.getElementById('print-name').innerText = s.name;
    document.getElementById('print-grade').innerText = gradeName;
    document.getElementById('print-code-text').innerText = s.qrCode;
    setTimeout(() => {
        JsBarcode("#barcode-canvas", s.qrCode, {
            format: "EAN13",
            width: 2.5,
            height: 80,
            displayValue: true,
            fontSize: 22,
            flat: true,
            margin: 10,
            background: "#ffffff",
            lineColor: "#000000"
        });
    }, 200);
    toggleModal('print-modal', true);
}

function printCurrentCardThermal() {
    const studentId = document.getElementById('print-modal').dataset.studentId;
    if (!studentId) return;
    const student = db.students.find(s => String(s.id) === String(studentId));
    const thermalWidth = document.getElementById('thermal-width-select')?.value || '80mm';
    if (student) generatePrintableIDCards([student], 'thermal', thermalWidth);
}

// Focus navigation using Enter key
document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) {
        const form = e.target.closest('.modal-content') || e.target.closest('.card') || document.body;
        const focusable = Array.from(form.querySelectorAll('input, select, textarea')).filter(el => {
            return !el.disabled && el.style.display !== 'none' && el.type !== 'hidden';
        });

        const index = focusable.indexOf(e.target);
        if (index > -1 && index < focusable.length - 1) {
            e.preventDefault();
            focusable[index + 1].focus();
            if (focusable[index + 1].select) focusable[index + 1].select();
        }
    }
});
// --- Lesson Coding Session Functions ---
function startLessonCoding() {
    isLessonCodingActive = true;
    isLessonCodingPaused = false;
    currentSessionAttendance = [];

    document.getElementById('start-session-btn').style.display = 'none';
    document.getElementById('pause-session-btn').style.display = 'inline-flex';
    document.getElementById('resume-session-btn').style.display = 'none';
    document.getElementById('end-session-btn').style.display = 'inline-flex';
    document.getElementById('session-status-badge').style.display = 'block';
    document.getElementById('current-session-container').style.display = 'block';

    renderSessionTable();
    showNotification('تم بدء جلسة تشفير الحصة بنجاح 🚀', 'success');
}

function pauseLessonCoding() {
    isLessonCodingPaused = true;
    document.getElementById('pause-session-btn').style.display = 'none';
    document.getElementById('resume-session-btn').style.display = 'inline-flex';
    document.getElementById('session-status-badge').innerHTML = `
        <span class="status-badge" style="background: rgba(245, 158, 11, 0.2); color: var(--warning); padding: 0.5rem 1.5rem; font-size: 1rem;">
            <i class="fas fa-pause-circle" style="font-size: 0.7rem; margin-left: 5px;"></i> التشفير متوقف مؤقتاً...
        </span>`;
    showNotification('تم إيقاف التشفير مؤقتاً ⏸️');
}

function resumeLessonCoding() {
    isLessonCodingPaused = false;
    document.getElementById('pause-session-btn').style.display = 'inline-flex';
    document.getElementById('resume-session-btn').style.display = 'none';
    document.getElementById('session-status-badge').innerHTML = `
        <span class="status-badge" style="background: rgba(16, 185, 129, 0.2); color: var(--accent); padding: 0.5rem 1.5rem; font-size: 1rem;">
            <i class="fas fa-circle" style="font-size: 0.7rem; margin-left: 5px;"></i> جلسة تشفير نشطة الآن...
        </span>`;
    showNotification('تم استئناف تشفير الحصة 🚀');
}

function renderSessionTable() {
    const list = document.getElementById('session-attendance-list');
    const count = document.getElementById('session-count');
    if (!list) return;

    // Show Stats Grid if session active or list has items
    const statsGrid = document.getElementById('session-stats-grid');
    if (statsGrid) statsGrid.style.display = currentSessionAttendance.length > 0 ? 'grid' : 'none';

    // Calculate Stats
    const total = currentSessionAttendance.length;
    let paidCount = 0;
    let totalMoney = 0;

    currentSessionAttendance.forEach(s => {
        const hasPaid = db.payments.some(p =>
            p.studentId === s.id &&
            p.category === 'اشتراك شهري' &&
            p.cycleId === db.settings.activeCycle
        );
        if (hasPaid) {
            paidCount++;
            totalMoney += db.settings.monthlyFee;
        }
    });

    // Update Stats Display
    if (count) count.innerText = total;
    if (document.getElementById('stat-session-total')) document.getElementById('stat-session-total').innerText = total;
    if (document.getElementById('stat-session-paid')) document.getElementById('stat-session-paid').innerText = paidCount;
    if (document.getElementById('stat-session-money')) document.getElementById('stat-session-money').innerHTML = `${totalMoney} <small>ج.م</small>`;

    list.innerHTML = currentSessionAttendance.map((s, index) => `
        <tr class="fade-in">
            <td><strong>${s.name}</strong></td>
            <td>${new Date(s.scanTime).toLocaleTimeString('ar-EG')}</td>
            <td style="text-align:center;">
                <div style="display:flex; gap:5px; justify-content:center;">
                    <button class="btn" style="background:var(--bg-light); color:var(--primary); padding:5px 12px; font-size:0.8rem;" onclick="openSmartCard(${s.id})">
                        <i class="fas fa-id-card"></i>
                    </button>
                    <button class="btn" style="color:var(--danger); padding:5px;" onclick="removeFromSession(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('') || '<tr><td colspan="3" style="text-align:center; padding:2rem;">لا يوجد طلاب في جلسة التشفير</td></tr>';

    // --- NEW: Render Absence List for current group ---
    const absenceList = document.getElementById('session-absence-list');
    const absenceCount = document.getElementById('session-absence-count');
    if (absenceList) {
        const activeGroup = activePortalGroupId || currentGroupId;
        const presentIds = currentSessionAttendance.map(s => s.id);

        const absentees = db.students.filter(s =>
            String(s.grade) === String(currentGrade) &&
            String(s.groupId) === String(activeGroup) &&
            !presentIds.includes(s.id)
        );

        if (absenceCount) absenceCount.innerText = absentees.length;

        absenceList.innerHTML = absentees.map(s => {
            const group = db.groups.find(g => g.id == s.groupId);
            return `
                <tr>
                    <td><strong>${s.name}</strong></td>
                    <td>${group ? group.name : '---'}</td>
                    <td style="text-align:center;">
                        <div style="display:flex; gap:5px; justify-content:center;">
                            <button class="btn" style="background:var(--bg-light); color:var(--accent); padding:5px 12px; font-size:0.8rem;" onclick="processScan('${s.qrCode}')">
                                <i class="fas fa-check"></i> تحضير يدوي
                            </button>
                            <button class="btn" style="background:rgba(37, 211, 102, 0.1); color:#25D366; padding:5px 12px; font-size:0.8rem;" title="إرسال إخطار غياب" onclick="sendAbsenceWhatsApp(${s.id})">
                                <i class="fab fa-whatsapp"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('') || '<tr><td colspan="3" style="text-align:center; padding:2rem; color:var(--accent);">تم حضور جميع طلاب المجموعة! 🎉</td></tr>';
    }
}

function printSessionAbsence() {
    const activeGroup = activePortalGroupId || currentGroupId;
    const groupObj = db.groups.find(g => g.id == activeGroup);
    const presentIds = currentSessionAttendance.map(s => s.id);
    const absentees = db.students.filter(s =>
        String(s.grade) === String(currentGrade) &&
        String(s.groupId) === String(activeGroup) &&
        !presentIds.includes(s.id)
    );

    let html = `
        <div style="direction:rtl; font-family:Arial; padding:40px;">
            <h2 style="text-align:center; border-bottom:2px solid #000; padding-bottom:10px;">كشف غياب الطلاب - ${groupObj ? groupObj.name : ''}</h2>
            <p style="text-align:center;">التاريخ: ${new Date().toLocaleDateString('ar-EG')}</p>
            <table style="width:100%; border-collapse:collapse; margin-top:30px;">
                <thead>
                    <tr style="background:#eee;">
                        <th style="border:1px solid #000; padding:10px;">م</th>
                        <th style="border:1px solid #000; padding:10px;">اسم الطالب</th>
                        <th style="border:1px solid #000; padding:10px;">تليفون ولي الأمر</th>
                        <th style="border:1px solid #000; padding:10px;">ملاحظات</th>
                    </tr>
                </thead>
                <tbody>
                    ${absentees.map((s, i) => `
                        <tr>
                            <td style="border:1px solid #000; padding:10px; text-align:center;">${i + 1}</td>
                            <td style="border:1px solid #000; padding:10px;">${s.name}</td>
                            <td style="border:1px solid #000; padding:10px; text-align:center;">${s.parentPhone || '---'}</td>
                            <td style="border:1px solid #000; padding:10px; width:150px;"></td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;

    const win = window.open('', '', 'width=900,height=700');
    win.document.write(html);
    win.document.close();
    setTimeout(() => {
        win.print();
        win.close();
    }, 500);
}

function removeFromSession(index) {
    const student = currentSessionAttendance[index];
    if (student) {
        // Find and remove matching attendance today to stay in sync
        db.attendance = db.attendance.filter(a => !(
            a.studentId === student.id &&
            new Date(a.date).toLocaleDateString('en-CA') === new Date().toLocaleDateString('en-CA') &&
            a.status === 'present'
        ));
    }

    currentSessionAttendance.splice(index, 1);
    db.currentSessionAttendance = currentSessionAttendance; // Persistent sync
    db.save();

    renderSessionTable();
    // Also update Absence report to reflect removal
    if (document.getElementById('absence-section').style.display === 'block') {
        generateAbsenceReport();
    }
}

function endLessonCoding() {
    if (currentSessionAttendance.length === 0) {
        if (!confirm('قائمة التشفير فارغة، هل تريد إنهاء الجلسة؟')) return;
    } else {
        if (!confirm(`سيتم ترحيل حضور ${currentSessionAttendance.length} طالب وإغلاق الجلسة، هل أنت متأكد؟`)) return;
    }

    const today = new Date().toLocaleDateString('en-CA');
    const activeGrade = currentGrade || localStorage.getItem('edu_active_grade');
    const activeGroup = currentGroupId || localStorage.getItem('edu_active_group');

    // Auto-mark others as Absent for the current group
    if (activeGroup) {
        const groupObj = db.groups.find(g => String(g.id) === String(activeGroup));
        if (confirm(`هل تريد تأكيد غياب باقي طلاب مجموعة (${groupObj.name})؟`)) {
            const recordedIdsForToday = db.attendance.filter(a => {
                const aDate = new Date(a.date).toLocaleDateString('en-CA');
                return aDate === today;
            }).map(a => a.studentId);

            const absentees = db.students.filter(s =>
                String(s.grade) === String(activeGrade) &&
                String(s.groupId) === String(activeGroup) &&
                !recordedIdsForToday.includes(s.id)
            );

            absentees.forEach(s => {
                db.attendance.push({
                    id: Date.now() + Math.random(),
                    studentId: s.id,
                    groupId: activeGroup,
                    date: new Date().toISOString(),
                    status: 'absent'
                });
                addToQueue(s.id, 'absence');
            });
            showNotification(`تم تسجيل غياب ${absentees.length} طالب`, 'warning');
        }

        if (confirm('هل تريد حفظ وأرشفة سجل حضور وغياب هذه الحصة في "الأرشيف" للرجوع إليه لاحقاً؟')) {
            archiveAbsenceSession();
        }
    }

    db.save();

    // Reset State
    isLessonCodingActive = false;
    isLessonCodingPaused = false;
    currentSessionAttendance = [];
    db.currentSessionAttendance = [];
    renderSessionTable(); // Refresh UI to show empty table

    if (html5QrCode) html5QrCode.stop().catch(() => { });

    // Reset UI
    document.getElementById('start-session-btn').style.display = 'inline-flex';
    document.getElementById('pause-session-btn').style.display = 'none';
    document.getElementById('resume-session-btn').style.display = 'none';
    document.getElementById('end-session-btn').style.display = 'none';
    document.getElementById('session-status-badge').style.display = 'none';
    // document.getElementById('current-session-container').style.display = 'none'; // Keep visible but empty as per user request

    // Reset badge innerHTML for next session
    document.getElementById('session-status-badge').innerHTML = `
        <span class="status-badge" style="background: rgba(16, 185, 129, 0.2); color: var(--accent); padding: 0.5rem 1.5rem; font-size: 1rem;">
            <i class="fas fa-circle" style="font-size: 0.7rem; margin-left: 5px;"></i> جلسة تشفير نشطة الآن...
        </span>`;

    renderQuickAttendance();
    updateDashboardStats();
    showNotification('تم إنهاء التشفير وحفظ البيانات بنجاح ✅');
}

// --- Audio and Voice Helpers ---
function playSound(type) {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    if (type === 'success') {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(1320, audioContext.currentTime + 0.1);
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    } else {
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(220, audioContext.currentTime);
        oscillator.frequency.linearRampToValueAtTime(110, audioContext.currentTime + 0.2);
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    }

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.3);
}

function speakName(name) {
    if (!document.getElementById('voice-feedback-toggle').checked) return;
    const msg = new SpeechSynthesisUtterance();
    msg.text = name;
    msg.lang = 'ar-SA';
    msg.rate = 0.9;
    window.speechSynthesis.speak(msg);
}

// --- Print Functions ---
function printSessionAttendance() {
    if (currentSessionAttendance.length === 0) {
        return showNotification('القائمة فارغة، لا يوجد ما يمكن طباعته', 'warning');
    }

    const printWindow = window.open('', '_blank');
    const groupName = db.groups.find(g => g.id == currentGroupId)?.name || 'كل المجموعات';
    const today = new Date().toLocaleDateString('ar-EG');

    let tableRows = currentSessionAttendance.map((s, index) => `
        <tr>
            <td style="border: 1px solid #000; padding: 8px;">${index + 1}</td>
            <td style="border: 1px solid #000; padding: 8px;">${s.name}</td>
            <td style="border: 1px solid #000; padding: 8px;">${s.qrCode}</td>
            <td style="border: 1px solid #000; padding: 8px;">${new Date(s.scanTime).toLocaleTimeString('ar-EG')}</td>
        </tr>
    `).join('');

    printWindow.document.write(`
        <html dir="rtl">
        <head>
            <title>كشف حضور الجلسة - ${today}</title>
            <style>
                body { font-family: 'Tajawal', sans-serif; padding: 20px; }
                h1, h2 { text-align: center; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th { background: #f0f0f0; border: 1px solid #000; padding: 10px; }
                td { border: 1px solid #000; padding: 8px; text-align: center; }
                .header-info { display: flex; justify-content: space-between; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 10px; }
            </style>
        </head>
        <body>
            <h1>كشف حضور حصة (جاري الآن)</h1>
            <div class="header-info">
                <span><strong>المجموعة:</strong> ${groupName}</span>
                <span><strong>التاريخ:</strong> ${today}</span>
                <span><strong>عدد الطلاب:</strong> ${currentSessionAttendance.length}</span>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>م</th>
                        <th>اسم الطالب</th>
                        <th>كود الطالب</th>
                        <th>وقت الحضور</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
            </table>
            <footer style="margin-top: 50px; text-align: center; font-size: 0.8rem; color: #666;">
                تم استخراج التقرير بواسطة الأمين في اللغة العربية - ${new Date().toLocaleString('ar-EG')}
            </footer>
        </body>
        </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 500);
}

function printArchivedSession(filter = 'all') {
    if (!activeAbsenceSessionId) return;
    const session = db.absenceSessions.find(s => s.id === activeAbsenceSessionId);
    if (!session) return;

    const printWindow = window.open('', '_blank');
    const group = db.groups.find(g => g.id == session.groupId);
    const today = new Date(session.date).toLocaleDateString('ar-EG');

    let presentItems = (session.presentNames || []).map(name => `<li>${name}</li>`).join('');
    let absentItems = (session.absenteeNames || []).map(name => `<li>${name}</li>`).join('');

    let reportTitle = "تقرير كشف حضور وغياب";
    if (filter === 'present') reportTitle = "كشف التفوق والحضور";
    if (filter === 'absent') reportTitle = "كشف المتابعة والغياب";

    printWindow.document.write(`
        <html dir="rtl">
        <head>
            <title>${reportTitle}: ${session.name}</title>
            <style>
                @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700&display=swap');
                body { font-family: 'Tajawal', sans-serif; padding: 30px; line-height: 1.6; }
                .header { text-align: center; border-bottom: 3px double #000; padding-bottom: 20px; margin-bottom: 30px; }
                .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; background: #f9f9f9; padding: 15px; border-radius: 8px; }
                .columns { display: grid; grid-template-columns: ${filter === 'all' ? '1fr 1fr' : '1fr'}; gap: 40px; }
                h1 { margin: 0 0 10px; color: #333; }
                h3 { border-bottom: 2px solid #ccc; padding-bottom: 5px; margin-bottom: 15px; }
                .present { color: #166534; }
                .absent { color: #991b1b; }
                ul { list-style: decimal; padding-right: 25px; }
                li { margin-bottom: 5px; border-bottom: 1px dotted #eee; }
                @media print {
                    body { -webkit-print-color-adjust: exact; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>${reportTitle}</h1>
                <h2 style="color: #666;">${session.name}</h2>
            </div>
            
            <div class="info-grid">
                <div><strong>المجموعة:</strong> ${group ? group.name : 'الكل'}</div>
                <div><strong>التاريخ:</strong> ${today}</div>
                ${filter !== 'absent' ? `<div><strong>إجمالي الحاضرين:</strong> ${session.presentCount} طالب</div>` : ''}
                ${filter !== 'present' ? `<div><strong>إجمالي الغائبين:</strong> ${session.absentCount} طالب</div>` : ''}
            </div>

            <div class="columns">
                ${(filter === 'all' || filter === 'present') ? `
                <div>
                    <h3 class="present">قائمة الحاضرين ✅</h3>
                    <ul>${presentItems || '<li>لا يوجد</li>'}</ul>
                </div>` : ''}
                ${(filter === 'all' || filter === 'absent') ? `
                <div>
                    <h3 class="absent">قائمة الغائبين ❌</h3>
                    <ul>${absentItems || '<li>لا يوجد</li>'}</ul>
                </div>` : ''}
            </div>

            <footer style="margin-top: 50px; text-align: center; font-size: 0.8rem; color: #999; border-top: 1px solid #eee; padding-top: 10px;">
                الأمين في اللغة العربية - أرشيف الجلسات الرقمي | استُخرج بتاريخ: ${new Date().toLocaleString('ar-EG')}
            </footer>
        </body>
        </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 500);
}

function updateDashboardStats() {
    const totalS = document.getElementById('total-students');
    // Stats for active group context
    const groupStudents = db.students.filter(s => s.grade == currentGrade && s.groupId == currentGroupId);
    if (totalS) totalS.innerText = groupStudents.length;

    const presentTodayEl = document.getElementById('present-today');
    const today = new Date().toLocaleDateString('en-CA');

    // Cross-reference attendance with strictly-scoped group students
    const groupStudentIds = groupStudents.map(s => s.id);
    const presentCount = db.attendance.filter(a => {
        const aDate = new Date(a.date).toLocaleDateString('en-CA');
        return aDate === today && groupStudentIds.includes(a.studentId) && a.status === 'present';
    }).length;

    if (presentTodayEl) presentTodayEl.innerText = presentCount;

    // --- Financial Stats (Money, not points) ---
    const revEl = document.getElementById('monthly-revenue');
    const debtEl = document.getElementById('total-debt');

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    // Calculate actual money collected this month for this group only
    const monthlyIncome = db.payments.filter(p =>
        p.category === 'اشتراك شهري' &&
        p.cycleId === db.settings.activeCycle &&
        groupStudentIds.includes(p.studentId)
    ).reduce((sum, p) => sum + p.amount, 0);

    if (revEl) revEl.innerHTML = `${monthlyIncome} <small>ج.م</small>`;

    // Calculate Debt (Receivables) for this group
    if (db.settings.isMonthlyActive) {
        const unpaidCount = groupStudents.filter(s =>
            !db.payments.some(p => p.studentId === s.id && p.category === 'اشتراك شهري' && p.cycleId === db.settings.activeCycle)
        ).length;
        const totalDebt = unpaidCount * db.settings.monthlyFee;
        if (debtEl) debtEl.innerHTML = `${totalDebt} <small>ج.م</small>`;
    } else {
        if (debtEl) debtEl.innerText = `0 ج.م`;
    }

    // Display Active Group Info instead of the full grid
    const groupGrid = document.getElementById('dashboard-groups-grid');
    if (groupGrid) {
        const groupObj = db.groups.find(g => g.id == currentGroupId);
        if (groupObj) {
            groupGrid.innerHTML = `
                <div class="card active-ctx" style="padding: 1.5rem; border-right: 6px solid var(--primary); grid-column: span 3; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <div style="font-size: 0.9rem; color: var(--text-muted);">المجموعة النشطة حالياً</div>
                        <div style="font-weight: 800; font-size: 1.8rem; color: var(--text-main);">${groupObj.name}</div>
                        <div style="color: var(--primary); font-weight: 600;">${groupObj.time}</div>
                    </div>
                    <button class="btn" onclick="showGradeSelection()" style="background: var(--bg-light); padding: 0.8rem 1.5rem; border-radius: 12px;">
                        <i class="fas fa-exchange-alt"></i> تغيير المجموعة
                    </button>
                </div>
            `;
        } else {
            groupGrid.innerHTML = '<p style="color:var(--text-muted)">يرجى إعادة اختيار المجموعة</p>';
        }
    }
}

// --- Monthly Subscription Mode ---
function startMonthlySubscription() {
    const fee = parseInt(document.getElementById('monthly-fee-input').value);
    if (!fee || fee <= 0) return showNotification('يرجى إدخال قيمة صحيحة للاشتراك', 'error');

    db.settings.isMonthlyActive = true;
    db.settings.monthlyFee = fee;
    // Set a new unique cycle ID for this subscription period
    db.settings.activeCycle = Date.now();

    db.settings.monthlyCollected = 0;

    db.save();

    showNotification(`تم تفعيل وضع الاشتراك الشهري بقيمة ${fee} ج.م 🚀`);
    renderFinances();
    renderMonthlySubscriptionTables();
    updateDashboardStats();
}

function promptEndMonthlySubscription() {
    const pass = prompt("برجاء إدخال كلمة المرور لإنهاء الاشتراك:");
    if (pass === "01000") {
        const cycleTitle = prompt("ادخل اسم لهذه الفترة للأرشفة (مثلاً: شهر فبراير 2026):");
        if (!cycleTitle) return showNotification("يجب إدخال اسم للدورة للأرشفة", "error");

        // Save current cycle to archive
        const cycleData = {
            id: db.settings.activeCycle,
            title: cycleTitle,
            fee: db.settings.monthlyFee,
            date: new Date().toISOString(),
            grade: currentGrade
        };

        db.cycles.push(cycleData);

        db.settings.isMonthlyActive = false;
        db.settings.activeCycle = null;
        db.save();
        showNotification("تم إنهاء وأرشفة الدورة بنجاح ✅");
        renderFinances();
        renderMonthlySubscriptionTables();
        updateDashboardStats();
    } else {
        showNotification("كلمة المرور غير صحيحة!", "error");
    }
}

function collectMonthlyPayment(studentId) {
    const s = db.students.find(x => x.id === studentId);
    if (!s) return;

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    // If no active cycle exists, start one automatically (or prompt)
    if (!db.settings.activeCycle) {
        if (confirm(`لا يوجد دورة اشتراك نشطة حالياً. هل تريد بدء دورة جديدة بقيمة ${db.settings.monthlyFee} ج.م؟`)) {
            db.settings.isMonthlyActive = true;
            db.settings.activeCycle = Date.now();
            db.save();
        } else {
            return;
        }
    }

    // Check if paid in the CURRENT active cycle
    if (db.payments.some(p => p.studentId === s.id && p.category === 'اشتراك شهري' && p.cycleId === db.settings.activeCycle)) {
        return showNotification('الطالب دفع بالفعل لهذه الدورة', 'warning');
    }

    db.payments.push({
        id: Date.now(),
        studentId: s.id,
        amount: db.settings.monthlyFee,
        month: currentMonth,
        year: currentYear,
        date: new Date().toISOString(),
        category: 'اشتراك شهري',
        cycleId: db.settings.activeCycle
    });

    db.save();
    showNotification(`تم تسجيل دفع ${db.settings.monthlyFee} ج.م لـ ${s.name} ✅`);

    renderFinances();
    renderMonthlySubscriptionTables();
    updateDashboardStats();

    // Refresh portal if scanning
    if (document.getElementById('portal-overlay').style.display === 'block') {
        processScan(s.qrCode);
    }
}

function renderMonthlySubscriptionTables() {
    const active = db.settings.isMonthlyActive;
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    // Toggle controls
    document.getElementById('btn-start-monthly').style.display = active ? 'none' : 'block';
    document.getElementById('btn-stop-monthly').style.display = active ? 'block' : 'none';
    const badge = document.getElementById('monthly-status-badge');
    badge.style.display = active ? 'block' : 'none';

    // ONLY show students from the ACTIVE group for the financial section
    const groupStudents = db.students.filter(s =>
        String(s.grade) === String(currentGrade) &&
        String(s.groupId) === String(currentGroupId)
    );
    const gradeStudentIds = groupStudents.map(s => s.id);

    if (active) {
        const collected = db.payments.filter(p =>
            p.category === 'اشتراك شهري' &&
            p.cycleId === db.settings.activeCycle &&
            gradeStudentIds.includes(p.studentId)
        ).reduce((sum, p) => sum + p.amount, 0);

        badge.innerText = `وضع الاشتراك نشط (المحصل: ${collected} ج.م)`;
        document.getElementById('monthly-fee-input').value = db.settings.monthlyFee;
        document.getElementById('monthly-fee-input').disabled = true;
    } else {
        document.getElementById('monthly-fee-input').disabled = false;
    }

    const paidList = [];
    const unpaidList = [];

    groupStudents.forEach(s => {
        const hasPaid = db.payments.some(p =>
            p.studentId === s.id &&
            p.category === 'اشتراك شهري' &&
            p.cycleId === db.settings.activeCycle
        );
        if (hasPaid) paidList.push(s);
        else unpaidList.push(s);
    });

    document.getElementById('paid-students-list').innerHTML = paidList.map(s => `
        <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 0.5rem;"><i class="fas fa-check-circle" style="color:var(--accent)"></i> <strong>${s.name}</strong></td>
            <td style="font-family:monospace; color:var(--text-muted)">${s.qrCode}</td>
            <td style="text-align:left; padding: 0.5rem;">
                <button class="btn" onclick="toggleMonthlyPayment(${s.id})" style="background:transparent; color:var(--danger); padding:4px 8px; font-size:1rem; border:none; box-shadow:none;" title="إلغاء الدفع">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </td>
        </tr>
    `).join('') || '<tr><td colspan="3" style="text-align:center; padding:1rem;">لا يوجد</td></tr>';

    document.getElementById('unpaid-students-list').innerHTML = unpaidList.map(s => `
        <tr style="border-bottom: 1px solid #f1f5f9;">
            <td style="padding: 0.5rem;"><i class="fas fa-clock" style="color:var(--danger)"></i> <strong>${s.name}</strong></td>
            <td style="text-align:left; padding: 0.5rem;">
                <button class="btn" onclick="collectMonthlyPayment(${s.id})" style="background:var(--payment-orange); color:white; padding:4px 10px; font-size:0.75rem; border-radius:50px;">
                    تسجيل دفع <i class="fas fa-check"></i>
                </button>
            </td>
        </tr>
    `).join('') || '<tr><td colspan="2" style="text-align:center; padding:1rem;">لا يوجد</td></tr>';
}

function renderFinances() {
    renderMonthlySubscriptionTables();

    // Filter income/expenses by the ACTIVE GROUP for strict group-level treasury
    const groupStudents = db.students.filter(s => s.grade == currentGrade && s.groupId == currentGroupId);
    const groupStudentIds = groupStudents.map(s => s.id);

    // Filter payments for these specific students
    const groupPayments = db.payments.filter(p => groupStudentIds.includes(p.studentId));

    // Annual Income (All payments for this group)
    const annualIncome = groupPayments.reduce((sum, p) => sum + p.amount, 0);

    // Monthly Income (Only active cycle for this group)
    const monthlyIncome = groupPayments.filter(p => p.cycleId === db.settings.activeCycle)
        .reduce((sum, p) => sum + p.amount, 0);

    // Expenses for this group specifically
    const expenses = db.expenses
        .filter(e => e.groupId == currentGroupId)
        .reduce((sum, e) => sum + e.amount, 0);

    document.getElementById('finance-income-monthly').innerText = `${monthlyIncome} ج.م`;
    document.getElementById('finance-income-yearly').innerText = `${annualIncome} ج.م`;
    document.getElementById('finance-expenses').innerText = `${expenses} ج.م`;
    document.getElementById('finance-net').innerText = `${annualIncome - expenses} ج.م`;

    // Combine payments and expenses for a full ledger
    const ledger = [
        ...groupPayments.map(p => ({
            title: `اشتراك: ${db.students.find(s => s.id === p.studentId)?.name || 'طالب'}`,
            category: p.category || 'اشتراك',
            amount: p.amount,
            date: p.date,
            type: 'income'
        })),
        ...db.expenses.filter(e => e.groupId == currentGroupId).map(e => ({
            title: e.title,
            category: e.category,
            amount: e.amount,
            date: e.id, // e.id is timestamp
            type: 'expense'
        }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

    document.getElementById('finances-list').innerHTML = ledger.map(item => `
        <tr>
            <td>${item.title}</td>
            <td>${item.category}</td>
            <td style="color:${item.type === 'income' ? 'var(--accent)' : 'var(--danger)'}; font-weight:bold;">
                ${item.type === 'income' ? '+' : '-'}${item.amount} ج.م
            </td>
            <td>${new Date(item.date).toLocaleDateString('ar-EG')}</td>
        </tr>`).join('') || '<tr><td colspan="4" style="text-align:center;">لا يوجد عمليات مالية مسجلة</td></tr>';
}



function handleAddExpense() {
    const t = document.getElementById('exp-title').value;
    const a = parseInt(document.getElementById('exp-amount').value);
    const c = document.getElementById('exp-category').value;
    if (!t || !a) return;
    db.expenses.push({
        id: Date.now(),
        title: t,
        amount: a,
        category: c,
        groupId: currentGroupId // Tag expense with current group context
    });
    db.save();
    renderFinances();
    toggleModal('expense-modal', false);
}

function deleteStudent(id) {
    if (!confirm('هل أنت متأكد من حذف هذا الطالب نهائياً؟')) return;
    db.students = db.students.filter(s => s.id !== id);
    db.save();
    renderStudents();
    showNotification('تم حذف الطالب بنجاح');
}

function openWhatsAppMenu(id) {
    const s = db.students.find(x => x.id === id);
    if (!s) return;
    const target = prompt("أرسل إلى:\n1 - الطالب\n2 - ولي الأمر");
    if (target === '1') sendWhatsApp(s.id, 'student');
    else if (target === '2') sendWhatsApp(s.id, 'parent');
}

function sendWhatsApp(studentId, target) {
    const s = db.students.find(x => x.id === studentId);
    if (!s) return;
    const atts = db.attendance.filter(a => a.studentId === studentId);
    let msg = `*🏷️ تقرير المتابعة - الأمين*\nالطالب: ${s.name}\nحضر: ${atts.length} حصة\nنتمنى لكم دوام التفوق.`;
    const phone = target === 'student' ? s.phone : s.parentPhone;
    window.open(`https://wa.me/2${phone}?text=${encodeURIComponent(msg)}`, '_blank');
}

function generateMonthlyReport(id) {
    const s = db.students.find(x => x.id === id);
    if (!s) return;

    // Dynamic Header Info
    const now = new Date();
    const monthName = now.toLocaleString('ar-EG', { month: 'long' });
    const yearName = now.getFullYear();
    document.getElementById('report-date-range').innerText = `للفترة: ${monthName} ${yearName}`;
    document.getElementById('rep-st-name').innerText = s.name;
    document.getElementById('rep-st-code').innerText = s.qrCode;
    document.getElementById('rep-st-points').innerText = s.points;

    // --- 1. Attendance Logic (This Month) ---
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const currentMonthAtts = db.attendance.filter(a =>
        a.studentId === s.id &&
        new Date(a.date) >= startOfMonth
    );

    const attendDays = currentMonthAtts.filter(a => a.status === 'present');
    const absentDays = currentMonthAtts.filter(a => a.status === 'absent');

    // --- 2. Exam Logic (This Month) ---
    const studentMarks = db.scores.filter(sc => sc.studentId === s.id);
    const monthlyExams = db.exams.filter(e =>
        e.grade == s.grade &&
        String(e.groupId) === String(s.groupId) && // ONLY show exams for student's group
        new Date(e.id) >= startOfMonth
    );

    let reportRows = [];

    // Add Attendance Summary Row
    reportRows.push(`
        <tr style="background: rgba(16, 185, 129, 0.05);">
            <td><strong>حضور وانضباط</strong></td>
            <td>إحصاء الشهر الحالي</td>
            <td>${attendDays.length} حضور / ${absentDays.length} غياب</td>
            <td>${attendDays.length > 3 ? 'التزام ممتاز' : 'يحتاج متابعة'}</td>
        </tr>
    `);

    // Add Detailed Present Dates
    if (attendDays.length > 0) {
        const datesStr = attendDays.map(a => new Date(a.date).toLocaleDateString('ar-EG', { day: 'numeric', month: 'numeric' })).join(', ');
        reportRows.push(`
            <tr>
                <td style="color:var(--accent)">سجل الحضور</td>
                <td colspan="2" style="font-size:0.85rem;">تواريخ الحضور: ${datesStr}</td>
                <td>✅</td>
            </tr>
        `);
    }

    // Add Detailed Absent Dates
    if (absentDays.length > 0) {
        const datesStr = absentDays.map(a => new Date(a.date).toLocaleDateString('ar-EG', { day: 'numeric', month: 'numeric' })).join(', ');
        reportRows.push(`
            <tr style="color:var(--danger)">
                <td>سجل الغياب</td>
                <td colspan="2" style="font-size:0.85rem;">تواريخ الغياب: ${datesStr}</td>
                <td>⚠️ مبرر/غير مبرر</td>
            </tr>
        `);
    }

    // Add Exam Scores
    monthlyExams.forEach(ex => {
        const score = studentMarks.find(m => m.examId === ex.id);
        if (score) {
            const percent = Math.round((score.mark / ex.maxMarks) * 100);
            reportRows.push(`
                <tr>
                    <td><strong>امتحان</strong></td>
                    <td>${ex.title}</td>
                    <td>${score.mark} / ${ex.maxMarks} (${percent}%)</td>
                    <td style="font-weight:bold; color:${percent >= 90 ? '#10b981' : (percent >= 50 ? '#f59e0b' : '#ef4444')}">
                        ${percent >= 90 ? 'ممتاز ⭐' : (percent >= 75 ? 'جيد جداً' : (percent >= 50 ? 'مقبول' : 'ضعيف'))}
                    </td>
                </tr>
            `);
        } else {
            reportRows.push(`
                <tr style="background: #fff1f2;">
                    <td><strong>امتحان</strong></td>
                    <td>${ex.title}</td>
                    <td style="color:var(--danger)">لم يحضر ❌</td>
                    <td style="color:var(--danger)">لا توجد نتيجة</td>
                </tr>
            `);
        }
    });

    document.getElementById('report-data-body').innerHTML = reportRows.join('') || '<tr><td colspan="4" style="text-align:center; padding:2rem;">لا توجد بيانات مسجلة لهذا الطالب في الشهر الحالي</td></tr>';

    toggleModal('report-modal', true);
}

// --- 13. Data Persistence & Recovery Logic ---
window.exportData = () => {
    // Generate JS content that can be saved directly back to data.js
    const fullState = {};
    Object.keys(localStorage).forEach(key => {
        fullState[key] = localStorage.getItem(key);
    });

    // Create the physical file content for data.js
    const fileContent = `/** 
 * الأمين Permanent Data Backup 
 * Created: ${new Date().toLocaleString()}
 */
window.edu_initial_data = {
    db_state: ${JSON.stringify(fullState, null, 4)}
};`;

    const blob = new Blob([fileContent], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `data.js`;
    a.click();
    showNotification('تم استخراج ملف الحماية (data.js) بنجاح. ضعه في مجلد البرنامج لضمان عدم ضياع البيانات أبداً.');
};

window.importData = (input) => {
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const content = e.target.result;
            // Handle both JSON and JS file formats
            if (content.includes('window.edu_initial_data')) {
                alert('هذا ملف حماية تلقائي. يرجى استبداله بالملف الموجود في مجلد البرنامج ثم تحديث الصفحة.');
                return;
            }

            const data = JSON.parse(content);
            Object.keys(data).forEach(key => localStorage.setItem(key, data[key]));
            location.reload();
        } catch (err) {
            alert('فشل في استيراد البيانات: ملف غير صالح');
        }
    };
    reader.readAsText(input.files[0]);
};

// Unified Application Entry Point
window.onload = () => {
    // ALWAYS load database first, before checking grade
    db.load();
    applyZoom(); // Apply the saved zoom level
    initGradeSelects(); // Initialize all grade selects
    if (typeof initFilters === 'function') initFilters(); // Initialize other filters
    if (typeof initStudentGroups === 'function') initStudentGroups();

    // 1. Recover from file if needed
    if (localStorage.length <= 1 && window.edu_initial_data && window.edu_initial_data.db_state) {
        const state = window.edu_initial_data.db_state;
        Object.keys(state).forEach(key => localStorage.setItem(key, state[key]));
        showNotification('🚀 تم استعادة كافة البيانات بنجاح من ملف الحماية المرفق');
        setTimeout(() => location.reload(), 1000);
        return;
    }

    // 2. Auto-login if we have a grade AND a group
    if (currentGrade && currentGroupId) {
        const overlay = document.getElementById('grade-selection-overlay');
        const gOverlay = document.getElementById('group-selection-overlay');
        if (overlay) overlay.style.display = 'none';
        if (gOverlay) gOverlay.style.display = 'none';
        document.getElementById('portal-overlay').style.display = 'none';

        const gradeObj = gradesList.find(g => g.id == currentGrade);
        const groupObj = db.groups.find(g => g.id == currentGroupId);

        const label = gradeObj ? gradeObj.name : 'سنة دراسية';
        const groupLabel = groupObj ? ` - ${groupObj.name}` : '';

        const badge = document.getElementById('current-grade-badge');
        if (badge) badge.innerText = label + groupLabel;

        showSection('dashboard');
    } else if (currentGrade) {
        // We have a grade but no group - go to porcelain portal group selection
        enterPortalMode();
        showPortalStep('group', currentGrade);
    } else {
        // Completely new or reset - go to portal grade selection
        enterPortalMode();
    }

    // 3. Initialize Global File Sync
    const linkBtn = document.getElementById('link-folder-btn');
    if (linkBtn) {
        linkBtn.addEventListener('click', async () => {
            try {
                if (!window.showDirectoryPicker) {
                    return alert('عذراً، متصفحك لا يدعم خاصية المزامنة المفتوحة. يرجى استخدام Chrome أو Edge.');
                }
                directoryHandle = await window.showDirectoryPicker();
                await loadDataFromFile();
            } catch (err) {
                console.error('Folder selection cancelled', err);
            }
        });
    }
};

// Global Exposure (Ensure all functions are accessible from HTML)
const exposures = {
    // Grade & Group Management
    selectGrade, showGradeSelection, addNewGrade, deleteGrade,
    handleAddGroup, deleteGroup, showSection, toggleModal, viewGroupDetails, renderGroupStudents,
    openAddStudentForGroup, openGroupScanner, removeStudentFromGroup, initStudentGroups, renderGroups,

    // Student Management
    handleAddStudent: handleStudentSubmit, renderStudents, deleteStudent, viewDetailedProfile,
    startSearchScanner, stopSearchScanner, searchManualStudent, selectManualStudent, processManualEntry,

    // Attendance & Session
    startLessonCoding, pauseLessonCoding, resumeLessonCoding, endLessonCoding,
    startQRScanner, toggleAttendanceView, removeAttendance, endSessionAndMarkAbsent,
    searchStudentSmart, removeStudentFromPresentToday, archiveAbsenceSession,
    showAbsenceArchive, viewAbsenceSessionDetails, deleteAbsenceSession,
    markStudentAbsentToday, generateAbsenceReport, initAbsenceGroupFilter,
    enterPortalMode, exitPortalMode, startPortalSession, handleBarcodeAttendance,
    showPortalStep, renderPortalGrades, renderPortalGroups, enterSystemFromPortal, syncUIWithContext,

    // Fast Grading & Exams
    submitFastGrade, deleteScore, handleAddExam, openMarksModal,
    printExamResults, updateFastExamMax, printFastGradingReport,
    markRemainingAsExamAbsent, openGradingArchive, initFastGrading,
    renderExams, filterMarks, markStudentExamAbsentDirect, handleBarcodeGrading,

    // Finance & Treasury
    handleAddExpense, startMonthlySubscription, promptEndMonthlySubscription,
    collectMonthlyPayment, renderFinances, toggleMonthlyPayment,

    // Quizzes & Hall of Fame
    handleAddReward, redeemReward,
    calculateHallOfFame, renderHallOfFame, renderShop,

    // Certificates & ID Cards
    generateCertificate, generateCertificateFromSelect, sendCongratulationWA,
    initCertificatesSection, initIDCardsSection, printGroupCodes,
    printStudentCode, generatePrintCard, generatePrintableIDCards,

    // WhatsApp & Communication
    saveTemplates, sendFromQueue, removeFromQueue, clearQueue,
    addToQueueBatch, renderWABot, openWhatsAppMenu, sendWhatsApp,
    generateMonthlyReport, sendAbsenceWhatsApp,

    // Data & Sync
    exportData, importData, showCycleArchive, viewArchivedCycle,
    prepareHandoverDownload: () => {
        const snapshot = {};
        const tables = ['students', 'attendance', 'exams', 'scores', 'expenses', 'handouts', 'studentHandouts', 'materials', 'quizzes', 'rewards', 'payments', 'waQueue', 'groups', 'settings', 'cycles', 'absenceSessions'];
        tables.forEach(t => snapshot[t] = db[t]);

        // Include system settings like gradesList
        snapshot.gradesList = gradesList;

        const dataJsContent = `/**
 * الأمين Data Storage File
 * This file serves as a permanent backup for your system data.
 * Even if the browser clears its cache, you can restore your data from here.
 */

window.edu_initial_data = ${JSON.stringify(snapshot, null, 4)};`;

        const blob = new Blob([dataJsContent], { type: 'text/javascript' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'data.js';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showNotification('🚀 تم تجهيز ملف data.js للتحميل. استبدله في المجلد الأصلي للنقل.', 'success');
    },
    syncToPermanentFile: () => {
        const snapshot = {};
        const tables = ['students', 'attendance', 'exams', 'scores', 'expenses', 'handouts', 'studentHandouts', 'materials', 'quizzes', 'rewards', 'payments', 'waQueue', 'groups', 'settings'];
        tables.forEach(t => snapshot[t] = db[t]);
        const json = JSON.stringify(snapshot);
        const el = document.createElement('textarea');
        el.value = json;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        alert("📊 تم نسخ بياناتك بنجاح! \n\nيرجى لصقها هنا في المحادثة مع المساعد (Antigravity) وقل له 'حدث ملفات المشروع' ليتم حفظها للأبد في ملف data.js.");
    },

    // UI Tools
    playSound, speakName, stopAllCameraScanners, updateDashboardStats,
    openSmartCard, recordQuickAction, handleSmartCardPayment,
    printSessionAttendance, printSessionAbsence, printArchivedSession,
    toggleMobileSidebar, changeAppZoom, resetAppZoom
};
Object.keys(exposures).forEach(key => window[key] = exposures[key]);
// --- NEW: Manual Student Entry Engine ---
let selectedManualStudent = null;

function searchManualStudent(query, context) {
    const resultsDiv = document.getElementById(`${context}-manual-results`);
    if (!query || query.length < 2) {
        resultsDiv.style.display = 'none';
        return;
    }

    const filtered = db.students.filter(s =>
        s.name.includes(query) ||
        s.qrCode.includes(query) ||
        (s.phone && s.phone.includes(query))
    ).slice(0, 5);

    if (filtered.length > 0) {
        resultsDiv.innerHTML = filtered.map(s => `
            <div onclick="selectManualStudent('${s.id}', '${s.name}', '${context}')" style="padding:0.75rem; border-bottom:1px solid #eee; cursor:pointer;">
                <strong>${s.name}</strong> <small style="color:var(--text-muted)">(${s.qrCode})</small>
            </div>
        `).join('');
        resultsDiv.style.display = 'block';
    } else {
        resultsDiv.innerHTML = '<p style="padding:0.75rem; font-size:0.8rem; color:var(--danger);">لا يوجد حوزة طلابية مطابقة!</p>';
        resultsDiv.style.display = 'block';
    }
}

function selectManualStudent(id, name, context) {
    let input;
    if (context === 'attendance') input = document.getElementById('manual-student-entry');
    else if (context === 'grading') input = document.getElementById('manual-grading-entry');
    else if (context === 'finance') input = document.getElementById('manual-finance-entry');

    const resultsDiv = document.getElementById(`${context}-manual-results`);

    if (input) input.value = name;
    selectedManualStudent = db.students.find(s => s.id == id);
    resultsDiv.style.display = 'none';
}

function processManualEntry(context) {
    if (!selectedManualStudent) {
        showNotification('برجاء اختيار طالب من القائمة أولاً', 'error');
        return;
    }

    const s = selectedManualStudent;
    const token = s.qrCode;

    if (context === 'attendance') {
        processScan(token);
        document.getElementById('manual-student-entry').value = '';
    } else if (context === 'grading') {
        processFastScan(token);
        document.getElementById('manual-grading-entry').value = '';
    } else if (context === 'finance') {
        if (typeof collectMonthlyPayment === 'function') {
            collectMonthlyPayment(s.id);
        }
        document.getElementById('manual-finance-entry').value = '';
    }

    selectedManualStudent = null;
}

// --- 9. ID Cards & Print Codes ---
function initIDCardsSection() {
    const groupSelect = document.getElementById('idcard-group-select');
    const studentSelect = document.getElementById('idcard-student-select');
    if (!groupSelect || !studentSelect) return;

    // Filter by current grade
    const gradeGroups = db.groups.filter(g => g.grade == currentGrade);
    groupSelect.innerHTML = gradeGroups.map(g => `<option value="${g.id}" ${String(g.id) === String(currentGroupId) ? 'selected' : ''}>${g.name}</option>`).join('');

    // STRICTLY filter by active group for individual selection
    const groupStudents = db.students.filter(s => String(s.groupId) === String(currentGroupId));
    const sortedStudents = groupStudents.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    studentSelect.innerHTML = '<option value="">-- اختر الطالب --</option>' +
        sortedStudents.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
}

function toggleThermalOptions() {
    const type = document.getElementById('print-type-main').value;
    const panel = document.getElementById('thermal-config-panel');
    if (panel) panel.style.display = (type === 'thermal') ? 'block' : 'none';
}

function printGroupCodes() {
    const groupId = document.getElementById('idcard-group-select').value;
    if (!groupId) return showNotification('يرجى اختيار مجموعة أولاً', 'warning');

    const students = db.students.filter(s => s.groupId == groupId);
    if (students.length === 0) return showNotification('لا يوجد طلاب في هذه المجموعة', 'warning');

    const mode = document.getElementById('print-type-main').value;
    generatePrintableIDCards(students, mode);
}

function printStudentCode() {
    const studentId = document.getElementById('idcard-student-select').value;
    if (!studentId) return showNotification('يرجى اختيار طالب أولاً', 'warning');

    const student = db.students.find(s => s.id == studentId);
    const mode = document.getElementById('print-type-main').value;
    generatePrintableIDCards([student], mode);
}

function generatePrintableIDCards(students, mode = 'normal') {
    const printWindow = window.open('', '_blank');
    const isThermal = mode === 'thermal';

    // Get Thermal Config
    const tw = document.getElementById('thermal-w')?.value || 80;
    const th = document.getElementById('thermal-h')?.value || 40;
    const tFont = document.getElementById('thermal-font')?.value || 14;
    const tBCodeH = document.getElementById('thermal-barcode-h')?.value || 50;

    let html = '<html dir="rtl"><head><title>طباعة الأكواد</title>';
    html += '<style>' +
        '@import url("https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700&display=swap");' +
        'body { font-family: "Tajawal", sans-serif; margin: 0; padding: ' + (isThermal ? '0' : '10mm') + '; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }' +
        (isThermal ?
            '@page { size: ' + tw + 'mm ' + th + 'mm; margin: 0; }' +
            '.page { width: ' + tw + 'mm; height: ' + th + 'mm; overflow: hidden; page-break-after: always; display: flex; flex-direction: column; align-items: center; justify-content: center; box-sizing: border-box; padding: 2mm; }' +
            '.card { width: 100%; display: flex; flex-direction: column; align-items: center; text-align: center; }' +
            '.header-text { font-size: ' + (tFont * 0.9) + 'px; font-weight: 800; margin-bottom: 2px; }' +
            '.student-name { font-weight: 800; font-size: ' + tFont + 'px; margin-bottom: 2px; }' +
            '.info-row { font-size: ' + (tFont * 0.7) + 'px; margin-bottom: 2px; }' +
            '.barcode-area { margin-top: 5px; width: 100%; display: flex; justify-content: center; }' +
            '.barcode { width: 95% !important; max-width: ' + (tw - 10) + 'mm; }'
            :
            '.page { display: grid; grid-template-columns: 1fr 1fr; gap: 5mm; page-break-after: always; }' +
            '.card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; height: 52mm; display: flex; flex-direction: column; position: relative; box-sizing: border-box; background: #fff; page-break-inside: avoid; }' +
            '.header { font-weight: 700; font-size: 1.1rem; color: #1e293b; border-bottom: 2px solid #4f46e5; padding-bottom: 5px; margin-bottom: 10px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }' +
            '.info-row { font-size: 0.9rem; margin-bottom: 5px; color: #475569; }' +
            '.info-row b { color: #1e293b; }' +
            '.barcode-area { margin-top: auto; text-align: center; background: #f8fafc; padding: 5px; border-radius: 5px; }' +
            '.barcode { width: 100% !important; height: auto !important; }' +
            '.grade-badge { position: absolute; top: 12px; left: 12px; font-size: 0.65rem; background: #4f46e5; color: white; padding: 2px 8px; border-radius: 4px; }' +
            '@media print { body { padding: 0; } .page { padding: 10mm; } }'
        ) +
        '</style></head><body>';

    if (isThermal) {
        students.forEach(s => {
            const groupObj = db.groups.find(g => g.id == s.groupId);
            const gradeObj = gradesList.find(g => g.id == s.grade);
            const gradeName = gradeObj ? gradeObj.name : 'طالب منضم';

            html += '<div class="page">' +
                '<div class="card">' +
                '<div class="header-text">الأمين في اللغة العربية</div>' +
                '<div style="font-size: ' + (tFont * 0.7) + 'px; color: #333; margin-bottom: 3px;">' + gradeName + '</div>' +
                '<div class="student-name">' + s.name + '</div>' +
                '<div class="info-row">المجموعة: ' + (groupObj ? groupObj.name : '---') + ' | الكود: ' + s.qrCode + '</div>' +
                '<div class="barcode-area">' +
                '<svg class="barcode" ' +
                'jsbarcode-value="' + s.qrCode + '" ' +
                'jsbarcode-displayValue="true" ' +
                'jsbarcode-height="' + tBCodeH + '" ' +
                'jsbarcode-width="2" ' +
                'jsbarcode-fontSize="' + (tFont * 0.8) + '"></svg>' +
                '</div>' +
                '</div>' +
                '</div>';
        });
    } else {
        for (let i = 0; i < students.length; i += 10) {
            html += '<div class="page">';
            const chunk = students.slice(i, i + 10);
            chunk.forEach(s => {
                const groupObj = db.groups.find(g => g.id == s.groupId);
                const gradeObj = gradesList.find(g => g.id == s.grade);
                const gradeName = gradeObj ? gradeObj.name : 'طالب منضم';

                html += '<div class="card">' +
                    '<div class="grade-badge">' + gradeName + '</div>' +
                    '<div style="background: #f8fafc; padding: 8px; border-radius: 6px; margin-bottom: 10px; border-right: 4px solid #4f46e5;">' +
                    '<span style="font-size: 0.7rem; color: #64748b; display: block;">اسم الطالب:</span>' +
                    '<div style="font-weight: 800; font-size: 1.25rem; color: #1e293b; line-height: 1.2;">' + s.name + '</div>' +
                    '</div>' +
                    '<div class="info-row"><b>المجموعة:</b> ' + (groupObj ? groupObj.name : '---') + '</div>' +
                    '<div class="info-row"><b>كود الطالب:</b> ' + s.qrCode + '</div>' +
                    '<div class="barcode-area">' +
                    '<svg class="barcode" ' +
                    'jsbarcode-value="' + s.qrCode + '" ' +
                    'jsbarcode-text="' + s.name + '" ' +
                    'jsbarcode-displayValue="true" ' +
                    'jsbarcode-textmargin="2" ' +
                    'jsbarcode-height="35" ' +
                    'jsbarcode-width="2" ' +
                    'jsbarcode-fontSize="14"></svg>' +
                    '</div>' +
                    '</div>';
            });
            html += '</div>';
        }
    }

    html += '<script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>' +
        '<script>' +
        'window.onload = () => {' +
        '  const barcodes = document.querySelectorAll(".barcode");' +
        '  barcodes.forEach(el => { JsBarcode(el).init(); });' +
        '  setTimeout(() => { window.print(); window.close(); }, 500);' +
        '};' +
        '</script></body></html>';

    printWindow.document.write(html);
    printWindow.document.close();
}

window.addEventListener('click', (e) => {
    const searchRes = document.getElementById('attendance-manual-results');
    if (searchRes && !e.target.closest('#manual-student-entry')) {
        searchRes.style.display = 'none';
    }
});

/**
 * --- ULTRA ROYAL LUX UI ENGINES ---
 */

// 1. Mobile Sidebar Logic
function toggleMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (!sidebar || !overlay) return;

    sidebar.classList.toggle('mobile-active');
    overlay.classList.toggle('active');
}

// 2. Splash Screen Sequencer
document.addEventListener('DOMContentLoaded', () => {
    // Just focus the password input when ready
    setTimeout(() => {
        document.getElementById('app-password-input')?.focus();
    }, 500);
});



// 3. Section Auto-Close on Mobile
const navItems = document.querySelectorAll('.nav-link');
navItems.forEach(item => {
    item.addEventListener('click', () => {
        if (window.innerWidth <= 991) {
            toggleMobileSidebar();
        }
    });
});

function generatePrintCalibration() {
    const dummyStudent = {
        name: 'طالب تجريبي (معايرة)',
        qrCode: '1234567890123',
        grade: 'test',
        groupId: 'test'
    };
    const mode = document.getElementById('print-type-main').value;
    const thermalWidth = document.getElementById('thermal-width-select')?.value || '80mm';
    generatePrintableIDCards([dummyStudent], mode, thermalWidth);
}
