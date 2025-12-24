const mongoose = require('mongoose');

const bankAccountSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  nickname: {
    type: String,
    required: true,
  },
  account_number_enc: {
    type: String,
    default: null,
  },
  ifsc_enc: {
    type: String,
    default: null,
  },
  upi_id_enc: {
    type: String,
    default: null,
  },
  is_primary: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('BankAccount', bankAccountSchema);
