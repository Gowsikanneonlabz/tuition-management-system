import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Query } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { CreateAttendanceDto, UpdateAttendanceDto } from './dto/attendance.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators';
import { ROLE_ENUM } from '../../common/constants/app.constants';
import { PaginationDto } from '../../common/dto/pagination.dto';

/**
 * Attendance Controller (Skeleton)
 */
@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendanceController {
  constructor(private attendanceService: AttendanceService) {}

  @Post()
  @Roles(ROLE_ENUM.TEACHER, ROLE_ENUM.ADMIN)
  async markAttendance(@Body() createAttendanceDto: CreateAttendanceDto): Promise<any> {
    return this.attendanceService.markAttendance(createAttendanceDto);
  }

  @Get()
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER)
  async findAll(@Query() paginationDto: PaginationDto): Promise<any> {
    return this.attendanceService.findAll(paginationDto);
  }

  @Get(':id')
  async findById(@Param('id') id: string): Promise<any> {
    return this.attendanceService.findById(id);
  }

  @Put(':id')
  @Roles(ROLE_ENUM.TEACHER, ROLE_ENUM.ADMIN)
  async update(
    @Param('id') id: string,
    @Body() updateAttendanceDto: UpdateAttendanceDto,
  ): Promise<any> {
    return this.attendanceService.update(id, updateAttendanceDto);
  }

  @Delete(':id')
  @Roles(ROLE_ENUM.ADMIN)
  async delete(@Param('id') id: string): Promise<any> {
    return this.attendanceService.delete(id);
  }

  @Get('student/:studentId')
  async getStudentAttendance(
    @Param('studentId') studentId: string,
    @Query() paginationDto: PaginationDto,
  ): Promise<any> {
    return this.attendanceService.getStudentAttendance(studentId, paginationDto);
  }

  @Get('class/:classId')
  @Roles(ROLE_ENUM.TEACHER, ROLE_ENUM.ADMIN)
  async getClassAttendance(@Param('classId') classId: string): Promise<any> {
    return this.attendanceService.getClassAttendance(classId);
  }
}
