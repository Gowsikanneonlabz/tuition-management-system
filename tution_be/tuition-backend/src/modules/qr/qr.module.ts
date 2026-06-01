import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { QrService } from './qr.service';
import { QrController } from './qr.controller';
import { Student, StudentSchema } from '../students/schemas/student.schema';

/**
 * QR Code Module
 * - QR code generation for attendance
 * - QR code validation
 * - QR code verification
 */
@Module({
  imports: [
    MongooseModule.forFeature([{ name: Student.name, schema: StudentSchema }]),
  ],
  controllers: [QrController],
  providers: [QrService],
  exports: [QrService],
})
export class QrModule {}
