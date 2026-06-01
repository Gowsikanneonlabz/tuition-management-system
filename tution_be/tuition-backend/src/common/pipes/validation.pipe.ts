import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { ERROR_MESSAGES } from '../constants/error-messages';

/**
 * Custom Validation Pipe
 */
@Injectable()
export class ValidationPipe implements PipeTransform {
  async transform(value: any, metadata: ArgumentMetadata): Promise<any> {
    if (!value) {
      return value;
    }

    const { metatype } = metadata;

    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }

    const object = plainToClass(metatype, value);
    const errors = await validate(object);

    if (errors.length > 0) {
      const errorMessages = errors
        .map((err) => {
          const constraints = err.constraints;
          if (constraints) {
            return Object.values(constraints).join(', ');
          }
          return 'Unknown validation error';
        })
        .join('; ');

      throw new BadRequestException({
        message: ERROR_MESSAGES.VALIDATION_FAILED,
        errors: errorMessages,
      });
    }

    return value;
  }

  private toValidate(metatype: any): boolean {
    const types = [String, Boolean, Number, Array, Object];
    return !types.includes(metatype);
  }
}
