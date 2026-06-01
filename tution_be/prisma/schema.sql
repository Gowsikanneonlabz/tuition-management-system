-- PostgreSQL schema for tution_be
-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enums / domain types
CREATE TYPE user_role AS ENUM ('ADMIN','STAFF','TEACHER','STUDENT','GUARDIAN');
CREATE TYPE user_status AS ENUM ('ACTIVE','INACTIVE','SUSPENDED','PENDING');
CREATE TYPE approval_status AS ENUM ('DRAFT','PENDING_REVIEW','APPROVED','REJECTED');
CREATE TYPE attendance_status AS ENUM ('PRESENT','ABSENT','LATE','EXCUSED');
CREATE TYPE payment_status AS ENUM ('PENDING','PAID','FAILED','REFUNDED','CANCELLED');
CREATE TYPE exam_type AS ENUM ('QUIZ','MIDTERM','FINAL','PRACTICAL','ORAL');
CREATE TYPE session_type AS ENUM ('LECTURE','LAB','TUTORIAL','EXAM');

-- users
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  password_hash text,
  role user_role NOT NULL DEFAULT 'STUDENT',
  status user_status NOT NULL DEFAULT 'PENDING',
  first_name text,
  last_name text,
  phone text,
  profile jsonb,
  is_email_verified boolean NOT NULL DEFAULT FALSE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);
CREATE INDEX idx_users_role ON users(role);

-- students
CREATE TABLE students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  enrollment_no varchar(64) UNIQUE,
  admission_date date,
  batch varchar(64),
  dob date,
  guardian jsonb,
  status user_status NOT NULL DEFAULT 'ACTIVE',
  approval_status approval_status NOT NULL DEFAULT 'APPROVED',
  submitted_by uuid REFERENCES users(id),
  submitted_at timestamptz,
  approved_by uuid REFERENCES users(id),
  approved_at timestamptz,
  approval_notes text,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);
CREATE INDEX idx_students_enrollment_no ON students(enrollment_no);

-- teachers
CREATE TABLE teachers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  employee_no varchar(64) UNIQUE,
  hire_date date,
  department varchar(128),
  designation varchar(128),
  status user_status NOT NULL DEFAULT 'ACTIVE',
  approval_status approval_status NOT NULL DEFAULT 'APPROVED',
  submitted_by uuid REFERENCES users(id),
  submitted_at timestamptz,
  approved_by uuid REFERENCES users(id),
  approved_at timestamptz,
  approval_notes text,
  profile jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);
CREATE INDEX idx_teachers_employee_no ON teachers(employee_no);

-- courses
CREATE TABLE courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(32) NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  duration_months int,
  capacity int,
  is_active boolean NOT NULL DEFAULT TRUE,
  status user_status NOT NULL DEFAULT 'ACTIVE',
  approval_status approval_status NOT NULL DEFAULT 'PENDING_REVIEW',
  submitted_by uuid REFERENCES users(id),
  submitted_at timestamptz,
  approved_by uuid REFERENCES users(id),
  approved_at timestamptz,
  approval_notes text,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);
CREATE INDEX idx_courses_code ON courses(code);

-- subjects
CREATE TABLE subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code varchar(32),
  name text NOT NULL,
  description text,
  course_id uuid REFERENCES courses(id) ON DELETE SET NULL,
  credits int,
  is_active boolean NOT NULL DEFAULT TRUE,
  approval_status approval_status NOT NULL DEFAULT 'PENDING_REVIEW',
  submitted_by uuid REFERENCES users(id),
  submitted_at timestamptz,
  approved_by uuid REFERENCES users(id),
  approved_at timestamptz,
  approval_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);
CREATE INDEX idx_subjects_code ON subjects(code);

-- course_subjects (many-to-many)
CREATE TABLE course_subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  UNIQUE (course_id, subject_id)
);
CREATE INDEX idx_course_subjects_course ON course_subjects(course_id);

-- enrollments (student-course many-to-many)
CREATE TABLE enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  status varchar(32) NOT NULL DEFAULT 'ENROLLED',
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  withdrawn_at timestamptz,
  UNIQUE (student_id, course_id)
);
CREATE INDEX idx_enrollments_student ON enrollments(student_id);

-- modules (content modules within subjects)
CREATE TABLE modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  title text NOT NULL,
  slug varchar(160),
  description text,
  content jsonb,
  ordinal int NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT FALSE,
  publish_at timestamptz,
  approval_status approval_status NOT NULL DEFAULT 'PENDING_REVIEW',
  submitted_by uuid REFERENCES users(id),
  submitted_at timestamptz,
  approved_by uuid REFERENCES users(id),
  approved_at timestamptz,
  approval_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);
CREATE INDEX idx_modules_subject ON modules(subject_id);
CREATE INDEX idx_modules_subject_ordinal ON modules(subject_id, ordinal);

-- class sessions and attendance
CREATE TABLE class_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid REFERENCES courses(id) ON DELETE SET NULL,
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  teacher_id uuid REFERENCES teachers(id) ON DELETE SET NULL,
  session_type session_type NOT NULL DEFAULT 'LECTURE',
  title text,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  location text,
  capacity int,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_class_sessions_time ON class_sessions(start_time);

CREATE TABLE attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  status attendance_status NOT NULL DEFAULT 'ABSENT',
  recorded_by uuid REFERENCES users(id),
  recorded_at timestamptz NOT NULL DEFAULT now(),
  method varchar(32) NOT NULL DEFAULT 'manual',
  notes text,
  UNIQUE (session_id, student_id)
);
CREATE INDEX idx_attendance_session_student ON attendance_records(session_id, student_id);
CREATE INDEX idx_attendance_student ON attendance_records(student_id);

-- exams, registrations, results
CREATE TABLE exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid REFERENCES courses(id) ON DELETE SET NULL,
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text,
  exam_type exam_type NOT NULL DEFAULT 'MIDTERM',
  start_at timestamptz,
  end_at timestamptz,
  max_marks numeric(8,2),
  is_published boolean NOT NULL DEFAULT FALSE,
  approval_status approval_status NOT NULL DEFAULT 'PENDING_REVIEW',
  submitted_by uuid REFERENCES users(id),
  submitted_at timestamptz,
  approved_by uuid REFERENCES users(id),
  approved_at timestamptz,
  approval_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_exams_time ON exams(start_at);

CREATE TABLE exam_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  registered_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (exam_id, student_id)
);

CREATE TABLE exam_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  marks numeric(8,2),
  grade varchar(8),
  remarks text,
  graded_by uuid REFERENCES teachers(id),
  graded_at timestamptz,
  UNIQUE (exam_id, student_id)
);
CREATE INDEX idx_exam_results_student ON exam_results(student_id);

-- payments
CREATE TABLE payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id) ON DELETE SET NULL,
  amount numeric(12,2) NOT NULL,
  currency varchar(8) NOT NULL DEFAULT 'USD',
  status payment_status NOT NULL DEFAULT 'PENDING',
  provider varchar(64),
  provider_ref varchar(128),
  provider_payload jsonb,
  invoice_no varchar(64) UNIQUE,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz
);
CREATE INDEX idx_payments_student ON payments(student_id);
CREATE INDEX idx_payments_status ON payments(status);

-- announcements
CREATE TABLE announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  body text NOT NULL,
  author_id uuid REFERENCES users(id),
  target_type varchar(32) NOT NULL DEFAULT 'GLOBAL',
  target_id uuid,
  pinned boolean NOT NULL DEFAULT FALSE,
  is_published boolean NOT NULL DEFAULT FALSE,
  publish_at timestamptz,
  expires_at timestamptz,
  approval_status approval_status NOT NULL DEFAULT 'PENDING_REVIEW',
  submitted_by uuid REFERENCES users(id),
  submitted_at timestamptz,
  approved_by uuid REFERENCES users(id),
  approved_at timestamptz,
  approval_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_announcements_publish ON announcements(publish_at);

-- timetable entries
CREATE TABLE timetable_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid REFERENCES courses(id) ON DELETE CASCADE,
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  teacher_id uuid REFERENCES teachers(id) ON DELETE SET NULL,
  day_of_week smallint NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time time NOT NULL,
  end_time time NOT NULL,
  room varchar(128),
  recur_rule varchar(256),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (course_id, subject_id, day_of_week, start_time, room)
);
CREATE INDEX idx_timetable_course ON timetable_entries(course_id);

-- qr codes
CREATE TABLE qr_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text NOT NULL UNIQUE,
  purpose varchar(64) NOT NULL,
  student_id uuid REFERENCES students(id),
  created_by uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  used_at timestamptz,
  used_by uuid REFERENCES users(id),
  metadata jsonb
);
CREATE INDEX idx_qr_student ON qr_codes(student_id);

-- audit logs
CREATE TABLE audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type varchar(128) NOT NULL,
  entity_id uuid,
  action varchar(64) NOT NULL,
  performed_by uuid REFERENCES users(id),
  performed_at timestamptz NOT NULL DEFAULT now(),
  changes jsonb,
  meta jsonb
);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);

-- Optional: seed or helper tables can be added below
