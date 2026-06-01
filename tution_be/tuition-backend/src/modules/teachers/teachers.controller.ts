import { Controller, Get, Post, Body, Param, Put, Delete, UseGuards, Query } from '@nestjs/common';
import { TeachersService } from './teachers.service';
import { CreateTeacherDto, UpdateTeacherDto } from './dto/teacher.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../../common/decorators';
import { ROLE_ENUM } from '../../common/constants/app.constants';
import { PaginationDto } from '../../common/dto/pagination.dto';

/**
 * Teachers Controller (Skeleton)
 */
@Controller('teachers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TeachersController {
  constructor(private teachersService: TeachersService) {}

  @Post()
  @Roles(ROLE_ENUM.ADMIN)
  async create(@Body() createTeacherDto: CreateTeacherDto): Promise<any> {
    return this.teachersService.create(createTeacherDto);
  }

  @Get()
  @Roles(ROLE_ENUM.ADMIN)
  async findAll(@Query() paginationDto: PaginationDto): Promise<any> {
    return this.teachersService.findAll(paginationDto);
  }

  @Get(':id')
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER)
  async findById(@Param('id') id: string): Promise<any> {
    return this.teachersService.findById(id);
  }

  @Put(':id')
  @Roles(ROLE_ENUM.ADMIN)
  async update(
    @Param('id') id: string,
    @Body() updateTeacherDto: UpdateTeacherDto,
  ): Promise<any> {
    return this.teachersService.update(id, updateTeacherDto);
  }

  @Delete(':id')
  @Roles(ROLE_ENUM.ADMIN)
  async delete(@Param('id') id: string): Promise<any> {
    return this.teachersService.delete(id);
  }

  @Get(':id/classes')
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER)
  async getTeacherClasses(@Param('id') teacherId: string): Promise<any> {
    return this.teachersService.getTeacherClasses(teacherId);
  }
}
