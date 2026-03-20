const TimeLog = require('../models/TimeLog');
const User = require('../models/User');

// Create time log
exports.createTimeLog = async (req, res) => {
  try {
    const { projectId, taskType, description, hoursSpent, isBillable, date } = req.body;

    const timeLog = new TimeLog({
      userId: req.user.id,
      projectId,
      taskType,
      description,
      hoursSpent,
      isBillable,
      date: date || new Date(),
    });

    await timeLog.save();

    res.status(201).json({
      success: true,
      message: 'Time log created successfully',
      data: timeLog,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all time logs for user
exports.getUserTimeLogs = async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;

    let query = { userId: req.user.id };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    if (status) {
      query.status = status;
    }

    const timeLogs = await TimeLog.find(query)
      .populate('userId', 'firstName lastName email')
      .populate('projectId', 'name')
      .sort({ date: -1 });

    // Calculate summary
    const totalHours = timeLogs.reduce((sum, log) => sum + log.hoursSpent, 0);
    const billableHours = timeLogs
      .filter(log => log.isBillable)
      .reduce((sum, log) => sum + log.hoursSpent, 0);

    res.status(200).json({
      success: true,
      data: timeLogs,
      summary: {
        totalHours,
        billableHours,
        nonBillableHours: totalHours - billableHours,
        totalLogs: timeLogs.length,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all time logs (admin)
exports.getAllTimeLogs = async (req, res) => {
  try {
    const { userId, startDate, endDate, status } = req.query;

    let query = {};

    if (userId) query.userId = userId;
    if (status) query.status = status;

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const timeLogs = await TimeLog.find(query)
      .populate('userId', 'firstName lastName email')
      .populate('projectId', 'name')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      data: timeLogs,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update time log
exports.updateTimeLog = async (req, res) => {
  try {
    const { id } = req.params;
    const { taskType, description, hoursSpent, isBillable, status } = req.body;

    let timeLog = await TimeLog.findById(id);

    if (!timeLog) {
      return res.status(404).json({ message: 'Time log not found' });
    }

    // Check ownership
    if (timeLog.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this log' });
    }

    timeLog.taskType = taskType || timeLog.taskType;
    timeLog.description = description || timeLog.description;
    timeLog.hoursSpent = hoursSpent || timeLog.hoursSpent;
    timeLog.isBillable = isBillable !== undefined ? isBillable : timeLog.isBillable;
    timeLog.status = status || timeLog.status;
    timeLog.updatedAt = new Date();

    await timeLog.save();

    res.status(200).json({
      success: true,
      message: 'Time log updated successfully',
      data: timeLog,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete time log
exports.deleteTimeLog = async (req, res) => {
  try {
    const { id } = req.params;

    const timeLog = await TimeLog.findById(id);

    if (!timeLog) {
      return res.status(404).json({ message: 'Time log not found' });
    }

    // Check ownership
    if (timeLog.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this log' });
    }

    await TimeLog.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Time log deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};