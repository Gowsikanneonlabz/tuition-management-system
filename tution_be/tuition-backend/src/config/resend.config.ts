import { registerAs } from '@nestjs/config';

/**
 * Resend Email Service Configuration
 */
/**
 * Resend (email) configuration.
 * Keep the API key secret in production and provide the FROM email address.
 */
export const resendConfig = registerAs('resend', () => ({
  apiKey: process.env.RESEND_API_KEY || '',
  fromEmail: process.env.RESEND_FROM_EMAIL || 'noreply@example.com',
  fromName: process.env.RESEND_FROM_NAME || 'Tuition Management System',
  // Optional frontend URL for building links inside emails
  frontendUrl: process.env.FRONTEND_URL || process.env.CLIENT_URL || undefined,
}));

export const getResendConfig = () => resendConfig;
