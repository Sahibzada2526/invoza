const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  // Profile
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    default: '',
  },
  jobTitle: {
    type: String,
    default: '',
  },

  // Security
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 8,
    select: false,
  },

  // Plan
  plan: {
    type: String,
    enum: ['free', 'pro'],
    default: 'free',
  },

  // Business
  businessName: {
    type: String,
    default: 'Invoza',
  },
  businessEmail: {
    type: String,
    default: '',
  },
  address: {
    type: String,
    default: '',
  },
  city: {
    type: String,
    default: 'Lahore',
  },
  country: {
    type: String,
    default: 'Pakistan',
  },
  defaultCurrency: {
    type: String,
    default: 'USD',
  },
  defaultTaxRate: {
    type: Number,
    default: 5,
  },

  // Appearance
  theme: {
    type: String,
    enum: ['light', 'dark', 'system'],
    default: 'light',
  },
  accentColor: {
    type: String,
    default: '#10b981',
  },
}, { timestamps: true });

UserSchema.methods.matchPassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

UserSchema.pre('findOneAndUpdate', function (next) {
  // strip any password fields from the query
  next();
});

module.exports = mongoose.model('User', UserSchema);
