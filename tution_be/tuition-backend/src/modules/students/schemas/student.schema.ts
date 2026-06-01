import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type StudentDocument = HydratedDocument<Student>;

@Schema({ timestamps: true, collection: 'students' })
export class Student {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  user: Types.ObjectId;

  @Prop({ type: String, unique: true })
  studentId: string;

  @Prop({ type: String, unique: true })
  enrollmentNo?: string;

  @Prop({ type: [String], default: [] })
  modules: string[];

  @Prop({ type: Object, default: {} })
  paymentStatus: Record<string, string>;

  @Prop({ type: Object, default: {} })
  attendanceStatus: Record<string, string>;

  // denormalized user info for faster admin listing
  @Prop({ type: String })
  fullName?: string;

  @Prop({ type: String })
  email?: string;

  @Prop({ type: String })
  phoneNumber?: string;

  @Prop({ type: String, default: 'pending' })
  status: string;

  // approvalStatus: 'pending' | 'approved' | 'rejected'
  @Prop({ type: String, default: 'pending' })
  approvalStatus: string;

  // verificationStatus: 'pending' | 'verified' | 'rejected'
  @Prop({ type: String, default: 'pending' })
  verificationStatus: string;

  // accountStatus: 'inactive' | 'active'
  @Prop({ type: String, default: 'inactive' })
  accountStatus: string;

  @Prop({ type: Boolean, default: false })
  loginAllowed: boolean;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  submittedBy?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  approvedBy?: Types.ObjectId;

  @Prop({ type: Date })
  approvedAt?: Date;

  @Prop({ type: String })
  approvalNotes?: string;

  @Prop({ type: Object, default: {} })
  qr?: {
    token?: string;
    encryptedIdentifier?: string;
    verificationUrl?: string;
    imageUrl?: string;
    payload?: Record<string, any>;
    active?: boolean;
    generatedAt?: Date;
    updatedAt?: Date;
  };

  @Prop({ type: Object, default: {} })
  metadata?: Record<string, any>;
}

export const StudentSchema = SchemaFactory.createForClass(Student);
