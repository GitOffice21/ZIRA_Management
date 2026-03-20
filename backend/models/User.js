const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [3, 'Name must be at least 3 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      default: 'developer',
      // ✅ Must match the roles array in your Angular component exactly
      enum: ['admin', 'manager', 'developer', 'designer', 'tester','user'],
    },
    department: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      default: 'active',
      // ✅ Must match the statuses array in your Angular component exactly
      enum: ['active', 'inactive', 'leave'],
    },
    joinDate: {
      type: Date,
      default: Date.now,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);