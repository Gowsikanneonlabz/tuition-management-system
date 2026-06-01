import { Logger as NestLogger } from '@nestjs/common';

/**
 * Application Logger Utility
 */
export class LoggerUtil extends NestLogger {
  log(message: string, context?: string): void {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${context || 'LOG'}: ${message}`);
  }

  error(message: string, trace?: string, context?: string): void {
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] ${context || 'ERROR'}: ${message}`);
    if (trace) {
      console.error(`Stack: ${trace}`);
    }
  }

  warn(message: string, context?: string): void {
    const timestamp = new Date().toISOString();
    console.warn(`[${timestamp}] ${context || 'WARN'}: ${message}`);
  }

  debug(message: string, context?: string): void {
    if (process.env.DEBUG) {
      const timestamp = new Date().toISOString();
      console.debug(`[${timestamp}] ${context || 'DEBUG'}: ${message}`);
    }
  }
}
