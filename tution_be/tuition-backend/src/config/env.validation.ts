import { IsString, IsNumber, IsEnum, IsOptional, IsUrl, MinLength } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { validate, ValidationError } from 'class-validator';

/**
 * Node environment enum
 */
enum NodeEnvironment {
  DEVELOPMENT = 'development',
  PRODUCTION = 'production',
  STAGING = 'staging',
  TEST = 'test',
}

/**
 * Environment variables validated via class-validator. This is a lightweight
 * complement to Joi validation in `ConfigModule.forRoot` and can be used in
 * runtime checks or tests where needed.
 */
export class EnvironmentVariables {
  @IsEnum(NodeEnvironment)
  NODE_ENV: NodeEnvironment = NodeEnvironment.DEVELOPMENT;

  @IsNumber()
  PORT: number = 3000;

  @IsString()
  @MinLength(10)
  MONGODB_URI: string;

  @IsString()
  @MinLength(16)
  JWT_SECRET: string;

  // Optional expiry environment variable (human readable like '24h')
  @IsString()
  @IsOptional()
  JWT_EXPIRES_IN?: string = '24h';

  // Resend email configuration
  @IsString()
  @IsOptional()
  RESEND_API_KEY?: string;

  @IsString()
  @IsOptional()
  RESEND_FROM_EMAIL?: string;

  @IsUrl()
  @IsOptional()
  FRONTEND_URL?: string;

  @IsUrl()
  @IsOptional()
  CLIENT_URL?: string;

  // QR code configuration
  @IsNumber()
  @IsOptional()
  QR_WIDTH?: number;

  @IsNumber()
  @IsOptional()
  QR_MARGIN?: number;

  @IsString()
  @IsOptional()
  QR_DARK_COLOR?: string;

  @IsString()
  @IsOptional()
  QR_LIGHT_COLOR?: string;

  @IsString()
  @IsOptional()
  API_PREFIX?: string = 'api';

  @IsString()
  @IsOptional()
  API_VERSION?: string = 'v1';

  @IsString()
  @IsOptional()
  DEBUG?: string;
}

export default EnvironmentVariables;

/**
 * Validate environment variables via class-validator. This can be used in tests
 * or bootstrap-time checks when additional runtime validation is required.
 */
export async function validateEnvironment(config: Record<string, unknown>) {
  const validated = plainToClass(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });

  const errors: ValidationError[] = await validate(validated as any, {
    skipMissingProperties: false,
    whitelist: true,
    forbidUnknownValues: false,
  });

  if (errors.length > 0) {
    const errorMessages = errors
      .map((err) => {
        if (err.constraints) return Object.values(err.constraints).join(', ');
        return JSON.stringify(err);
      })
      .join('\n');

    throw new Error(`Environment validation failed:\n${errorMessages}`);
  }

  return validated;
}
