const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const bcrypt = require('bcrypt');

// ─── GET all users ──────────────────────────────────────────────────────────
router.get('/', auth, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ─── GET user by ID ─────────────────────────────────────────────────────────
router.get('/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ─── CREATE user ────────────────────────────────────────────────────────────
router.post('/', auth, async (req, res) => {
  try {
    // ✅ Frontend sends: name, email, role, department, status
    const { name, email, role, department, status } = req.body;

    // Basic validation
    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required.' });
    }

    // Check if user already exists
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    // Generate a temporary password
    const tempPassword = Math.random().toString(36).substring(2, 15);
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(tempPassword, salt);

    const user = new User({
      name,                           // ✅ single name field
      email,
      password: hashedPassword,
      department: department || '',
      role: role || 'developer',      // ✅ valid enum default
      status: status || 'active',     // ✅ valid enum default
      joinDate: new Date(),
    });

    await user.save();

    // Return user without password
    const userObj = user.toObject();
    delete userObj.password;

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: userObj,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ─── UPDATE user ────────────────────────────────────────────────────────────
router.put('/:id', auth, async (req, res) => {
  try {
    // ✅ Frontend sends: name, email, role, department, status
    const { name, email, department, role, status } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Only update fields that were provided
    if (name)       user.name       = name;
    if (email)      user.email      = email;
    if (department !== undefined) user.department = department;
    if (role)       user.role       = role;
    if (status)     user.status     = status;

    await user.save();

    const userObj = user.toObject();
    delete userObj.password;

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: userObj,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// ─── DELETE user ────────────────────────────────────────────────────────────
router.delete('/:id', auth, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;