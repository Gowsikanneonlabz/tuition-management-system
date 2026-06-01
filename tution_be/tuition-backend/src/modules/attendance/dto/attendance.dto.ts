import { IsString, IsEnum, IsOptional, IsDate } from 'class-validator';
import { ATTENDANCE_STATUS } from '../../../common/constants/app.constants';

export class CreateAttendanceDto {
  @IsString()
  studentId: string;

  @IsString()
  classId: string;

  @IsEnum(Object.values(ATTENDANCE_STATUS))
  status: string;

  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateAttendanceDto {
  @IsEnum(Object.values(ATTENDANCE_STATUS))
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}
