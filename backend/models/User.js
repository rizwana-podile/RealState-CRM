const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/\S+@\S+\.\S+/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 6,
      select: false,
    },
    phone: {
      type: String,
      default: '',
    },
    role: {
      type: String,
      enum: ['ADMIN', 'MANAGER', 'AGENT', 'PROPERTY_MANAGER', 'FINANCE', 'MARKETING'],
      default: 'AGENT',
    },
    avatar: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    location: {
      type: String,
      default: 'Hyderabad',
    },
    metrics: {
      leadsAssigned: { type: Number, default: 0 },
      dealsClosed: { type: Number, default: 0 },
      revenueGenerated: { type: Number, default: 0 },
      visitsConducted: { type: Number, default: 0 },
      conversionRate: { type: Number, default: 0 },
    },
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true }
);

function hashResetToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Generate JWT token
userSchema.methods.generateAuthToken = function () {
  return jwt.sign(
    { id: this._id, role: this.role, email: this.email, name: this.name },
    process.env.JWT_SECRET || 'estateflow_secret_key_2026',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Generate and store a SHA-256 hashed password reset token valid for 15 minutes
userSchema.methods.createPasswordResetToken = function (ttlMs = 15 * 60 * 1000) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  this.resetPasswordToken = hashResetToken(rawToken);
  this.resetPasswordExpires = new Date(Date.now() + ttlMs);
  return rawToken;
};

userSchema.statics.hashResetToken = hashResetToken;

module.exports = mongoose.model('User', userSchema);