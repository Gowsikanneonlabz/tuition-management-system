import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiResponseDto } from '../dto/api-response.dto';

/**
 * Global HTTP Exception Filter
 */
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    const message =
      typeof exceptionResponse === 'object'
        ? (exceptionResponse as any).message || exception.message
        : exception.message;

    const apiResponse = new ApiResponseDto(
      false,
      status,
      Array.isArray(message) ? message[0] : message,
      undefined,
      exceptionResponse,
    );

    response.status(status).json(apiResponse);
  }
}

/**
 * Global Exception Filter (catch-all)
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      message = exception.message;
    }

    const apiResponse = new ApiResponseDto(
      false,
      status,
      message,
      undefined,
      exception instanceof Error ? exception.message : 'Unknown error',
    );

    response.status(status).json(apiResponse);
  }
}
