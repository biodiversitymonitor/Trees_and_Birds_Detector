// routes/auth.js
const express = require('express');
const router = express.Router();
const { registerUser, login } = require('../controllers/authController');
const { protect, admin } = require('../middleware/auth');
const { admin: adminMiddleware } = require('../middleware/role');
const User = require('../models/User')
const bcrypt = require('bcryptjs'); // or 'bcrypt' if you installed that

// Public routes
router.post('/login', login);

// Protected + Admin only
router.post('/register', protect, adminMiddleware, registerUser);
// Add this route
router.get('/users', protect, adminMiddleware, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Edit user (admin only)
// backend/routes/auth.js (or user routes)

// Edit user (admin or self)
router.put('/users/:id', protect, async (req, res) => {
  try {
    const updates = req.body;

    // Allow self-edit or admin full edit
    if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Hash password if provided
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 12);
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    }).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete user (admin only)
router.delete('/users/:id', protect, adminMiddleware, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single user by ID (admin only)
router.get('/users/:id', protect, adminMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;