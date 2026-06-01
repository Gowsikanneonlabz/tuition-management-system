import { registerAs } from '@nestjs/config';

/**
 * QR Code Configuration
 */
export const qrConfig = registerAs('qr', () => ({
  errorCorrectionLevel: process.env.QR_ERROR_CORRECTION || 'H',
  type: process.env.QR_TYPE || 'image/png',
  quality: parseFloat(process.env.QR_QUALITY || '0.92'),
  width: parseInt(process.env.QR_WIDTH || '200', 10),
  margin: parseInt(process.env.QR_MARGIN || '1', 10),
  color: {
    dark: process.env.QR_DARK_COLOR || '#000000',
    light: process.env.QR_LIGHT_COLOR || '#FFFFFF',
  },
}));

export const getQrConfig = () => qrConfig;
