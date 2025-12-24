const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  device: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  last_active: {
    type: String,
    required: true,
  },
  trusted: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Device', deviceSchema);
