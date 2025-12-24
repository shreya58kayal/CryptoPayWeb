const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    required: true,
    enum: ['incoming', 'confirmation', 'alert', 'info'],
  },
  title: {
    type: String,
    required: true,
  },
  detail: {
    type: String,
    default: '',
  },
  unread: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Notification', notificationSchema);
