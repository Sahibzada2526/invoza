const mongoose = require('mongoose');

const lineItemSchema = new mongoose.Schema({
  description: { type: String, required: true },
  qty: { type: Number, default: 1 },
  rate: { type: Number, default: 0 },
}, { _id: false });

const invoiceSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  template: {
    type: String,
    enum: ['Modern', 'Minimal', 'Bold', 'Classic', 'Elegant'],
    required: true,
  },
  number: {
    type: String,
    required: true,
  },
  currency: {
    type: String,
    default: 'USD',
  },
  date: {
    type: Date,
    required: true,
  },
  dueDate: {
    type: Date,
    required: true,
  },
  taxAmount: {
    type: Number,
    default: 0,
  },
  senderName: { type: String, default: '' },
  senderPhone: { type: String, default: '' },
  senderAddress: { type: String, default: '' },
  clientName: { type: String, default: '' },
  clientEmail: { type: String, default: '' },
  lineItems: {
    type: [lineItemSchema],
    default: [],
  },
  total: {
    type: Number,
    default: 0,
  },
  accentColor: { type: String, default: '#3b82f6' },
  font: {
    type: String,
    enum: ['Arial', 'Georgia', 'Courier New'],
    default: 'Arial',
  },
  signatureType: { type: String, enum: ['type', 'draw'], default: 'type' },
  signatureData: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Draft', 'Published', 'Paid'],
    default: 'Draft',
  },
  trashed: {
    type: Boolean,
    default: false,
  },
});

invoiceSchema.virtual('lineTotal').get(function () {
  return this.lineItems.reduce((sum, item) => sum + (item.qty || 0) * (item.rate || 0), 0);
});
invoiceSchema.virtual('grandTotal').get(function () {
  return this.lineTotal + (this.taxAmount || 0);
});

invoiceSchema.pre('save', function (next) {
  // total = sum(line items) + tax amount
  const subtotal = this.lineItems.reduce((s, i) => s + (i.qty || 0) * (i.rate || 0), 0);
  this.total = subtotal + (this.taxAmount || 0);
  next();
});

invoiceSchema.set('timestamps', true);
invoiceSchema.set('toJSON', { virtuals: true });
module.exports = mongoose.model('Invoice', invoiceSchema);