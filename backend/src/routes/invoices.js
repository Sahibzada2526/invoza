const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Invoice = require('../models/Invoice');

// GET /api/invoices - list user's non-trash invoices (optional ?status= filter)
router.get('/', protect, async (req, res) => {
  try {
    const query = { user: req.user._id, trashed: false };
    if (req.query.status) {
      const allowed = ['Draft', 'Published', 'Paid'];
      if (allowed.includes(req.query.status)) query.status = req.query.status;
    }
    const invoices = await Invoice.find(query).sort({ createdAt: -1 });
    res.json({ success: true, data: invoices });
  } catch (err) {
    console.error('Get invoices error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// GET /api/invoices/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, user: req.user._id });
    if (!invoice) {
      return res.status(404).json({ success: false, error: 'Invoice not found' });
    }
    res.json({ success: true, data: invoice });
  } catch (err) {
    console.error('Get invoice error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// POST /api/invoices - create invoice
router.post('/', protect, async (req, res) => {
  try {
    const {
      template, number, currency, date, dueDate, taxAmount, lineItems,
      senderName, senderPhone, senderAddress, clientName, clientEmail,
      accentColor, font, signatureType, signatureData, status,
    } = req.body;

    if (!template || !number || !date || !dueDate || !lineItems) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const proTemplates = ['Classic', 'Elegant'];
    if (proTemplates.includes(template) && req.user.plan !== 'pro') {
      return res.status(403).json({ success: false, error: 'Pro template requires a Pro plan' });
    }

    const allowedStatuses = ['Draft', 'Published', 'Paid'];
    const invoice = new Invoice({
      user: req.user._id,
      template,
      number,
      currency,
      date,
      dueDate,
      taxAmount,
      lineItems,
      senderName,
      senderPhone,
      senderAddress,
      clientName,
      clientEmail,
      accentColor,
      font,
      signatureType,
      signatureData,
      status: allowedStatuses.includes(status) ? status : 'Draft',
    });

    await invoice.save();
    res.status(201).json({ success: true, data: invoice });
  } catch (err) {
    console.error('Create invoice error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// PUT /api/invoices/:id - update invoice
router.put('/:id', protect, async (req, res) => {
  try {
    const { template, number, currency, date, dueDate, taxAmount, lineItems, status } = req.body;

    const invoice = await Invoice.findOne({ _id: req.params.id, user: req.user._id });
    if (!invoice) {
      return res.status(404).json({ success: false, error: 'Invoice not found' });
    }

    if (template) invoice.template = template;
    if (number) invoice.number = number;
    if (currency) invoice.currency = currency;
    if (date) invoice.date = date;
    if (dueDate) invoice.dueDate = dueDate;
    if (taxAmount) invoice.taxAmount = taxAmount;
    if (lineItems) invoice.lineItems = lineItems;
    if (status) invoice.status = status;

    await invoice.save();
    res.json({ success: true, data: invoice });
  } catch (err) {
    console.error('Update invoice error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// PATCH /api/invoices/:id/status - change status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ['Draft', 'Published', 'Paid'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, error: `Invalid status. Allowed: ${allowedStatuses.join(', ')}` });
    }

    const invoice = await Invoice.findOne({ _id: req.params.id, user: req.user._id });
    if (!invoice) {
      return res.status(404).json({ success: false, error: 'Invoice not found' });
    }

    invoice.status = status;
    await invoice.save();
    res.json({ success: true, data: invoice });
  } catch (err) {
    console.error('Change status error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// POST /api/invoices/:id/trash - move to trash
router.post('/:id/trash', protect, async (req, res) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, user: req.user._id });
    if (!invoice) {
      return res.status(404).json({ success: false, error: 'Invoice not found' });
    }

    invoice.trashed = true;
    await invoice.save();
    res.json({ success: true, data: invoice });
  } catch (err) {
    console.error('Move to trash error:', err);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// POST /api/invoices/:id/restore - restore from trash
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

// DELETE /api/invoices/:id - permanent delete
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