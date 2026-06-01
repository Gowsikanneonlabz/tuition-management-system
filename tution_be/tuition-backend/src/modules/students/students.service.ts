import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { QrService } from '../qr/qr.service';
import { User, UserDocument } from '../auth/schemas/user.schema';
import { Student, StudentDocument } from './schemas/student.schema';
import { ROLE_ENUM } from '../../common/constants/app.constants';

type CreateStudentDto = any;

/**
 * Students Service (Skeleton)
 * - Student CRUD operations
 * - Student enrollment management
 * - Student profile management
 */
@Injectable()
export class StudentsService {
  constructor(
    @InjectModel('Student') private studentModel: Model<StudentDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private qrService: QrService,
  ) {}

  async create(createStudentDto: CreateStudentDto): Promise<any> {
    const email = createStudentDto.email?.trim().toLowerCase();
    const user = await this.userModel.findOne({ email }).exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const existing = await this.studentModel.findOne({ user: user._id }).exec();
    if (existing) {
      throw new ConflictException('Student profile already exists');
    }

    // Generate unique student ID if not provided
    const studentId = createStudentDto.studentId || `STD${String(Date.now()).slice(-6)}`;
    const enrollmentNo = createStudentDto.enrollmentNo || `S${Date.now()}`;

    const student = new this.studentModel({
      user: user._id,
      studentId,
      enrollmentNo,
      fullName: createStudentDto.fullName || `${user.firstName} ${user.lastName}`.trim(),
      email: user.email,
      phoneNumber: user.phoneNumber,
      modules: createStudentDto.modules || [],
      paymentStatus: createStudentDto.paymentStatus || {},
      attendanceStatus: createStudentDto.attendanceStatus || {},
      status: createStudentDto.status || 'pending',
      approvalStatus: createStudentDto.approvalStatus || 'pending',
      verificationStatus: createStudentDto.verificationStatus || 'pending',
      accountStatus: createStudentDto.accountStatus || 'inactive',
      loginAllowed: createStudentDto.loginAllowed || false,
    });

    await student.save();

    return student.toObject();
  }

  async findAll(pagination?: any): Promise<any> {
    const students = await this.studentModel.find().populate('user').limit(100).lean().exec();
    return students;
  }

  async findById(id: string): Promise<any> {
    const student = await this.studentModel.findById(id).populate('user').lean().exec();
    if (!student) throw new NotFoundException('Student not found');
    return student;
  }

  async update(id: string, updateStudentDto: any): Promise<any> {
    const student = await this.studentModel.findByIdAndUpdate(id, updateStudentDto, { new: true }).lean().exec();
    if (!student) throw new NotFoundException('Student not found');
    return student;
  }

  async delete(id: string): Promise<any> {
    await this.studentModel.findByIdAndDelete(id).exec();
    return { success: true };
  }

  async findByEmail(email: string): Promise<any> {
    const user = await this.userModel.findOne({ email: email.trim().toLowerCase() }).exec();
    if (!user) return null;
    return this.studentModel.findOne({ user: user._id }).lean().exec();
  }

  async approveStudent(studentId: string, adminUserId: string): Promise<any> {
    const student = await this.studentModel.findById(studentId).populate('user').exec();
    if (!student) throw new NotFoundException('Student not found');
    student.status = 'active';
    student.approvalStatus = 'approved';
    student.verificationStatus = 'verified';
    student.accountStatus = 'active';
    student.loginAllowed = true;
    student.approvedBy = adminUserId as any;
    student.approvedAt = new Date();

    const qrResult = await this.qrService.generateStudentIdentityQr(student._id.toString());
    student.qr = qrResult.qr;

    await student.save();

    return student.toObject();
  }

  async rejectStudent(studentId: string, adminUserId: string, reason?: string): Promise<any> {
    const student = await this.studentModel.findById(studentId).exec();
    if (!student) throw new NotFoundException('Student not found');

    student.status = 'inactive';
    student.approvalStatus = 'rejected';
    student.verificationStatus = 'rejected';
    student.accountStatus = 'inactive';
    student.loginAllowed = false;
    student.approvedBy = adminUserId as any;
    student.approvedAt = new Date();
    student.approvalNotes = reason || undefined;

    await student.save();
    return student.toObject();
  }

  async updatePaymentStatus(studentId: string, module: string, status: 'Paid' | 'Unpaid'): Promise<any> {
    const student = await this.studentModel.findById(studentId).exec();
    if (!student) throw new NotFoundException('Student not found');

    if (!student.paymentStatus) {
      student.paymentStatus = {};
    }

    student.paymentStatus[module] = status;
    await student.save();

    return student.toObject();
  }

  async updateAttendanceStatus(studentId: string, module: string, status: 'Present' | 'Absent'): Promise<any> {
    const student = await this.studentModel.findById(studentId).exec();
    if (!student) throw new NotFoundException('Student not found');

    if (!student.attendanceStatus) {
      student.attendanceStatus = {};
    }

    student.attendanceStatus[module] = status;
    await student.save();

    return student.toObject();
  }
}
