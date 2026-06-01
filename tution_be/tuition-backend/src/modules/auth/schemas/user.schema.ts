import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { ROLE_ENUM } from '../../../common/constants/app.constants';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, select: false })
  password: string;

  @Prop({ required: true, trim: true })
  firstName: string;

  @Prop({ required: true, trim: true })
  lastName: string;

  @Prop({ type: String, default: null, trim: true })
  phoneNumber?: string | null;

  @Prop({
    type: String,
    required: true,
    enum: Object.values(ROLE_ENUM),
    default: ROLE_ENUM.STUDENT,
  })
  role: (typeof ROLE_ENUM)[keyof typeof ROLE_ENUM];

  @Prop({ type: String, select: false, default: null })
  refreshToken?: string | null;

  @Prop({ type: Number, default: 0 })
  tokenVersion?: number;

  createdAt?: Date;

  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.pre<UserDocument>('save', async function hashPassword() {
  if (!this.isModified('password')) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 10);
});