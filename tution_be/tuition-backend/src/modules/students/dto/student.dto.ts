import { IsEmail, IsString, IsOptional, IsEnum } from 'class-validator';
import { ROLE_ENUM } from '../../../common/constants/app.constants';

/**
 * Students Module DTOs
 */
export class CreateStudentDto {
  @IsEmail()
  email: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  parentEmail?: string;
}

export class UpdateStudentDto {
  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  parentEmail?: string;
}

export class StudentResponseDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  address?: string;
  parentEmail?: string;
  role: typeof ROLE_ENUM.STUDENT;
  createdAt: Date;
  updatedAt: Date;
}
