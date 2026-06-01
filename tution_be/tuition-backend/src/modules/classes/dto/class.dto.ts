import { IsString, IsNumber, IsEnum, IsOptional, IsDate } from 'class-validator';
import { CLASS_STATUS } from '../../../common/constants/app.constants';

export class CreateClassDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  subject?: string;

  @IsString()
  @IsOptional()
  teacherId?: string;

  @IsNumber()
  @IsOptional()
  maxStudents?: number;

  @IsDate()
  @IsOptional()
  scheduledTime?: Date;
}

export class UpdateClassDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  subject?: string;

  @IsEnum(Object.values(CLASS_STATUS))
  @IsOptional()
  status?: string;

  @IsNumber()
  @IsOptional()
  maxStudents?: number;

  @IsDate()
  @IsOptional()
  scheduledTime?: Date;
}
