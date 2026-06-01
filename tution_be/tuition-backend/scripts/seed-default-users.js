#!/usr/bin/env node

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');

const DEFAULT_USERS = [
  {
    email: 'admin@tuitionfe.com',
    password: 'admin@123',
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin',
  },
  {
    email: 'teacher@tuitionfe.com',
    password: 'teacher@123',
    firstName: 'Teacher',
    lastName: 'User',
    role: 'teacher',
  },
  {
    email: 'student@tuitionfe.com',
    password: 'student@123',
    firstName: 'Student',
    lastName: 'User',
    role: 'student',
  },
];

async function main() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tuition_db';
  await mongoose.connect(mongoUri);

  const userSchema = new mongoose.Schema(
    {
      email: { type: String, required: true, unique: true, lowercase: true, trim: true },
      password: { type: String, required: true },
      firstName: { type: String, required: true },
      lastName: { type: String, required: true },
      phoneNumber: { type: String, default: null },
      role: { type: String, required: true },
      refreshToken: { type: String, default: null },
      tokenVersion: { type: Number, default: 0 },
    },
    { collection: 'users', timestamps: true },
  );

  const studentSchema = new mongoose.Schema(
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      enrollmentNo: { type: String, unique: true },
      batch: { type: String, default: 'DEFAULT' },
      status: { type: String, default: 'APPROVED' },
      approvalStatus: { type: String, default: 'APPROVED' },
      approvedAt: { type: Date, default: null },
      approvalNotes: { type: String, default: null },
      qr: { type: Object, default: {} },
      metadata: { type: Object, default: {} },
    },
    { collection: 'students', timestamps: true },
  );

  const User = mongoose.models.User || mongoose.model('User', userSchema);
  const Student = mongoose.models.Student || mongoose.model('Student', studentSchema);

  for (const userSeed of DEFAULT_USERS) {
    const hashedPassword = await bcrypt.hash(userSeed.password, 10);
    const user = await User.findOneAndUpdate(
      { email: userSeed.email },
      {
        $set: {
          email: userSeed.email,
          password: hashedPassword,
          firstName: userSeed.firstName,
          lastName: userSeed.lastName,
          role: userSeed.role,
          phoneNumber: null,
          tokenVersion: 0,
          refreshToken: null,
        },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    ).exec();

    if (userSeed.role === 'student') {
      await Student.findOneAndUpdate(
        { user: user._id },
        {
          $set: {
            user: user._id,
            enrollmentNo: `S-${userSeed.email.split('@')[0].toUpperCase()}`,
            batch: 'DEFAULT',
            status: 'APPROVED',
            approvalStatus: 'APPROVED',
            approvedAt: new Date(),
            approvalNotes: null,
            metadata: {
              seeded: true,
              email: userSeed.email,
            },
          },
        },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
      ).exec();
    }

    console.log(`Seeded ${userSeed.role}: ${userSeed.email}`);
  }

  await mongoose.disconnect();
}

main().catch((error) => {
  console.error('Failed to seed default users', error);
  process.exit(1);
});