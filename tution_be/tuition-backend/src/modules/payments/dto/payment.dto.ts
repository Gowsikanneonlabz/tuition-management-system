import { IsString, IsNumber, IsEnum, IsOptional, IsDate } from 'class-validator';
import { PAYMENT_STATUS } from '../../../common/constants/app.constants';

export class CreatePaymentDto {
  @IsString()
  studentId!: string;

  @IsNumber()
  amount!: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  reference?: string;
}

export class UpdatePaymentDto {
  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(Object.values(PAYMENT_STATUS))
  @IsOptional()
  status?: string;
}
