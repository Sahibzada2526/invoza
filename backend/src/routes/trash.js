const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Invoice = require('../models/Invoice');

// GET /api/trash - list trashed invoices
router.get('/', protect, async (req, res) => {
  try {
    const invoices = await Invoice.find({ user: req.user._id, trashed: true });
    res.json({ success: true, data: invoices });
  } catch (err) {
    console.error('Get trash error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// POST /api/trash/:id/restore - restore from trash
router.post('/:id/restore', protect, async (req, res) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, user: req.user._id, trashed: true });
    if (!invoice) {
      return res.status(404).json({ success: false, error: 'Invoice not found in trash' });
    }

    invoice.trashed = false;
    await invoice.save();
    res.json({ success: true, data: invoice });
  } catch (err) {
    console.error('Restore invoice error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// DELETE /api/trash/:id - delete permanently
router.delete('/:id', protect, async (req, res) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, user: req.user._id });
    if (!invoice) {
      return res.status(404).json({ success: false, error: 'Invoice not found' });
    }

    await invoice.deleteOne();
    res.json({ success: true, message: 'Invoice deleted permanently' });
  } catch (err) {
    console.error('Delete invoice error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

module.exports = router;