const mongoose = require('mongoose');

const riskAlertSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  level: {
    type: String,
    required: true,
    enum: ['low', 'medium', 'high'],
  },
  message: {
    type: String,
    required: true,
  },
  trigger: {
    type: String,
    required: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('RiskAlert', riskAlertSchema);
