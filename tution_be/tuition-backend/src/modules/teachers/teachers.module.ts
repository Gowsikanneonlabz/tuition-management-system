import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TeachersController } from './teachers.controller';
import { TeachersService } from './teachers.service';
import { TeacherDashboardController } from './dashboard.controller';
import { TeacherDashboardService } from './dashboard.service';

/**
 * Teachers Module
 */
@Module({
  imports: [
    MongooseModule.forFeature([
      // Teacher schema will be registered here
    ]),
  ],
  controllers: [TeachersController, TeacherDashboardController],
  providers: [TeachersService, TeacherDashboardService],
  exports: [TeachersService, TeacherDashboardService],
})
export class TeachersModule {}
