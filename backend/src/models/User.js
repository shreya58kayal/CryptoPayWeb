const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name_enc: {
    type: String,
    required: true,
  },
  email_enc: {
    type: String,
    required: true,
  },
  mobile_enc: {
    type: String,
    required: true,
  },
  mobile_hash: {
    type: String,
    required: true,
    unique: true,
  },
  password_hash: {
    type: String,
    required: true,
  },
  secret_pin_hash: {
    type: String,
    default: null,
  },
  balance_cents: {
    type: Number,
    default: 8250000,
  },
  has_linked_bank: {
    type: Boolean,
    default: false,
  },
  auto_allow_trusted: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('User', userSchema);
