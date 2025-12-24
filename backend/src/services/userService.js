const { User, BankAccount, Request } = require('../models');
const { compareSecret, decryptField, encryptField, hashSecret, hashValue } = require('../utils/crypto');
const bcrypt = require('bcryptjs');

const mapUserRow = (row) => ({
  id: row._id.toString(),
  name: decryptField(row.name_enc),
  email: decryptField(row.email_enc),
  mobile: decryptField(row.mobile_enc),
  hasLinkedBank: Boolean(row.has_linked_bank),
  autoAllowTrusted: Boolean(row.auto_allow_trusted),
});

const createUser = async (payload) => {
  const user = await User.create({
    name_enc: encryptField(payload.name),
    email_enc: encryptField(payload.email),
    mobile_enc: encryptField(payload.mobile),
    mobile_hash: hashValue(payload.mobile),
    password_hash: bcrypt.hashSync(payload.password, 10),
  });
  return mapUserRow(user);
};

const findUserByMobile = async (mobile) => {
  return await User.findOne({ mobile_hash: hashValue(mobile) });
};

const getUserById = async (id) => {
  return await User.findById(id);
};

const linkBankAccount = async (params) => {
  // Find existing bank account for user or create new one
  await BankAccount.findOneAndUpdate(
    { user_id: params.userId },
    {
      user_id: params.userId,
      nickname: params.nickname ?? 'Primary Account',
      account_number_enc: params.accountNumber ? encryptField(params.accountNumber) : null,
      ifsc_enc: params.ifsc ? encryptField(params.ifsc) : null,
      upi_id_enc: params.upiId ? encryptField(params.upiId) : null,
      is_primary: true,
    },
    { upsert: true, new: true }
  );

  await User.findByIdAndUpdate(params.userId, {
    has_linked_bank: true,
    secret_pin_hash: hashSecret(params.secretPin),
  });
};

const verifySecretPin = async (userId, pin) => {
  const user = await User.findById(userId);
  if (!user?.secret_pin_hash) return false;
  return compareSecret(pin, user.secret_pin_hash);
};

const toSafeUser = (row) => mapUserRow(row);

const setAutoAllowTrusted = async (userId, value) => {
  await User.findByIdAndUpdate(userId, {
    auto_allow_trusted: value,
  });
  
  if (value) {
    await Request.updateMany(
      { user_id: userId, is_trusted: true, status: 'pending' },
      { status: 'approved' }
    );
  }
};

module.exports = {
  createUser,
  findUserByMobile,
  getUserById,
  linkBankAccount,
  verifySecretPin,
  toSafeUser,
  setAutoAllowTrusted,
};

