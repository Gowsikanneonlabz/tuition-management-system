import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Query } from '@nestjs/common';
import { StudentsService } from './students.service';
import { EmailService } from '../email/email.service';
import { CreateStudentDto, UpdateStudentDto } from './dto/student.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ROLE_ENUM } from '../../common/constants/app.constants';
import { PaginationDto } from '../../common/dto/pagination.dto';

/**
 * Students Controller (Skeleton)
 * - Create student
 * - Get all students
 * - Get student by ID
 * - Update student
 * - Delete student
 */
@Controller('students')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StudentsController {
  constructor(private studentsService: StudentsService, private emailService: EmailService) {}

  @Post()
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER)
  async create(@Body() createStudentDto: CreateStudentDto): Promise<any> {
    // TODO: Implement create endpoint
    return this.studentsService.create(createStudentDto);
  }

  @Post(':id/approve')
  @Roles(ROLE_ENUM.ADMIN)
  async approve(@Param('id') id: string, @Body('reason') reason?: string, @CurrentUser() currentUser?: any): Promise<any> {
    const result = await this.studentsService.approveStudent(id, currentUser.id);
    
    // Send verification email
    if (result.user) {
      const user = result.user as any;
      const fullName = `${user.firstName} ${user.lastName}`;
      await this.emailService.sendVerificationEmail(user.email, fullName);
    }
    
    return result;
  }

  @Post(':id/reject')
  @Roles(ROLE_ENUM.ADMIN)
  async reject(@Param('id') id: string, @Body('reason') reason?: string, @CurrentUser() currentUser?: any): Promise<any> {
    const result = await this.studentsService.rejectStudent(id, currentUser.id, reason);

    // Send rejection email to student if user info available
    if (result && result.email) {
      const fullName = result.fullName || '';
      await this.emailService.sendRejectionEmail(result.email, fullName);
    }

    return result;
  }

  @Get()
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER)
  async findAll(@Query() paginationDto: PaginationDto): Promise<any> {
    // TODO: Implement find all endpoint
    return this.studentsService.findAll(paginationDto);
  }

  @Get(':id')
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER, ROLE_ENUM.STUDENT)
  async findById(@Param('id') id: string): Promise<any> {
    // TODO: Implement find by ID endpoint
    return this.studentsService.findById(id);
  }

  @Put(':id')
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER)
  async update(
    @Param('id') id: string,
    @Body() updateStudentDto: UpdateStudentDto,
  ): Promise<any> {
    // TODO: Implement update endpoint
    return this.studentsService.update(id, updateStudentDto);
  }

  @Delete(':id')
  @Roles(ROLE_ENUM.ADMIN)
  async delete(@Param('id') id: string): Promise<any> {
    // TODO: Implement delete endpoint
    return this.studentsService.delete(id);
  }

  @Put(':id/payment')
  @Roles(ROLE_ENUM.ADMIN)
  async updatePaymentStatus(
    @Param('id') id: string,
    @Body() body: { module: string; status: 'Paid' | 'Unpaid' },
  ): Promise<any> {
    return this.studentsService.updatePaymentStatus(id, body.module, body.status);
  }

  @Put(':id/attendance')
  @Roles(ROLE_ENUM.ADMIN)
  async updateAttendanceStatus(
    @Param('id') id: string,
    @Body() body: { module: string; status: 'Present' | 'Absent' },
  ): Promise<any> {
    return this.studentsService.updateAttendanceStatus(id, body.module, body.status);
  }
}
