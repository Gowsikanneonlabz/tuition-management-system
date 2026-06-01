import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as crypto from 'crypto';
import * as jwt from 'jsonwebtoken';
import * as QRCode from 'qrcode';
import { networkInterfaces } from 'os';
import { Student, StudentDocument } from '../students/schemas/student.schema';

type StatusMap = Record<string, string>;

type StudentIdentityPayload = {
  studentId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  modules: string[];
  approvalStatus: string;
  verificationStatus: string;
  paymentDetails: StatusMap;
  attendanceDetails: StatusMap;
  generatedAt: string;
  encryptedIdentifier: string;
};

@Injectable()
export class QrService {
  constructor(
    private configService: ConfigService,
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
  ) {}

  async generateAttendanceQr(classId: string, sessionId: string): Promise<any> {
    return { qrCode: '', url: '' };
  }

  async generateStudentQr(payload: Record<string, any>): Promise<{ token: string; verificationUrl: string; payload: Record<string, any> }> {
    const token = this.signToken(payload);
    return { token, verificationUrl: this.buildApiVerificationUrl(token), payload };
  }

  async generateStudentIdentityQr(studentMongoId: string): Promise<{ student: any; qr: any }> {
    const student = await this.studentModel.findById(studentMongoId).populate('user').exec();
    if (!student) throw new NotFoundException('Student not found');

    if ((student.approvalStatus || '').toLowerCase() !== 'approved') {
      throw new BadRequestException('QR can only be generated after approval');
    }

    const user = student.user as any;
    const generatedAt = new Date();
    const encryptedIdentifier = this.encryptIdentifier(student._id.toString());
    const modules = student.modules || [];
    const paymentDetails = this.ensureStatusMap(modules, student.paymentStatus, 'Not Paid');
    const attendanceDetails = this.ensureStatusMap(modules, student.attendanceStatus, 'Absent');
    const payload: StudentIdentityPayload = {
      studentId: student.studentId,
      fullName: student.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
      email: student.email || user?.email || '',
      phoneNumber: student.phoneNumber || user?.phoneNumber || '',
      modules,
      approvalStatus: student.approvalStatus,
      verificationStatus: student.verificationStatus,
      paymentDetails,
      attendanceDetails,
      generatedAt: generatedAt.toISOString(),
      encryptedIdentifier,
    };

    const token = this.signToken({
      studentId: student.studentId,
      encryptedIdentifier,
      generatedAt: payload.generatedAt,
    });
    const verificationUrl = this.buildFrontendVerificationUrl(token);
    const imageUrl = await QRCode.toDataURL(verificationUrl, {
      errorCorrectionLevel: 'H',
      margin: 1,
      width: 320,
    });

    student.paymentStatus = paymentDetails;
    student.attendanceStatus = attendanceDetails;
    student.qr = {
      token,
      encryptedIdentifier,
      verificationUrl,
      imageUrl,
      payload,
      active: true,
      generatedAt,
      updatedAt: generatedAt,
    };
    await student.save();

    return { student: student.toObject(), qr: student.qr };
  }

  async verifyQrToken(token: string): Promise<any> {
    try {
      const decoded = jwt.verify(token, this.getSecret()) as { studentId?: string; encryptedIdentifier?: string };
      const student = await this.studentModel.findOne({ studentId: decoded.studentId }).populate('user').lean().exec();
      if (!student || !student.qr?.active || student.qr?.token !== token) {
        throw new UnauthorizedException('QR code is inactive or no longer valid');
      }

      return {
        valid: true,
        scannedAt: new Date().toISOString(),
        profile: this.toDigitalProfile(student),
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Invalid or expired QR token');
    }
  }

  async getStudentQrProfile(studentId: string): Promise<any> {
    const student = await this.studentModel.findOne({ studentId }).populate('user').lean().exec();
    if (!student) throw new NotFoundException('Student not found');
    return this.toDigitalProfile(student);
  }

  async updatePaymentStatus(studentId: string, module: string, status: string): Promise<any> {
    return this.updateModuleStatus(studentId, 'paymentStatus', module, status);
  }

  async updateAttendanceStatus(studentId: string, module: string, status: string): Promise<any> {
    return this.updateModuleStatus(studentId, 'attendanceStatus', module, status);
  }

  async regenerateQr(studentId: string): Promise<any> {
    const student = await this.studentModel.findOne({ studentId }).exec();
    if (!student) throw new NotFoundException('Student not found');
    return this.generateStudentIdentityQr(student._id.toString());
  }

  async deactivateQr(studentId: string): Promise<any> {
    const student = await this.studentModel.findOne({ studentId }).exec();
    if (!student) throw new NotFoundException('Student not found');
    student.qr = { ...(student.qr || {}), active: false, updatedAt: new Date() };
    await student.save();
    return { success: true, profile: this.toDigitalProfile(student.toObject()) };
  }

  async validateQrCode(qrData: string): Promise<any> {
    return { valid: Boolean(qrData) };
  }

  async decodeQrData(qrCode: string): Promise<any> {
    return this.verifyQrToken(qrCode);
  }

  private async updateModuleStatus(studentId: string, field: 'paymentStatus' | 'attendanceStatus', module: string, status: string) {
    const student = await this.studentModel.findOne({ studentId }).exec();
    if (!student) throw new NotFoundException('Student not found');
    if (!student.modules?.includes(module)) {
      throw new BadRequestException('Module is not registered for this student');
    }

    student[field] = { ...(student[field] || {}), [module]: status };
    if (student.qr?.payload) {
      const payloadKey = field === 'paymentStatus' ? 'paymentDetails' : 'attendanceDetails';
      student.qr.payload[payloadKey] = student[field];
      student.qr.payload.generatedAt = student.qr.payload.generatedAt || new Date().toISOString();
      student.qr.updatedAt = new Date();
    }

    await student.save();
    return this.toDigitalProfile(student.toObject());
  }

  private toDigitalProfile(student: any) {
    const user = student.user || {};
    const modules = student.modules || student.qr?.payload?.modules || [];
    const paymentDetails = this.ensureStatusMap(modules, student.paymentStatus || student.qr?.payload?.paymentDetails, 'Not Paid');
    const attendanceDetails = this.ensureStatusMap(modules, student.attendanceStatus || student.qr?.payload?.attendanceDetails, 'Absent');

    return {
      studentId: student.studentId,
      studentName: student.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
      fullName: student.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
      email: student.email || user.email || '',
      phoneNumber: student.phoneNumber || user.phoneNumber || '',
      modules,
      paymentStatus: paymentDetails,
      attendanceStatus: attendanceDetails,
      approvalStatus: student.approvalStatus || 'pending',
      verificationStatus: student.verificationStatus || 'pending',
      accountStatus: student.accountStatus || 'inactive',
      registrationDate: student.createdAt,
      qrToken: student.qr?.token,
      qrImageUrl: student.qr?.imageUrl,
      verificationUrl: student.qr?.verificationUrl,
      generatedAt: student.qr?.generatedAt,
      updatedAt: student.qr?.updatedAt || student.updatedAt,
      qrActive: Boolean(student.qr?.active),
    };
  }

  private ensureStatusMap(modules: string[], current: StatusMap | undefined, fallback: string) {
    return modules.reduce((acc, module) => {
      acc[module] = current?.[module] || fallback;
      return acc;
    }, {} as StatusMap);
  }

  private signToken(payload: Record<string, any>) {
    return jwt.sign(payload, this.getSecret(), {
      expiresIn: '180d',
      issuer: 'tuition-management-system',
      audience: 'student-digital-id',
    });
  }

  private encryptIdentifier(value: string) {
    const key = crypto.createHash('sha256').update(this.getSecret()).digest();
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return Buffer.concat([iv, tag, encrypted]).toString('base64url');
  }

  private buildApiVerificationUrl(token: string) {
    const baseUrl = this.configService.get<string>('PRODUCTION_URL') || `http://localhost:${this.configService.get<number>('PORT') || 3000}`;
    return `${baseUrl}/api/v1/qr/verify/${token}`;
  }

  private buildFrontendVerificationUrl(token: string) {
    let frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'http://localhost:3001';
    
    if (frontendUrl.includes('localhost') || frontendUrl.includes('127.0.0.1')) {
      const ip = this.getLocalIpAddress();
      if (ip) {
        frontendUrl = frontendUrl.replace(/localhost|127\.0\.0\.1/, ip);
      }
    }
    
    return `${frontendUrl}/qr/verify/${token}`;
  }

  private getLocalIpAddress(): string | null {
    const nets = networkInterfaces();
    for (const name of Object.keys(nets)) {
      for (const net of nets[name] || []) {
        if (net.family === 'IPv4' && !net.internal) {
          return net.address;
        }
      }
    }
    return null;
  }

  private getSecret() {
    return this.configService.get<string>('JWT_REFRESH_SECRET') || this.configService.get<string>('jwt.refreshSecret') || 'change-me';
  }
}
