const mongoose = require('mongoose');

const TimeLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    projectId: {
      type: String,
      default: '',
    },
    taskType: {
      type: String,
      enum: ['Development', 'Testing', 'Design', 'Documentation', 'Meeting', 'Other'],
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    hoursSpent: {
      type: Number,
      required: true,
      min: 0.25,
    },
    isBillable: {
      type: Boolean,
      default: false,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('TimeLog', TimeLogSchema);