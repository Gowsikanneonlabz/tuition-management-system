#!/usr/bin/env node

/**
 * Seed or reset a login for a role in the MongoDB used by the backend.
 *
 * Usage:
 *   MONGODB_URI="mongodb://127.0.0.1:27017/tuition_db" \
 *   node scripts/seed-user.js --role admin --email admin@school.test --password Admin@12345
 */

const crypto = require('crypto');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const ROLE_ENUM = {
  ADMIN: 'admin',
  TEACHER: 'teacher',
  STUDENT: 'student',
};

function parseArgs() {
  const args = process.argv.slice(2);
  const out = {};

  for (let i = 0; i < args.length; i += 1) {
    const current = args[i];
    if (!current.startsWith('--')) {
      continue;
    }

    const key = current.slice(2);
    const next = args[i + 1];
    const value = next && !next.startsWith('--') ? next : true;
    out[key] = value;

    if (value !== true) {
      i += 1;
    }
  }

  return out;
}

async function ensureStudentProfile(Student, user, options) {
  const enrollmentNo = options.enrollmentNo || `S${Date.now()}`;
  const update = {
    user: user._id,
    enrollmentNo,
    batch: options.batch || 'DEFAULT',
    status: 'APPROVED',
    approvalStatus: 'APPROVED',
    approvedAt: new Date(),
    metadata: {
      roleSeeded: true,
    },
  };

  await Student.findOneAndUpdate(
    { user: user._id },
    { $set: update },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).exec();
}

async function main() {
  const argv = parseArgs();
  const mongoUri = process.env.MONGODB_URI || argv.mongodb_uri || 'mongodb://127.0.0.1:27017/tuition_db';
  const roleInput = (argv.role || process.env.USER_ROLE || ROLE_ENUM.ADMIN).toString().toLowerCase();
  const email = (argv.email || process.env.USER_EMAIL || 'admin@school.test').toString().toLowerCase();
  const firstName = (argv.firstName || process.env.USER_FIRST_NAME || roleInput).toString();
  const lastName = (argv.lastName || process.env.USER_LAST_NAME || 'User').toString();
  let password = argv.password || process.env.USER_PASSWORD;

  if (!password) {
    password = crypto.randomBytes(10).toString('base64url');
  }

  const role =
    roleInput === ROLE_ENUM.TEACHER
      ? ROLE_ENUM.TEACHER
      : roleInput === ROLE_ENUM.STUDENT
        ? ROLE_ENUM.STUDENT
        : ROLE_ENUM.ADMIN;

  console.log(`Connecting to MongoDB: ${mongoUri}`);
  await mongoose.connect(mongoUri);

  const userSchema = new mongoose.Schema(
    {
      email: { type: String, required: true, unique: true, lowercase: true, trim: true },
      password: { type: String, required: true },
      firstName: { type: String, required: true },
      lastName: { type: String, required: true },
      phoneNumber: { type: String, default: null },
      role: { type: String, default: ROLE_ENUM.STUDENT },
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
      status: { type: String, default: 'PENDING' },
      approvalStatus: { type: String, default: 'DRAFT' },
      approvedAt: { type: Date, default: null },
      approvalNotes: { type: String, default: null },
      metadata: { type: Object, default: {} },
    },
    { collection: 'students', timestamps: true },
  );

  const User = mongoose.models.User || mongoose.model('User', userSchema);
  const Student = mongoose.models.Student || mongoose.model('Student', studentSchema);

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.findOneAndUpdate(
    { email },
    {
      $set: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        phoneNumber: argv.phoneNumber || null,
        role,
      },
      $setOnInsert: { tokenVersion: 0 },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).exec();

  if (role === ROLE_ENUM.STUDENT) {
    await ensureStudentProfile(Student, user, argv);
  }

  console.log(`${role} user ready:`);
  console.log(`  email: ${email}`);
  console.log(`  password: ${password}`);

  await mongoose.disconnect();
}

main().catch((error) => {
  console.error('Failed to seed user', error);
  process.exit(1);
});