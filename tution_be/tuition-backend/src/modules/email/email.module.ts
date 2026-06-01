import { Module } from '@nestjs/common';
import { EmailService } from './email.service';

/**
 * Email Module
 * - Resend email service integration
 * - Email templates
 * - Email notifications
 */
@Module({
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}
