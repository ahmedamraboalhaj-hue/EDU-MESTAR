-- Al-Amin (الأمين) Database Schema
-- Phase 1: Logic & Schema (Parsing)

-- 1. Teachers Table
CREATE TABLE teachers (
    teacher_id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) UNIQUE,
    subject VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Groups Table (Classrooms/Groups)
CREATE TABLE groups (
    group_id SERIAL PRIMARY KEY,
    group_name VARCHAR(100) NOT NULL,
    teacher_id INTEGER REFERENCES teachers(teacher_id),
    grade_level VARCHAR(50),
    schedule TEXT, -- JSON or String describing days/times
    base_fee DECIMAL(10, 2)
);

-- 3. Students Table
CREATE TABLE students (
    student_id SERIAL PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    parent_phone VARCHAR(20) NOT NULL,
    qr_code_token VARCHAR(255) UNIQUE,
    group_id INTEGER REFERENCES groups(group_id),
    balance DECIMAL(10, 2) DEFAULT 0.00, -- Negative means debt
    status VARCHAR(20) DEFAULT 'active', -- active, suspended, graduated
    joining_date DATE DEFAULT CURRENT_DATE
);

-- 4. Sessions Table (Occurrences of classes)
CREATE TABLE sessions (
    session_id SERIAL PRIMARY KEY,
    group_id INTEGER REFERENCES groups(group_id),
    session_date TIMESTAMP NOT NULL,
    topic VARCHAR(255),
    is_cancelled BOOLEAN DEFAULT FALSE
);

-- 5. Attendance Table
CREATE TABLE attendance (
    attendance_id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES sessions(session_id),
    student_id INTEGER REFERENCES students(student_id),
    status VARCHAR(20) DEFAULT 'present', -- present, absent, late, excused
    check_in_time TIMESTAMP,
    notes TEXT
);

-- 6. Payments Table
CREATE TABLE payments (
    payment_id SERIAL PRIMARY KEY,
    student_id INTEGER REFERENCES students(student_id),
    amount DECIMAL(10, 2) NOT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_type VARCHAR(50), -- monthly, per_session, books, other
    notes TEXT
);

-- 7. Exams Table
CREATE TABLE exams (
    exam_id SERIAL PRIMARY KEY,
    group_id INTEGER REFERENCES groups(group_id),
    exam_title VARCHAR(255) NOT NULL,
    total_marks INTEGER DEFAULT 100,
    exam_date DATE DEFAULT CURRENT_DATE
);

-- 8. Scores Table (For AI Analysis)
CREATE TABLE scores (
    score_id SERIAL PRIMARY KEY,
    exam_id INTEGER REFERENCES exams(exam_id),
    student_id INTEGER REFERENCES students(student_id),
    obtained_marks DECIMAL(5, 2),
    teacher_notes TEXT, -- Seed for AI reports
    status VARCHAR(50) -- passed, failed, excellent
);

-- 9. Gamification (Points & Badges)
CREATE TABLE badges (
    badge_id SERIAL PRIMARY KEY,
    badge_name VARCHAR(100),
    icon_class VARCHAR(50), -- FontAwesome icon
    description TEXT
);

CREATE TABLE student_badges (
    student_id INTEGER REFERENCES students(student_id),
    badge_id INTEGER REFERENCES badges(badge_id),
    awarded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (student_id, badge_id)
);

-- Update students table with points column
ALTER TABLE students ADD COLUMN total_points INTEGER DEFAULT 0;

-- 10. Expenses Table
CREATE TABLE expenses (
    expense_id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    category VARCHAR(100), -- rent, salary, printing, tools
    expense_date DATE DEFAULT CURRENT_DATE,
    notes TEXT
);

-- 11. Handouts/Materials Table
CREATE TABLE handouts (
    handout_id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    total_copies INTEGER,
    distribution_date DATE DEFAULT CURRENT_DATE
);

CREATE TABLE student_handouts (
    student_id INTEGER REFERENCES students(student_id),
    handout_id INTEGER REFERENCES handouts(handout_id),
    received_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (student_id, handout_id)
);

-- Indexing for performance
CREATE INDEX idx_student_qr ON students(qr_code_token);
CREATE INDEX idx_attendance_session ON attendance(session_id);
CREATE INDEX idx_payment_student ON payments(student_id);
CREATE INDEX idx_score_student ON scores(student_id);
CREATE INDEX idx_expense_date ON expenses(expense_date);
