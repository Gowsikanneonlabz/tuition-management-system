import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponseDto } from '../dto/api-response.dto';

/**
 * Global Response Transformation Interceptor
 */
@Injectable()
export class ResponseTransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        // If data is already an ApiResponseDto, return as-is
        if (data instanceof ApiResponseDto) {
          return data;
        }

        // Wrap data in ApiResponseDto
        return new ApiResponseDto(
          true,
          context.switchToHttp().getResponse().statusCode || 200,
          'Request successful',
          data,
        );
      }),
    );
  }
}
