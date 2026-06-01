import type { AccountStatus, UserRole } from "@/types/auth";

export interface StudentRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  className: string;
  courseId?: string;
  attendanceRate: number;
  status: AccountStatus;
  enrollmentStatus: "active" | "inactive" | "pending_approval" | "rejected";
  guardianName?: string;
  createdAt: string;
}

export interface StudentCreatePayload {
  name: string;
  email: string;
  phone: string;
  className: string;
  courseId?: string;
  guardianName?: string;
  password?: string;
}

export interface StudentUpdatePayload extends Partial<StudentCreatePayload> {
  attendanceRate?: number;
  status?: AccountStatus;
  enrollmentStatus?: StudentRecord["enrollmentStatus"];
}

export interface TeacherRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  courseIds: string[];
  rating: number;
  status: "active" | "inactive";
  role: UserRole;
}

export interface TeacherCreatePayload {
  name: string;
  email: string;
  phone: string;
  subject: string;
  courseIds: string[];
  password: string;
}

export interface TeacherUpdatePayload extends Partial<TeacherCreatePayload> {
  status?: TeacherRecord["status"];
}

export interface CourseRecord {
  id: string;
  title: string;
  code: string;
  level: string;
  teacherId?: string;
  teacherName?: string;
  studentCount: number;
  capacity: number;
  fee: number;
  status: "active" | "draft" | "archived";
}

export interface CourseCreatePayload {
  title: string;
  code: string;
  level: string;
  teacherId?: string;
  capacity: number;
  fee: number;
  status?: CourseRecord["status"];
}

export interface CourseUpdatePayload extends Partial<CourseCreatePayload> {}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  courseId: string;
  date: string;
  status: "present" | "absent" | "late";
  markedBy: string;
}

export interface AttendanceCreatePayload {
  studentId: string;
  courseId: string;
  date: string;
  status: AttendanceRecord["status"];
  remarks?: string;
}

export interface ExamRecord {
  id: string;
  title: string;
  subject: string;
  className: string;
  marks: number;
  maxMarks: number;
  grade: string;
  published: boolean;
  examDate: string;
}

export interface ExamCreatePayload {
  title: string;
  subject: string;
  className: string;
  marks: number;
  maxMarks: number;
  grade?: string;
  published?: boolean;
  examDate: string;
}

export interface PaymentRecord {
  id: string;
  invoiceNumber: string;
  studentId: string;
  studentName: string;
  amount: number;
  currency: string;
  status: "paid" | "pending" | "overdue" | "refunded";
  dueDate: string;
  paidAt?: string;
}

export interface PaymentCreatePayload {
  studentId: string;
  invoiceNumber: string;
  amount: number;
  currency: string;
  status?: PaymentRecord["status"];
  dueDate: string;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  body: string;
  priority: "low" | "normal" | "high";
  published: boolean;
  audience: string;
  createdAt: string;
}

export interface AnnouncementCreatePayload {
  title: string;
  body: string;
  priority?: AnnouncementRecord["priority"];
  published?: boolean;
  audience: string;
}

export interface TimetableSlot {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  className: string;
  courseId: string;
  teacherName: string;
  room: string;
}

export interface TimetableCreatePayload {
  day: string;
  startTime: string;
  endTime: string;
  className: string;
  courseId: string;
  teacherName: string;
  room: string;
}

export interface StudentQrProfile {
  studentId: string;
  fullName: string;
  studentName?: string;
  email?: string;
  phoneNumber?: string;
  profilePhotoUrl?: string;
  registeredSubjects: string[];
  modules?: string[];
  paymentStatus?: Record<string, string>;
  attendanceStatus?: Record<string, string>;
  approvalStatus?: string;
  verificationStatus?: string;
  accountStatus?: string;
  registrationDate?: string;
  qrToken?: string;
  qrImageUrl?: string;
  verificationUrl?: string;
  generatedAt?: string;
  updatedAt?: string;
  qrActive?: boolean;
  courseName: string;
  feeStatus: "paid" | "pending" | "overdue" | "scholarship";
  attendanceRate: number;
  instituteName: string;
  registrationNumber: string;
  academicYear: string;
  isActive: boolean;
}

export interface QrVerificationRecord {
  verified?: boolean;
  valid?: boolean;
  scannedAt: string;
  profile: StudentQrProfile;
  source: "qr" | "manual" | "api";
}

export interface QrAttendancePayload {
  studentId: string;
  courseId: string;
  markedBy: string;
  date: string;
  source?: "qr" | "manual";
}
