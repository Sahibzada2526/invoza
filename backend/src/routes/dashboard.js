const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Invoice = require('../models/Invoice');

// GET /api/dashboard
router.get('/', protect, async (req, res) => {
  try {
    const userId = req.user._id;

    // Total invoices (not in trash)
    const totalInvoices = await Invoice.countDocuments({ user: userId, trashed: false });

    // This month total (not in trash, date this month)
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const endOfMonth = new Date(startOfMonth);
    endOfMonth.setMonth(endOfMonth.getMonth() + 1);

    const thisMonthInvoices = await Invoice.find({
      user: userId,
      trashed: false,
      date: { $gte: startOfMonth, $lt: endOfMonth },
    });
    const thisMonthTotal = thisMonthInvoices.reduce((sum, inv) => sum + (inv.total || 0), 0);

    // Pending amount = total of Published invoices only (not Draft, not Paid, not trashed)
    const publishedInvoices = await Invoice.find({ user: userId, trashed: false, status: 'Published' });
    const pendingAmount = publishedInvoices.reduce((sum, inv) => sum + (inv.total || 0), 0);

    // Recent invoices (not in trash, latest 5)
    const recentInvoices = await Invoice.find({ user: userId, trashed: false })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        totalInvoices,
        thisMonthTotal,
        pendingAmount,
        recentInvoices,
        plan: req.user.plan || 'free',
      },
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;