const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  requester: {
    type: String,
    required: true,
  },
  amount_cents: {
    type: Number,
    required: true,
  },
  reason: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  channel: {
    type: String,
    required: true,
    enum: ['Mobile', 'UPI', 'Account', 'Card'],
  },
  is_trusted: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Request', requestSchema);
