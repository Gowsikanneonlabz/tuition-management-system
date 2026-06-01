import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';

@Injectable()
export class TeacherDashboardService {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  async getTimetable(teacherId: string) {
    const timetable = this.connection.collection('timetable_entries');
    const rows = await timetable.find({ teacher_id: new (require('mongodb').ObjectId)(teacherId) }).sort({ day_of_week: 1, start_time: 1 }).toArray();
    return rows;
  }

  async getStudentsForTeacher(teacherId: string) {
    const classes = this.connection.collection('class_sessions');
    const enrollments = this.connection.collection('enrollments');
    const students = this.connection.collection('students');

    const teacherClasses = await classes.find({ teacher_id: new (require('mongodb').ObjectId)(teacherId) }).toArray();
    const courseIds = teacherClasses.map((c) => c.course_id).filter(Boolean).map((id) => new (require('mongodb').ObjectId)(id));
    if (!courseIds.length) return [];
    const enrollRows = await enrollments.find({ course_id: { $in: courseIds } }).toArray();
    const studentIds = enrollRows.map((e) => e.student_id).filter(Boolean).map((id) => new (require('mongodb').ObjectId)(id));
    const studentRows = await students.find({ _id: { $in: studentIds } }).toArray();
    return studentRows;
  }

  async markAttendance(sessionId: string, studentId: string, status: string, recorderId: string) {
    const attendance = this.connection.collection('attendance_records');
    const doc = {
      session_id: new (require('mongodb').ObjectId)(sessionId),
      student_id: new (require('mongodb').ObjectId)(studentId),
      status,
      recorded_by: new (require('mongodb').ObjectId)(recorderId),
      recorded_at: new Date(),
      method: 'manual',
    };
    await attendance.updateOne({ session_id: doc.session_id, student_id: doc.student_id }, { $set: doc }, { upsert: true });
    return { success: true };
  }

  async enterExamMark(examId: string, studentId: string, marks: number, gradedBy: string) {
    const examResults = this.connection.collection('exam_results');
    const doc = {
      exam_id: new (require('mongodb').ObjectId)(examId),
      student_id: new (require('mongodb').ObjectId)(studentId),
      marks,
      graded_by: new (require('mongodb').ObjectId)(gradedBy),
      graded_at: new Date(),
    };
    await examResults.updateOne({ exam_id: doc.exam_id, student_id: doc.student_id }, { $set: doc }, { upsert: true });
    return { success: true };
  }

  async getReports(teacherId: string) {
    // Simple reports: attendance per class
    const classSessions = this.connection.collection('class_sessions');
    const attendance = this.connection.collection('attendance_records');

    const sessions = await classSessions.find({ teacher_id: new (require('mongodb').ObjectId)(teacherId) }).toArray();
    const reports: any[] = [];
    for (const s of sessions) {
      const total = await attendance.countDocuments({ session_id: s._id });
      const present = await attendance.countDocuments({ session_id: s._id, status: 'PRESENT' });
      reports.push({ session: s, total, present, percent: total ? Math.round((present / total) * 100) : 0 });
    }
    return reports;
  }
}
