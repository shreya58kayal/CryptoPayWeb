const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  direction: {
    type: String,
    required: true,
    enum: ['incoming', 'outgoing'],
  },
  counterparty: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
  amount_cents: {
    type: Number,
    required: true,
  },
  channel: {
    type: String,
    required: true,
    enum: ['Mobile', 'UPI', 'Account', 'Card'],
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Transaction', transactionSchema);
