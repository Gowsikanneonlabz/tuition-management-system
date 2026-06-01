import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { Connection } from 'mongoose';
import { InjectConnection } from '@nestjs/mongoose';

@Injectable()
export class StudentDashboardService {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  async getProfileByUserId(userId: string) {
    const students = this.connection.collection('students');
    const users = this.connection.collection('users');
    const student = await students.findOne({ user: new (require('mongodb').ObjectId)(userId) });
    if (!student) throw new NotFoundException('Student profile not found');
    const user = await users.findOne({ _id: new (require('mongodb').ObjectId)(userId) });
    return { student, user };
  }

  async getAttendance(studentId: string, limit = 50) {
    const attendance = this.connection.collection('attendance_records');
    const records = await attendance.find({ student_id: new (require('mongodb').ObjectId)(studentId) }).sort({ recorded_at: -1 }).limit(limit).toArray();
    const total = await attendance.countDocuments({ student_id: new (require('mongodb').ObjectId)(studentId) });
    return { total, records };
  }

  async getPayments(studentId: string, limit = 20) {
    const payments = this.connection.collection('payments');
    const rows = await payments.find({ student_id: new (require('mongodb').ObjectId)(studentId) }).sort({ created_at: -1 }).limit(limit).toArray();
    const balance = await payments.aggregate([
      { $match: { student_id: new (require('mongodb').ObjectId)(studentId) } },
      { $group: { _id: null, paid: { $sum: { $cond: [{ $eq: ['$status', 'PAID'] }, '$amount', 0] } }, total: { $sum: '$amount' } } },
    ]).toArray();
    return { rows, summary: balance[0] || { paid: 0, total: 0 } };
  }

  async getExams(studentId: string, limit = 20) {
    const examResults = this.connection.collection('exam_results');
    const rows = await examResults.find({ student_id: new (require('mongodb').ObjectId)(studentId) }).sort({ graded_at: -1 }).limit(limit).toArray();
    return rows;
  }

  async getTimetableForStudent(studentId: string) {
    const enrollments = this.connection.collection('enrollments');
    const timetable = this.connection.collection('timetable_entries');
    const studentEnrolls = await enrollments.find({ student_id: new (require('mongodb').ObjectId)(studentId) }).toArray();
    const courseIds = studentEnrolls.map((e) => e.course_id).filter(Boolean);
    if (!courseIds.length) return [];
    const objectIds = courseIds.map((id) => new (require('mongodb').ObjectId)(id));
    const rows = await timetable.find({ course_id: { $in: objectIds } }).sort({ day_of_week: 1, start_time: 1 }).toArray();
    return rows;
  }

  async getAnnouncementsForStudent(studentId: string) {
    const announcements = this.connection.collection('announcements');
    // global + targeted to student's courses
    const enrollments = this.connection.collection('enrollments');
    const studentEnrolls = await enrollments.find({ student_id: new (require('mongodb').ObjectId)(studentId) }).toArray();
    const courseIds = studentEnrolls.map((e) => e.course_id).filter(Boolean).map((id) => new (require('mongodb').ObjectId)(id));
    const now = new Date();
    const rows = await announcements.find({
      $and: [
        { $or: [
          { target_type: 'GLOBAL' },
          { $and: [{ target_type: 'COURSE' }, { target_id: { $in: courseIds } }] },
        ] },
        { $or: [{ is_published: true }, { publish_at: { $lte: now } }] },
      ],
    }).sort({ publish_at: -1 }).limit(50).toArray();
    return rows;
  }

  async getQrCard(studentId: string) {
    const students = this.connection.collection('students');
    const student = await students.findOne({ _id: new (require('mongodb').ObjectId)(studentId) });
    return student?.qr || null;
  }
}
