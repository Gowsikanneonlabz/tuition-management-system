import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AttendanceController } from './attendance.controller';
import { AttendanceService } from './attendance.service';

/**
 * Attendance Module
 * - Attendance tracking
 * - QR code attendance
 * - Attendance reports
 */
@Module({
  imports: [
    MongooseModule.forFeature([
      // Attendance schema will be registered here
    ]),
  ],
  controllers: [AttendanceController],
  providers: [AttendanceService],
  exports: [AttendanceService],
})
export class AttendanceModule {}
