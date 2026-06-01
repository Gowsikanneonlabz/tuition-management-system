#!/usr/bin/env node
/**
 * Seed script to create an ADMIN user in the MongoDB used by the backend.
 * Usage:
 *   MONGODB_URI="mongodb://localhost:27017/tuition" node scripts/seed-admin.js --email admin@local.test --password MyP@ssw0rd
 * If password is omitted, a secure random password will be generated and printed.
 */

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

function parseArgs() {
  const args = process.argv.slice(2);
  const out = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const key = a.substring(2);
      const val = args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true;
      out[key] = val;
      if (val !== true) i++;
    }
  }
  return out;
}

async function main() {
  const argv = parseArgs();
  const mongoUri = process.env.MONGODB_URI || argv.mongodb_uri || 'mongodb://localhost:27017/tuition';
  const email = (argv.email || process.env.ADMIN_EMAIL || 'admin@local.test').toString().toLowerCase();
  let password = argv.password || process.env.ADMIN_PASSWORD;

  if (!password) {
    password = crypto.randomBytes(10).toString('base64url');
  }

  console.log(`Connecting to MongoDB: ${mongoUri}`);
  await mongoose.connect(mongoUri, { dbName: process.env.DB_NAME || undefined, useNewUrlParser: true, useUnifiedTopology: true });

  // Define minimal user schema for insertion
  const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    firstName: String,
    lastName: String,
    role: { type: String, default: 'ADMIN' },
    is_email_verified: { type: Boolean, default: true },
    tokenVersion: { type: Number, default: 0 },
  }, { collection: 'users', timestamps: true });

  const User = mongoose.models.User || mongoose.model('User', userSchema);

  const existing = await User.findOne({ email }).exec();
  if (existing) {
    console.log(`User with email ${email} already exists.`);
    console.log('If you want to reset the password, run this script with --password <newPassword>');
    await mongoose.disconnect();
    process.exit(0);
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = new User({ email, password: hashed, firstName: 'Admin', lastName: 'User', role: 'ADMIN', is_email_verified: true });
  await user.save();

  console.log('Admin user created successfully:');
  console.log(`  email: ${email}`);
  console.log(`  password: ${password}`);
  console.log('Please change the password after first login.');

  await mongoose.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error('Failed to create admin user', err);
  process.exit(1);
});
