const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * User model — do NOT store plain passwords. Use `setPassword()` to set a hashed password.
 */
const roles = ['STUDENT', 'CHEF', 'ADMIN'];

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },

  // unique student identifier (indexed)
  rollNo: { type: String, required: true, unique: true, index: true, trim: true },

  // phone must be E.164 (e.g. +14155552671)
  phone: {
    type: String,
    required: true,
    unique: true,
    index: true,
    trim: true,
    match: [/^\+[1-9]\d{1,14}$/, 'Phone number must be in E.164 format']
  },

  // hashed password only
  passwordHash: { type: String, required: true },

  role: { type: String, enum: roles, default: 'STUDENT' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Set password (hashes using bcrypt) — call before save or from controller
UserSchema.methods.setPassword = async function(plainPassword) {
  if (!plainPassword) throw new Error('Password is required');
  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(plainPassword, salt);
  return this.passwordHash;
};

// Compare plain password with stored hash
UserSchema.methods.comparePassword = async function(plainPassword) {
  if (!this.passwordHash) return false;
  return bcrypt.compare(plainPassword, this.passwordHash);
};

module.exports = mongoose.model('User', UserSchema);

