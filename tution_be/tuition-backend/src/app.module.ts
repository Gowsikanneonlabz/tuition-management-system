import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Logger } from '@nestjs/common';
import * as Joi from 'joi';
import { AppController } from './app.controller';
import { AppService } from './app.service';

// Config
import {
  databaseConfig,
  jwtConfig,
  resendConfig,
  qrConfig,
  EnvironmentVariables,
  validateEnvironment,
} from './config';
import { getMongooseConfig } from './database/mongodb/mongoose.config';

// Modules
import { AuthModule } from './modules/auth/auth.module';
import { StudentsModule } from './modules/students/students.module';
import { TeachersModule } from './modules/teachers/teachers.module';
import { AdminModule } from './modules/admin/admin.module';
import { ClassesModule } from './modules/classes/classes.module';
import { AttendanceModule } from './modules/attendance/attendance.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { EmailModule } from './modules/email/email.module';
import { QrModule } from './modules/qr/qr.module';

/**
 * Application Root Module
 *
 * This module:
 * - Configures global settings
 * - Establishes database connection
 * - Imports all feature modules
 * - Sets up application-wide providers
 *
 * Architecture: Modular - Each feature is a separate module that can be tested independently
 */
@Module({
  imports: [
    /**
     * Configuration Module - Global
     *
     * Features:
     * - Loads environment variables from .env file
     * - Validates environment variables
     * - Makes config accessible via ConfigService
     * - Enables different configs for different environments
     */
    ConfigModule.forRoot({
      // Make ConfigModule global so it's available in all modules
      isGlobal: true,

      // Load .env files consistently across environments
      envFilePath: ['.env.local', '.env'],

      // Validation schema using Joi for better validation
      validationSchema: Joi.object({
        // Application
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'staging', 'test')
          .default('development'),
        PORT: Joi.number().default(3000).min(1024).max(65535),

        // Database
        MONGODB_URI: Joi.string().required().min(10),

        // JWT
        JWT_SECRET: Joi.string().required().min(32),
        JWT_REFRESH_SECRET: Joi.string().required().min(32),
        JWT_EXPIRES_IN: Joi.string().default('24h'),
        JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),

        // CORS
        CORS_ORIGIN: Joi.string().default('*'),
        CLIENT_URL: Joi.string().uri().optional(),
        FRONTEND_URL: Joi.string().uri().optional(),

        // Email Service
        RESEND_API_KEY: Joi.string().when('NODE_ENV', {
          is: 'production',
          then: Joi.required(),
          otherwise: Joi.optional(),
        }),
        RESEND_FROM_EMAIL: Joi.string().email().default('noreply@example.com'),
        RESEND_FROM_NAME: Joi.string().default('Tuition Management System'),

        // QR Code
        QR_ERROR_CORRECTION: Joi.string().default('H'),
        QR_TYPE: Joi.string().default('image/png'),
        QR_QUALITY: Joi.string().default('0.92'),
        QR_WIDTH: Joi.string().default('200'),
        QR_MARGIN: Joi.string().default('1'),

        // Debug
        DEBUG: Joi.string().optional(),
        API_VERSION: Joi.string().default('v1'),
        API_PREFIX: Joi.string().default('api'),
      }),

      // Configuration loaders
      load: [databaseConfig, jwtConfig, resendConfig, qrConfig],

      // Fail fast if validation fails
      validationOptions: {
        allowUnknown: true,
        abortEarly: true,
      },

      // Cache environment variables (improves performance)
      cache: true,

      // Expand environment variables (allows references like ${VARIABLE})
      expandVariables: true,
    }),

    /**
     * Database Module - Global
     *
     * Features:
     * - Establishes MongoDB connection via Mongoose
     * - Connection pooling and retry logic
     * - Automatic schema registration
     * - Connection health checks
     */
    MongooseModule.forRootAsync({
      // Use factory pattern for dynamic configuration
      useFactory: (configService: ConfigService) => {
        const logger = new Logger('MongoDB');
        const { uri, ...options } = getMongooseConfig(configService);

        return {
          uri,
          ...options,

          // Auto schemas discovery
          autoIndex: process.env.NODE_ENV !== 'production',

          // Buffer commands while connecting
          bufferCommands: true,
          bufferTimeoutMS: 30000,

          connectionFactory: (connection) => {
            connection.on('connected', () => {
              logger.log(`MongoDB connected to ${connection.name || 'default'}`);
            });

            connection.on('error', (error) => {
              logger.error(`MongoDB connection error: ${error.message}`, error.stack);
            });

            connection.on('disconnected', () => {
              logger.warn('MongoDB disconnected');
            });

            return connection;
          },

          // Enable debug logging in development
        };
      },

      // Inject ConfigService as dependency
      inject: [ConfigService],
    }),

    // Feature Modules
    AuthModule,
    StudentsModule,
    TeachersModule,
    AdminModule,
    ClassesModule,
    AttendanceModule,
    PaymentsModule,
    EmailModule,
    QrModule,
  ],

  // Global controllers
  controllers: [AppController],

  // Global providers
  providers: [AppService],

  // Export providers/modules for use in other modules
  exports: [],
})
export class AppModule {}
