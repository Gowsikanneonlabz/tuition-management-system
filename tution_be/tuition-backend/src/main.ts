import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe as NestValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import csrfMiddleware from './common/middleware/csrf.middleware';
import { AppModule } from './app.module';
import { APP_CONSTANTS } from './common/constants/app.constants';
import { HttpExceptionFilter, AllExceptionsFilter } from './common/filters/http-exception.filter';
import { ResponseTransformInterceptor } from './common/interceptors/response.interceptor';
import { LoggerUtil } from './common/utils/logger.util';

/**
 * Bootstrap Application
 *
 * This function:
 * 1. Creates NestJS application
 * 2. Configures security middleware
 * 3. Sets up global pipes and filters
 * 4. Initializes API documentation
 * 5. Starts the server
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    // Use logger for development
    logger: ['error', 'warn', 'debug', 'log'],
  });

  const configService = app.get(ConfigService);
  const logger = new LoggerUtil('Main');
  const port = configService.get<number>('PORT') || 3000;
  const nodeEnv = configService.get<string>('NODE_ENV') || 'development';
  const apiVersion = configService.get<string>('API_VERSION') || 'v1';
  const apiPrefix = configService.get<string>('API_PREFIX') || 'api';
  const corsOrigin = configService.get<string>('CORS_ORIGIN') || configService.get<string>('CLIENT_URL') || '*';

  logger.log(`🚀 Starting Tuition Management System Backend`, 'Bootstrap');
  logger.log(`📍 Environment: ${nodeEnv}`, 'Bootstrap');

  /**
   * ═══════════════════════════════════════════════════════════════
   * SECURITY MIDDLEWARE
   * ═══════════════════════════════════════════════════════════════
   */

  /**
   * Helmet - Set security HTTP headers
   *
   * Protects against:
   * - Content Security Policy (CSP)
   * - X-Frame-Options (Clickjacking)
   * - X-Content-Type-Options (MIME type sniffing)
   * - Strict-Transport-Security (HSTS)
   * - And many more...
   */
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", 'data:', 'https:'],
        },
      },
      hsts: {
        maxAge: nodeEnv === 'production' ? 31536000 : 0, // 1 year in production
        preload: nodeEnv === 'production',
        includeSubDomains: nodeEnv === 'production',
      },
      frameguard: {
        action: 'deny', // Prevent iframe embedding
      },
      referrerPolicy: {
        policy: 'strict-origin-when-cross-origin',
      },
      noSniff: true,
      xssFilter: true,
      permittedCrossDomainPolicies: false,
    }),
  );

  /**
   * CORS Configuration
   *
   * Allows cross-origin requests from specified domains
   * Configurable via CORS_ORIGIN environment variable
   */
  app.enableCors({
    origin: corsOrigin === '*' ? '*' : corsOrigin.split(','),
    credentials: corsOrigin !== '*',
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Accept',
      'Origin',
      'X-Requested-With',
      'X-XSRF-TOKEN',
      'x-xsrf-token',
    ],
    exposedHeaders: ['X-Total-Count', 'X-Page-Count', 'Content-Range'],
    maxAge: 3600, // Cache CORS preflight for 1 hour
    preflightContinue: false,
    optionsSuccessStatus: 200,
  });

  // Cookie parser for reading auth cookies
  app.use(cookieParser());

  // CSRF protection (double-submit cookie)
  app.use(csrfMiddleware);

  /**
   * ═══════════════════════════════════════════════════════════════
   * API CONFIGURATION
   * ═══════════════════════════════════════════════════════════════
   */

  /**
   * Global API Prefix
   *
   * All routes will be prefixed with /api/v1
   * e.g., POST /api/v1/students
   */
  app.setGlobalPrefix(`${apiPrefix}/${apiVersion}`);

  /**
   * ═══════════════════════════════════════════════════════════════
   * GLOBAL PIPES (INPUT VALIDATION)
   * ═══════════════════════════════════════════════════════════════
   */

  /**
   * Global Validation Pipe
   *
   * Automatically validates request data against DTOs
   * - Type transformation
   * - Property validation
   * - Error formatting
   */
  app.useGlobalPipes(
    new NestValidationPipe({
      // Transform and validate
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },

      // Validation rules
      whitelist: true, // Remove unknown properties
      forbidNonWhitelisted: true, // Throw error on unknown properties
      forbidUnknownValues: true, // Throw error on unknown objects

      // Error handling
      skipMissingProperties: false,
      stopAtFirstError: false,

      // Custom error messages
      errorHttpStatusCode: 400,
    }),
  );

  /**
   * ═══════════════════════════════════════════════════════════════
   * GLOBAL FILTERS (ERROR HANDLING)
   * ═══════════════════════════════════════════════════════════════
   */

  /**
   * Global Exception Filters
   *
   * Handle all errors and format responses consistently
   * 1. HttpExceptionFilter - Handles HTTP exceptions
   * 2. AllExceptionsFilter - Catches any other exceptions
   */
  app.useGlobalFilters(
    new HttpExceptionFilter(),
    new AllExceptionsFilter(),
  );

  /**
   * ═══════════════════════════════════════════════════════════════
   * GLOBAL INTERCEPTORS (RESPONSE TRANSFORMATION)
   * ═══════════════════════════════════════════════════════════════
   */

  /**
   * Response Transform Interceptor
   *
   * Wraps all successful responses in standardized format
   * Ensures consistent API response structure
   */
  app.useGlobalInterceptors(new ResponseTransformInterceptor());

  /**
   * ═══════════════════════════════════════════════════════════════
   * API DOCUMENTATION (SWAGGER/OPENAPI)
   * ═══════════════════════════════════════════════════════════════
   */

  /**
   * Generate OpenAPI/Swagger documentation
   *
   * Endpoints:
   * - Swagger UI: /api/docs
   * - OpenAPI JSON: /api/docs-json
   */
  if (nodeEnv !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Tuition Management System API')
      .setDescription(
        'Production-grade tuition management backend API documentation',
      )
      .setVersion('1.0.0')
      .setContact(
        'API Support',
        process.env.SUPPORT_URL || 'https://example.com/support',
        process.env.SUPPORT_EMAIL || 'support@example.com',
      )
      .setLicense('MIT', 'https://opensource.org/licenses/MIT')
      .addServer(
        `http://localhost:${port}/${apiPrefix}/${apiVersion}`,
        'Development',
      )
      .addServer(
        `${process.env.PRODUCTION_URL || 'https://api.example.com'}/${apiPrefix}/${apiVersion}`,
        'Production',
      )

      // Security scheme
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT',
      )

      // Tags for organizing endpoints
      .addTag('auth', 'Authentication endpoints')
      .addTag('students', 'Student management endpoints')
      .addTag('teachers', 'Teacher management endpoints')
      .addTag('classes', 'Class management endpoints')
      .addTag('attendance', 'Attendance tracking endpoints')
      .addTag('payments', 'Payment processing endpoints')
      .addTag('admin', 'Admin management endpoints')
      .addTag('health', 'Health check endpoints')

      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document, {
      // Swagger UI customization
      swaggerOptions: {
        persistAuthorization: true,
        displayOperationId: true,
        filter: true,
        showRequestHeaders: true,
        tryItOutEnabled: true,
      },
      // Custom CSS for better styling
      customCss: `
        .topbar { display: none; }
        .swagger-ui .scheme-container { background: #f5f5f5; }
      `,
    });

    logger.log(
      `📚 API Documentation: http://localhost:${port}/api/docs`,
      'Bootstrap',
    );
  }

  /**
   * ═══════════════════════════════════════════════════════════════
   * START SERVER
   * ═══════════════════════════════════════════════════════════════
   */

  await app.listen(port, '0.0.0.0', () => {
    logger.log(
      `✅ Application running on http://localhost:${port}/${apiPrefix}/${apiVersion}`,
      'Bootstrap',
    );
    logger.log(
      `📊 Environment: ${nodeEnv.toUpperCase()}`,
      'Bootstrap',
    );
    logger.log(
      `🔐 Security: Helmet + CORS enabled`,
      'Bootstrap',
    );
    logger.log(
      `✔️  Validation: Global pipes configured`,
      'Bootstrap',
    );
    logger.log(
      `🔍 Error Handling: Global filters configured`,
      'Bootstrap',
    );

    // Display important environment info in development
    if (nodeEnv === 'development') {
      logger.log(
        `🐛 Debug Mode: ${process.env.DEBUG === 'true' ? 'ON' : 'OFF'}`,
        'Bootstrap',
      );
      const mongoUri = configService.get<string>('MONGODB_URI');
      const dbUri = configService.get<string>('database.uri');
      logger.log(`🔍 MONGODB_URI: ${mongoUri || 'NOT SET'}`, 'Bootstrap');
      logger.log(`🔍 database.uri: ${dbUri || 'NOT SET'}`, 'Bootstrap');
      const dbInfo = mongoUri ? mongoUri.split('@')[1] || 'local' : 'unknown';
      logger.log(
        `💾 Database: ${dbInfo}`,
        'Bootstrap',
      );
    }

    logger.log(`🎉 Ready to accept requests!`, 'Bootstrap');
  });
}

/**
 * ═══════════════════════════════════════════════════════════════
 * BOOTSTRAP EXECUTION
 * ═══════════════════════════════════════════════════════════════
 */

bootstrap().catch((error) => {
  const logger = new LoggerUtil('Bootstrap');
  logger.error(
    `❌ Failed to start application: ${error.message}`,
    error.stack,
    'Bootstrap',
  );
  process.exit(1);
});
