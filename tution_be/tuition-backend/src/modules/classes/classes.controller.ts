import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Query } from '@nestjs/common';
import { ClassesService } from './classes.service';
import { CreateClassDto, UpdateClassDto } from './dto/class.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators';
import { ROLE_ENUM } from '../../common/constants/app.constants';
import { PaginationDto } from '../../common/dto/pagination.dto';

/**
 * Classes Controller (Skeleton)
 */
@Controller('classes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ClassesController {
  constructor(private classesService: ClassesService) {}

  @Post()
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER)
  async create(@Body() createClassDto: CreateClassDto): Promise<any> {
    return this.classesService.create(createClassDto);
  }

  @Get()
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER, ROLE_ENUM.STUDENT)
  async findAll(@Query() paginationDto: PaginationDto): Promise<any> {
    return this.classesService.findAll(paginationDto);
  }

  @Get(':id')
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER, ROLE_ENUM.STUDENT)
  async findById(@Param('id') id: string): Promise<any> {
    return this.classesService.findById(id);
  }

  @Put(':id')
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER)
  async update(
    @Param('id') id: string,
    @Body() updateClassDto: UpdateClassDto,
  ): Promise<any> {
    return this.classesService.update(id, updateClassDto);
  }

  @Delete(':id')
  @Roles(ROLE_ENUM.ADMIN)
  async delete(@Param('id') id: string): Promise<any> {
    return this.classesService.delete(id);
  }

  @Post(':id/enroll/:studentId')
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER)
  async enrollStudent(
    @Param('id') classId: string,
    @Param('studentId') studentId: string,
  ): Promise<any> {
    return this.classesService.enrollStudent(classId, studentId);
  }

  @Delete(':id/students/:studentId')
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER)
  async removeStudent(
    @Param('id') classId: string,
    @Param('studentId') studentId: string,
  ): Promise<any> {
    return this.classesService.removeStudent(classId, studentId);
  }

  @Get(':id/students')
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER, ROLE_ENUM.STUDENT)
  async getClassStudents(@Param('id') classId: string): Promise<any> {
    return this.classesService.getClassStudents(classId);
  }
}
