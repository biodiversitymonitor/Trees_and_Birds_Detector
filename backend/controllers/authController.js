// controllers/authController.js
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

// @desc    Register new user (Admin only)
// @route   POST /api/auth/register
// @access  Admin
exports.registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create user (role defaults to 'user' if not specified)
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'user', // Only admin can set 'admin'
    });

    res.status(201).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Find user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    // Always return same message (security)
    if (!user) {
      await new Promise((r) => setTimeout(r, 800 + Math.random() * 700)); // fake delay
      return res.status(200).json({
        success: true,
        message: 'If an account exists with this email, you will receive reset instructions.',
      });
    }

    // Generate short-lived JWT reset token
    const resetToken = jwt.sign(
      {
        id: user._id.toString(),
        purpose: 'password_reset',
      },
      process.env.JWT_SECRET,
      { expiresIn: '15m' } 
    );

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

    // ───────────────────────────────────────────────────────────
    // Nodemailer setup & email sending
    // ───────────────────────────────────────────────────────────

    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Email content (nice HTML version)
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to: user.email,
      subject: 'Biodiversity Monitor - Reset Your Password',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2e7d32;">Password Reset Request</h2>
          <p>Hello,</p>
          <p>You requested to reset your password for Biodiversity Monitor.</p>
          <p>Click the button below to set a new password:</p>
          
          <a href="${resetUrl}" 
             style="display: inline-block; background-color: #4caf50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 20px 0;">
            Reset Password
          </a>
          
          <p>This link will expire in <strong>15 minutes</strong>.</p>
          <p>If you didn't request this, please ignore this email.</p>
          
          <p style="color: #666; font-size: 0.9em; margin-top: 30px;">
            Regards,<br>
            Biodiversity Monitor Team
          </p>
        </div>
      `,
    };

    // Send email
    await transporter.sendMail(mailOptions);

    // Success response (never reveal if email exists)
    res.status(200).json({
      success: true,
      message: 'If an account exists with this email, you will receive reset instructions.',
    });

  } catch (error) {
    console.error('Forgot password error:', error);

    // Still return same message even if email fails (security + UX)
    res.status(200).json({
      success: true,
      message: 'If an account exists with this email, you will receive reset instructions.',
    });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.query; // or req.params - decide what you prefer
    const { password, confirmPassword } = req.body;

    if (!token) {
      return res.status(400).json({ success: false, message: 'Reset token required' });
    }

    if (!password || !confirmPassword) {
      return res.status(400).json({ success: false, message: 'Both passwords required' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset link' });
    }

    if (decoded.purpose !== 'password_reset') {
      return res.status(400).json({ success: false, message: 'Invalid token purpose' });
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.password = password; // will be hashed by pre-save if you have it
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. Please login.'
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};