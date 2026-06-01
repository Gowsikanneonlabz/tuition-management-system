import { Controller, Post, Body, UseGuards, Get, Res, Req, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import type { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { EmailService } from '../email/email.service';
import { LoginDto, RegisterDto, RefreshTokenDto, ResetPasswordDto, ChangePasswordDto } from './dto/auth.dto';
import { Public } from '../../common/decorators';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';

/**
 * Auth Controller (Skeleton)
 * - Login endpoint
 * - Register endpoint
 * - Refresh token endpoint
 * - Logout endpoint
 */
@ApiTags('auth')
@Controller('auth')
@UseGuards(JwtAuthGuard)
export class AuthController {
  constructor(
    private authService: AuthService, 
    private emailService: EmailService,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {}

  @Public()
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiResponse({ status: 200, description: 'Returns user and sets auth cookies' })
  @Post('login')
  async login(@Body() loginDto: LoginDto, @Res({ passthrough: true }) res: Response): Promise<any> {
    const result = await this.authService.login(loginDto);

    // Set HttpOnly cookies for access and refresh tokens
    const accessCookieOptions = this.getCookieOptions(15 * 60); // 15 minutes
    const refreshCookieOptions = this.getCookieOptions(7 * 24 * 60 * 60); // 7 days

    res.cookie('access_token', result.tokens.accessToken, accessCookieOptions);
    res.cookie('refresh_token', result.tokens.refreshToken, refreshCookieOptions);

    // Double-submit CSRF token: set a cookie readable by JS
    res.cookie('XSRF-TOKEN', this.generateCsrfToken(), { httpOnly: false, secure: accessCookieOptions.secure, sameSite: accessCookieOptions.sameSite, maxAge: 7 * 24 * 60 * 60 * 1000 });

    return { user: result.user };
  }

  @Public()
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'Creates account and sets auth cookies' })
  @Post('register')
  async register(@Body() registerDto: RegisterDto): Promise<any> {
    const result = await this.authService.register(registerDto);

    // Send registration email
    const fullName = `${registerDto.firstName} ${registerDto.lastName}`;
    await this.emailService.sendRegistrationEmail(registerDto.email, fullName);

    // Return user and created student so clients can confirm creation
    return { success: true, user: result.user, student: (result as any).student };
  }

  @Public()
  @ApiOperation({ summary: 'Refresh access token using refresh token cookie' })
  @ApiResponse({ status: 200, description: 'Sets new auth cookies' })
  @Post('refresh')
  @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response, @Body() refreshTokenDto?: RefreshTokenDto): Promise<any> {
    // Prefer cookie refresh token, fallback to body
    const cookieToken = req.cookies?.['refresh_token'];
    const token = cookieToken || refreshTokenDto?.refreshToken;

    if (!token) {
      return { success: false, message: 'No refresh token provided' };
    }

    const result = await this.authService.refreshToken(token);

    // Set new cookies
    const accessCookieOptions = this.getCookieOptions(15 * 60);
    const refreshCookieOptions = this.getCookieOptions(7 * 24 * 60 * 60);
    res.cookie('access_token', result.tokens.accessToken, accessCookieOptions);
    res.cookie('refresh_token', result.tokens.refreshToken, refreshCookieOptions);

    // Refresh CSRF cookie
    res.cookie('XSRF-TOKEN', this.generateCsrfToken(), { httpOnly: false, secure: accessCookieOptions.secure, sameSite: accessCookieOptions.sameSite, maxAge: 7 * 24 * 60 * 60 * 1000 });

    return { user: result.user };
  }

  @Post('logout')
  @ApiOperation({ summary: 'Logout from current device' })
  async logout(@CurrentUser() user: any, @Res({ passthrough: true }) res: Response): Promise<any> {
    const result = await this.authService.logout(user.id);

    this.clearAuthCookies(res);

    return result;
  }

  @Post('logout-all')
  @ApiOperation({ summary: 'Logout from all devices' })
  async logoutAll(@CurrentUser() user: any, @Res({ passthrough: true }) res: Response): Promise<any> {
    const result = await this.authService.logoutAll(user.id);
    this.clearAuthCookies(res);
    return result;
  }

  @Public()
  @ApiOperation({ summary: 'Request password reset token' })
  @ApiResponse({ status: 200, description: 'Generates a reset token if email exists' })
  @Post('forgot-password')
  async forgotPassword(@Body('email') email: string): Promise<any> {
    const result = await this.authService.forgotPassword(email);
    
    // Send password reset email if token was generated
    if (result.resetToken) {
      await this.emailService.sendPasswordResetEmail(email, result.resetToken);
    }
    
    return result;
  }

  @Public()
  @ApiOperation({ summary: 'Reset password using token' })
  @ApiResponse({ status: 200, description: 'Resets password' })
  @Post('reset-password')
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto): Promise<any> {
    const result = await this.authService.resetPassword(
      resetPasswordDto.email,
      resetPasswordDto.resetToken,
      resetPasswordDto.newPassword,
    );
    
    // Send password changed email
    if (result.success) {
      const user = await this.userModel.findOne({ email: resetPasswordDto.email.trim().toLowerCase() }).exec();
      if (user) {
        const fullName = `${user.firstName} ${user.lastName}`;
        await this.emailService.sendPasswordChangedEmail(resetPasswordDto.email, fullName);
      }
    }
    
    return result;
  }

  @Get('me')
  @ApiOperation({ summary: 'Get current authenticated user' })
  async getCurrentUser(@CurrentUser() user: any): Promise<any> {
    return this.authService.validateUser(user.id);
  }

  @Post('change-password')
  @ApiOperation({ summary: 'Change password for authenticated user' })
  @ApiResponse({ status: 200, description: 'Password changed successfully' })
  async changePassword(@CurrentUser() user: any, @Body() changePasswordDto: ChangePasswordDto): Promise<any> {
    const result = await this.authService.changePassword(user.id, changePasswordDto.currentPassword, changePasswordDto.newPassword);
    
    // Send password changed email
    if (result.success) {
      const fullName = `${user.firstName} ${user.lastName}`;
      await this.emailService.sendPasswordChangedEmail(user.email, fullName);
    }
    
    return result;
  }

  private getCookieOptions(maxAgeSeconds: number) {
    const secure = process.env.NODE_ENV === 'production';
    return {
      httpOnly: true,
      secure,
      sameSite: 'lax' as const,
      maxAge: maxAgeSeconds * 1000,
      path: '/',
      domain: process.env.COOKIE_DOMAIN || undefined,
    };
  }

  private generateCsrfToken() {
    // Simple CSRF token; in production use a crypto-secure random generator
    return Math.random().toString(36).substring(2);
  }

  private clearAuthCookies(res: Response) {
    const cookieOptions = {
      path: '/',
      domain: process.env.COOKIE_DOMAIN || undefined,
    };

    res.clearCookie('access_token', cookieOptions);
    res.clearCookie('refresh_token', cookieOptions);
    res.clearCookie('XSRF-TOKEN', cookieOptions);
  }
}
