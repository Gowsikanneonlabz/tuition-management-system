import { Body, Controller, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public, Roles } from '../../common/decorators';
import { ROLE_ENUM } from '../../common/constants/app.constants';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { QrService } from './qr.service';

@ApiTags('qr')
@Controller('qr')
export class QrController {
  constructor(private qrService: QrService) {}

  @Post('generate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(ROLE_ENUM.ADMIN)
  @ApiOperation({ summary: 'Generate student digital identity QR after approval' })
  async generate(@Body('studentMongoId') studentMongoId?: string, @Body('studentId') studentId?: string): Promise<any> {
    if (studentMongoId) {
      return this.qrService.generateStudentIdentityQr(studentMongoId);
    }

    const profile = await this.qrService.getStudentQrProfile(studentId || '');
    return this.qrService.regenerateQr(profile.studentId);
  }

  @Public()
  @Get('verify/:token')
  @ApiOperation({ summary: 'Verify QR code token' })
  @ApiResponse({ status: 200, description: 'Returns public student digital profile' })
  async verifyToken(@Param('token') token: string): Promise<any> {
    return this.qrService.verifyQrToken(token);
  }

  @Public()
  @Get('verify')
  async verifyQueryToken(@Query('token') token: string): Promise<any> {
    return this.qrService.verifyQrToken(token);
  }

  @Get('student/:studentId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(ROLE_ENUM.ADMIN, ROLE_ENUM.TEACHER, ROLE_ENUM.STUDENT)
  async getStudentQr(@Param('studentId') studentId: string): Promise<any> {
    return this.qrService.getStudentQrProfile(studentId);
  }

  @Put('payment-update')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(ROLE_ENUM.ADMIN)
  async updatePayment(@Body() body: { studentId: string; module: string; status: 'Paid' | 'Not Paid' | 'Unpaid' }): Promise<any> {
    return this.qrService.updatePaymentStatus(body.studentId, body.module, body.status === 'Unpaid' ? 'Not Paid' : body.status);
  }

  @Put('attendance-update')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(ROLE_ENUM.ADMIN)
  async updateAttendance(@Body() body: { studentId: string; module: string; status: 'Present' | 'Absent' | 'Late' | 'Excused' }): Promise<any> {
    return this.qrService.updateAttendanceStatus(body.studentId, body.module, body.status);
  }

  @Put('regenerate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(ROLE_ENUM.ADMIN)
  async regenerate(@Body('studentId') studentId: string): Promise<any> {
    return this.qrService.regenerateQr(studentId);
  }

  @Put('deactivate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(ROLE_ENUM.ADMIN)
  async deactivate(@Body('studentId') studentId: string): Promise<any> {
    return this.qrService.deactivateQr(studentId);
  }
}
