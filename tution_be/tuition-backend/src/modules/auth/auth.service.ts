import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { User, UserDocument } from './schemas/user.schema';
import { Student, StudentDocument } from '../students/schemas/student.schema';
import { ERROR_MESSAGES } from '../../common/constants/error-messages';
import { ROLE_ENUM } from '../../common/constants/app.constants';

type AuthUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string | null;
  role: (typeof ROLE_ENUM)[keyof typeof ROLE_ENUM];
  roles: (typeof ROLE_ENUM)[keyof typeof ROLE_ENUM][];
  status?: string;
  createdAt?: Date;
  updatedAt?: Date;
};

type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

type AuthResult = {
  user: AuthUser;
  tokens: AuthTokens;
};

/**
 * Auth Service (Skeleton)
 * - Token generation
 * - Credential verification
 * - User authentication workflow
 */
@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
  ) {}

  async login(loginDto: LoginDto): Promise<AuthResult> {
    const email = loginDto.email.trim().toLowerCase();
    const user = await this.userModel
      .findOne({ email })
      .select('+password +refreshToken')
      .exec();

    if (!user) {
      throw new UnauthorizedException(ERROR_MESSAGES.INVALID_CREDENTIALS);
    }

    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException(ERROR_MESSAGES.INVALID_CREDENTIALS);
    }

    // If user is a student, ensure they are approved before issuing tokens
    if (user.role === ROLE_ENUM.STUDENT) {
      const student = await this.studentModel.findOne({ user: user._id }).exec();
      if (student) {
        const approval = (student.approvalStatus || '').toString().toLowerCase();
        if (approval !== 'approved') {
          if (approval === 'rejected') {
            throw new ForbiddenException('Your registration was rejected.');
          }
          throw new ForbiddenException('Your account is awaiting admin approval.');
        }

        // Also respect explicit loginAllowed flag
        if (!student.loginAllowed) {
          throw new ForbiddenException('Your account is awaiting admin approval.');
        }
      }
    }

    const tokens = await this.issueTokens(user);
    user.refreshToken = await bcrypt.hash(tokens.refreshToken, 10);
    await user.save();

    return {
      user: this.toAuthUser(user),
      tokens,
    };
  }

  async register(registerDto: RegisterDto): Promise<AuthResult> {
    const email = registerDto.email.trim().toLowerCase();
    const existingUser = await this.userModel.findOne({ email }).exec();

    if (existingUser) {
      throw new ConflictException(ERROR_MESSAGES.USER_ALREADY_EXISTS);
    }

    const user = new this.userModel({
      email,
      password: registerDto.password,
      firstName: registerDto.firstName.trim(),
      lastName: registerDto.lastName.trim(),
      phoneNumber: registerDto.phoneNumber.trim(),
      role: ROLE_ENUM.STUDENT,
    });

    await user.save();

    // Create student profile in students collection with PENDING status
    let createdStudent: any = null;
    try {
      // Generate unique student ID
      const studentId = `STD${String(Date.now()).slice(-6)}`;
      const enrollmentNo = `S${Date.now()}`;
      
      // Parse modules from comma-separated string
      const modules = registerDto.modules.split(',').map(m => m.trim()).filter(m => m);
      
      // Initialize payment and attendance status for each module
      const paymentStatus: Record<string, string> = {};
      const attendanceStatus: Record<string, string> = {};
      modules.forEach(module => {
        paymentStatus[module] = 'Unpaid';
        attendanceStatus[module] = 'Absent';
      });

      // Use studentModel to create student profile directly with business defaults
      createdStudent = await this.studentModel.create({
        user: user._id,
        studentId,
        enrollmentNo,
        fullName: `${registerDto.firstName.trim()} ${registerDto.lastName.trim()}`,
        email: user.email,
        phoneNumber: registerDto.phoneNumber,
        modules,
        paymentStatus,
        attendanceStatus,
        status: 'pending',
        approvalStatus: 'pending',
        verificationStatus: 'pending',
        accountStatus: 'inactive',
        loginAllowed: false,
        qr: {},
      });
    } catch (e) {
      console.error('Failed to create student profile', e);
      // Surface failure so callers / tests can detect missing student
      throw e;
    }
    

    // For student registrations, do not issue login tokens until admin approval
    user.refreshToken = null;
    await user.save();

    return {
      user: this.toAuthUser(user),
      student: createdStudent ? (createdStudent.toObject ? createdStudent.toObject() : createdStudent) : null,
    } as any;
  }

  async refreshToken(refreshToken: string): Promise<AuthResult> {
    const payload = await this.verifyRefreshToken(refreshToken);
    const user = await this.userModel
      .findById(payload.sub)
      .select('+refreshToken')
      .exec();

    if (!user || !user.refreshToken) {
      throw new UnauthorizedException(ERROR_MESSAGES.INVALID_TOKEN);
    }

    const isRefreshTokenValid = await bcrypt.compare(refreshToken, user.refreshToken);

    if (!isRefreshTokenValid) {
      throw new UnauthorizedException(ERROR_MESSAGES.INVALID_TOKEN);
    }

    // Ensure token version matches (logout-all invalidation)
    if ((payload as any).tokenVersion !== (user.tokenVersion || 0)) {
      throw new UnauthorizedException(ERROR_MESSAGES.INVALID_TOKEN);
    }

    const tokens = await this.issueTokens(user);
    user.refreshToken = await bcrypt.hash(tokens.refreshToken, 10);
    await user.save();

    return {
      user: this.toAuthUser(user),
      tokens,
    };
  }

  async logoutAll(userId: string): Promise<{ success: boolean; message: string }> {
    const user = await this.userModel.findById(userId).select('+refreshToken').exec();

    if (!user) {
      throw new NotFoundException(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    // Invalidate all sessions by incrementing tokenVersion and clearing stored refresh token
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    user.refreshToken = null;
    await user.save();

    return { success: true, message: 'Logged out of all devices' };
  }

  async validateUser(userId: string): Promise<AuthUser> {
    const user = await this.userModel.findById(userId).exec();

    if (!user) {
      throw new NotFoundException(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    return this.toAuthUser(user);
  }

  async logout(userId: string): Promise<{ success: boolean; message: string }> {
    const user = await this.userModel.findById(userId).select('+refreshToken').exec();

    if (!user) {
      throw new NotFoundException(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    user.refreshToken = null;
    await user.save();

    return {
      success: true,
      message: 'Logged out successfully',
    };
  }

  async forgotPassword(email: string): Promise<{ success: boolean; message: string; resetToken?: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.userModel.findOne({ email: normalizedEmail }).exec();

    if (!user) {
      return {
        success: true,
        message: 'If the email exists, a reset token has been generated',
      };
    }

    const resetToken = await this.jwtService.signAsync(
      {
        sub: user._id.toString(),
        email: user.email,
        purpose: 'password-reset',
      },
      {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: '15m',
      },
    );

    return {
      success: true,
      message: 'Password reset token generated',
      resetToken,
    };
  }

  async resetPassword(email: string, resetToken: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    const payload = await this.verifyResetToken(resetToken);
    const normalizedEmail = email.trim().toLowerCase();

    if (payload.email !== normalizedEmail) {
      throw new BadRequestException(ERROR_MESSAGES.INVALID_TOKEN);
    }

    const user = await this.userModel.findOne({ email: normalizedEmail }).select('+refreshToken').exec();

    if (!user || payload.sub !== user._id.toString()) {
      throw new NotFoundException(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    user.password = newPassword;
    user.refreshToken = null;
    await user.save();

    return {
      success: true,
      message: 'Password reset successfully',
    };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    const user = await this.userModel.findById(userId).select('+password').exec();

    if (!user) {
      throw new NotFoundException(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException(ERROR_MESSAGES.INVALID_CREDENTIALS);
    }

    user.password = newPassword;
    await user.save();

    return {
      success: true,
      message: 'Password changed successfully',
    };
  }

  private async issueTokens(user: UserDocument): Promise<AuthTokens> {
    const payload = {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
      tokenVersion: user.tokenVersion || 0,
    };

    const accessToken = await this.jwtService.signAsync(payload);
    const refreshSecret = this.getRefreshSecret();
    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: refreshSecret,
      expiresIn:
        (this.configService.get<string>('jwt.refreshExpiresIn') || '7d') as any,
    });

    return {
      accessToken,
      refreshToken,
    };
  }

  private async verifyRefreshToken(refreshToken: string): Promise<{ sub: string; email: string; role?: string }> {
    try {
      return await this.jwtService.verifyAsync(refreshToken, {
        secret: this.getRefreshSecret(),
      });
    } catch {
      throw new UnauthorizedException(ERROR_MESSAGES.INVALID_TOKEN);
    }
  }

  private async verifyResetToken(resetToken: string): Promise<{ sub: string; email: string; purpose?: string }> {
    try {
      const payload = await this.jwtService.verifyAsync(resetToken, {
        secret: this.getRefreshSecret(),
      });

      if (payload.purpose !== 'password-reset') {
        throw new UnauthorizedException(ERROR_MESSAGES.INVALID_TOKEN);
      }

      return payload;
    } catch {
      throw new UnauthorizedException(ERROR_MESSAGES.INVALID_TOKEN);
    }
  }

  private toAuthUser(user: UserDocument): AuthUser {
    return {
      id: user._id.toString(),
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      role: user.role,
      roles: [user.role],
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      status: 'approved' as any, // Admin and teachers are always approved
    };
  }

  private getRefreshSecret(): string {
    return (
      this.configService.get<string>('jwt.refreshSecret') ||
      this.configService.get<string>('JWT_REFRESH_SECRET') ||
      'your-refresh-secret-change-in-production'
    );
  }
}
