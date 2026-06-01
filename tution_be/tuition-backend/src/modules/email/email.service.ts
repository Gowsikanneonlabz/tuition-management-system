import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

/**
 * Email Service
 * - Email sending via Resend
 * - Email template rendering
 * - Email queue management
 */
@Injectable()
export class EmailService {
  private resend: Resend;

  constructor(private configService: ConfigService) {
    this.resend = new Resend(this.configService.get<string>('RESEND_API_KEY'));
  }

  async sendRegistrationEmail(email: string, name: string): Promise<any> {
    try {
      const fromEmail = this.configService.get<string>('RESEND_FROM_EMAIL') || 'noreply@example.com';
      const fromName = this.configService.get<string>('RESEND_FROM_NAME') || 'Tuition Management System';

      await this.resend.emails.send({
        from: `${fromName} <${fromEmail}>`,
        to: email,
        subject: 'Registration Successful',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Registration Successful</h2>
            <p>Dear ${name},</p>
            <p>Your registration has been received successfully.</p>
            <p>Your account is currently pending verification by the administrator.</p>
            <p>You will receive another email once verification is completed.</p>
            <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
          </div>
        `,
      });

      return { success: true };
    } catch (error) {
      console.error('Failed to send registration email:', error);
      const message = error instanceof Error ? error.message : typeof error === 'string' ? error : JSON.stringify(error);
      return { success: false, error: message };
    }
  }

  async sendVerificationEmail(email: string, name: string): Promise<any> {
    try {
      const fromEmail = this.configService.get<string>('RESEND_FROM_EMAIL') || 'noreply@example.com';
      const fromName = this.configService.get<string>('RESEND_FROM_NAME') || 'Tuition Management System';

      await this.resend.emails.send({
        from: `${fromName} <${fromEmail}>`,
        to: email,
        subject: 'Student Verification Approved',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Student Verification Approved</h2>
            <p>Dear ${name},</p>
            <p>Your account has been approved.</p>
            <p>Your digital student QR card has been generated.</p>
            <p>Login and access your dashboard.</p>
            <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
          </div>
        `,
      });

      return { success: true };
    } catch (error) {
      console.error('Failed to send verification email:', error);
      const message = error instanceof Error ? error.message : typeof error === 'string' ? error : JSON.stringify(error);
      return { success: false, error: message };
    }
  }

  async sendPasswordResetEmail(email: string, resetToken: string): Promise<any> {
    try {
      const fromEmail = this.configService.get<string>('RESEND_FROM_EMAIL') || 'noreply@example.com';
      const fromName = this.configService.get<string>('RESEND_FROM_NAME') || 'Tuition Management System';
      const frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3001';
      const resetLink = `${frontendUrl}/reset-password?token=${resetToken}`;

      await this.resend.emails.send({
        from: `${fromName} <${fromEmail}>`,
        to: email,
        subject: 'Password Reset Request',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Password Reset Request</h2>
            <p>You have requested to reset your password.</p>
            <p>Click the link below to reset your password:</p>
            <p><a href="${resetLink}" style="color: #0066cc; text-decoration: none;">Reset Password</a></p>
            <p>This link will expire in 15 minutes.</p>
            <p>If you did not request this, please ignore this email.</p>
            <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
          </div>
        `,
      });

      return { success: true };
    } catch (error) {
      console.error('Failed to send password reset email:', error);
      const message = error instanceof Error ? error.message : typeof error === 'string' ? error : JSON.stringify(error);
      return { success: false, error: message };
    }
  }

  async sendPasswordChangedEmail(email: string, name: string): Promise<any> {
    try {
      const fromEmail = this.configService.get<string>('RESEND_FROM_EMAIL') || 'noreply@example.com';
      const fromName = this.configService.get<string>('RESEND_FROM_NAME') || 'Tuition Management System';

      await this.resend.emails.send({
        from: `${fromName} <${fromEmail}>`,
        to: email,
        subject: 'Password Changed Successfully',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Password Changed Successfully</h2>
            <p>Dear ${name},</p>
            <p>Your password has been changed successfully.</p>
            <p>If you did not make this change, please contact support immediately.</p>
            <p>Thank you.</p>
            <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
          </div>
        `,
      });

      return { success: true };
    } catch (error) {
      console.error('Failed to send password changed email:', error);
      const message = error instanceof Error ? error.message : typeof error === 'string' ? error : JSON.stringify(error);
      return { success: false, error: message };
    }
  }

  async sendRejectionEmail(email: string, name: string): Promise<any> {
    try {
      const fromEmail = this.configService.get<string>('RESEND_FROM_EMAIL') || 'noreply@example.com';
      const fromName = this.configService.get<string>('RESEND_FROM_NAME') || 'Tuition Management System';

      await this.resend.emails.send({
        from: `${fromName} <${fromEmail}>`,
        to: email,
        subject: 'Verification Rejected',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Verification Rejected</h2>
            <p>Hello ${name},</p>
            <p>Your registration was reviewed.</p>
            <p>Unfortunately your account has not been approved.</p>
            <p>Please contact administration.</p>
            <p style="color: #666; font-size: 12px;">This is an automated email. Please do not reply.</p>
          </div>
        `,
      });

      return { success: true };
    } catch (error) {
      console.error('Failed to send rejection email:', error);
      const message = error instanceof Error ? error.message : typeof error === 'string' ? error : JSON.stringify(error);
      return { success: false, error: message };
    }
  }

  async sendWelcomeEmail(email: string, name: string): Promise<any> {
    return this.sendRegistrationEmail(email, name);
  }

  async sendClassNotification(email: string, classData: any): Promise<any> {
    return { success: true };
  }

  async sendPaymentReceipt(email: string, paymentData: any): Promise<any> {
    return { success: true };
  }

  async sendAttendanceReport(email: string, reportData: any): Promise<any> {
    return { success: true };
  }
}
