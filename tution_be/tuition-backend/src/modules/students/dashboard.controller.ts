import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { StudentDashboardService } from './dashboard.service';

@Controller('student/dashboard')
@UseGuards(JwtAuthGuard)
export class StudentDashboardController {
  constructor(private readonly svc: StudentDashboardService) {}

  @Get()
  async getDashboard(@CurrentUser() user: any) {
    const profile = await this.svc.getProfileByUserId(user.id);
    const studentId = profile.student._id.toString();
    const [attendance, payments, exams, timetable, announcements, qr] = await Promise.all([
      this.svc.getAttendance(studentId),
      this.svc.getPayments(studentId),
      this.svc.getExams(studentId),
      this.svc.getTimetableForStudent(studentId),
      this.svc.getAnnouncementsForStudent(studentId),
      this.svc.getQrCard(studentId),
    ]);

    return {
      profile,
      attendance,
      payments,
      exams,
      timetable,
      announcements,
      qr,
    };
  }
}
