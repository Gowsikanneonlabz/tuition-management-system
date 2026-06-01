import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { ROLE_ENUM } from '../../common/constants/app.constants';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { TeacherDashboardService } from './dashboard.service';

@Controller('teacher/dashboard')
@UseGuards(JwtAuthGuard)
@Roles(ROLE_ENUM.TEACHER)
export class TeacherDashboardController {
  constructor(private svc: TeacherDashboardService) {}

  @Get('timetable')
  async getTimetable(@CurrentUser() user: any) {
    return this.svc.getTimetable(user.id);
  }

  @Get('students')
  async getStudents(@CurrentUser() user: any) {
    return this.svc.getStudentsForTeacher(user.id);
  }

  @Post('attendance/mark')
  async markAttendance(@Body() body: { sessionId: string; studentId: string; status: string }, @CurrentUser() user: any) {
    return this.svc.markAttendance(body.sessionId, body.studentId, body.status, user.id);
  }

  @Post('exams/mark')
  async markExam(@Body() body: { examId: string; studentId: string; marks: number }, @CurrentUser() user: any) {
    return this.svc.enterExamMark(body.examId, body.studentId, body.marks, user.id);
  }

  @Get('reports')
  async getReports(@CurrentUser() user: any) {
    return this.svc.getReports(user.id);
  }
}
