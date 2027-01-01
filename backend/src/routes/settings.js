const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { protect } = require('../middleware/auth');

// GET /api/settings - get all settings for current user
router.get('/', protect, async (req, res) => {
  try {
    const user = req.user;
    res.json({
      success: true,
      data: {
        profile: {
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          jobTitle: user.jobTitle,
        },
        business: {
          businessName: user.businessName,
          businessEmail: user.businessEmail,
          address: user.address,
          city: user.city,
          country: user.country,
          defaultCurrency: user.defaultCurrency,
          defaultTaxRate: user.defaultTaxRate,
        },
        appearance: {
          theme: user.theme,
          accentColor: user.accentColor,
        },
      },
    });
  } catch (err) {
    console.error('Get settings error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// PUT /api/settings/profile - update profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { fullName, email, phone, jobTitle } = req.body;

    if (!fullName || !email) {
      return res.status(400).json({ success: false, error: 'Full name and email are required' });
    }

    // Check if email is already taken by another user
    if (email !== req.user.email) {
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(400).json({ success: false, error: 'Email already in use' });
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { fullName, email, phone, jobTitle },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({
      success: true,
      data: {
        profile: {
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          jobTitle: user.jobTitle,
        },
      },
      message: 'Profile saved successfully',
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// PUT /api/settings/business - update business settings
router.put('/business', protect, async (req, res) => {
  try {
    const { businessName, businessEmail, address, city, country, defaultCurrency, defaultTaxRate } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        businessName,
        businessEmail,
        address,
        city,
        country,
        defaultCurrency,
        defaultTaxRate,
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({
      success: true,
      data: {
        business: {
          businessName: user.businessName,
          businessEmail: user.businessEmail,
          address: user.address,
          city: user.city,
          country: user.country,
          defaultCurrency: user.defaultCurrency,
          defaultTaxRate: user.defaultTaxRate,
        },
      },
      message: 'Business settings saved successfully',
    });
  } catch (err) {
    console.error('Update business error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// PUT /api/settings/appearance - update appearance
router.put('/appearance', protect, async (req, res) => {
  try {
    const { theme, accentColor } = req.body;

    if (!theme || !['light', 'dark', 'system'].includes(theme)) {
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
        appearance: {
          theme: user.theme,
          accentColor: user.accentColor,
        },
      },
      message: 'Appearance saved successfully',
    });
  } catch (err) {
    console.error('Update appearance error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// PUT /api/settings/security - change password
router.put('/security', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmNewPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      return res.status(400).json({ success: false, error: 'All password fields are required' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, error: 'New password must be at least 8 characters' });
    }

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({ success: false, error: 'New passwords do not match' });
    }

    // Get user with password to verify current password
    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, error: 'Current password is incorrect' });
    }

    // Update password (will be hashed by pre-save hook)
    user.password = newPassword;
    await user.save();

    // Clear password fields
    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;