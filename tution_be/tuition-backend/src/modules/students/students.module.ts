import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StudentsController } from './students.controller';
import { StudentsService } from './students.service';
import { StudentSchema } from './schemas/student.schema';
import { User, UserSchema } from '../auth/schemas/user.schema';
import { QrModule } from '../qr/qr.module';
import { EmailModule } from '../email/email.module';
import { StudentDashboardService } from './dashboard.service';
import { StudentDashboardController } from './dashboard.controller';

/**
 * Students Module
 * - Student management
 * - Student enrollment tracking
 * - Student profiles and data
 */
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Student', schema: StudentSchema },
      { name: User.name, schema: UserSchema },
    ]),
    QrModule,
    EmailModule,
  ],
  controllers: [StudentsController, StudentDashboardController],
  providers: [StudentsService, StudentDashboardService],
  exports: [StudentsService, StudentDashboardService],
})
export class StudentsModule {}
