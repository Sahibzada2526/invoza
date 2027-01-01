const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { protect } = require('../middleware/auth');

function signToken(user) {
  return jwt.sign({ id: user._id, fullName: user.fullName }, process.env.JWT_SECRET, { expiresIn: '1h' });
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { fullName, email, password, confirmPassword } = req.body;

    if (!fullName || !email || !password || !confirmPassword) {
      return res.status(400).json({ success: false, error: 'All fields are required' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ success: false, error: 'Passwords do not match' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'User already exists' });
    }

    const user = new User({ fullName, email, password });
    await user.save();

    res.status(201).json({
      success: true,
      data: { fullName: user.fullName, email: user.email, token: signToken(user) },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, error: 'Server error during registration' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(400).json({ success: false, error: 'Invalid credentials' });
    }

    res.status(200).json({
      success: true,
      data: { fullName: user.fullName, email: user.email, token: signToken(user) },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, error: 'Server error during login' });
  }
});

// GET /api/auth/me  (protected)
router.get('/me', protect, async (req, res) => {
  res.json({
    success: true,
    data: {
      fullName: req.user.fullName,
      email: req.user.email,
      theme: req.user.theme,
      accentColor: req.user.accentColor,
    },
  });
});

// PATCH /api/auth/appearance  (protected)
router.patch('/appearance', protect, async (req, res) => {
  try {
    const { theme, accentColor } = req.body;

    if (!theme || !['light', 'dark'].includes(theme)) {
      return res.status(400).json({ success: false, error: 'Invalid theme' });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { theme, accentColor },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({
      success: true,
      data: {
        fullName: user.fullName,
        email: user.email,
        theme: user.theme,
        accentColor: user.accentColor,
      },
    });
  } catch (err) {
    console.error('Update appearance error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;