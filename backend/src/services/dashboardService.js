const { User, BankAccount, Transaction, Request, Notification, RiskAlert, TrustedContact, Device } = require('../models');
const { decryptField } = require('../utils/crypto');

const currencyFromCents = (value) => value / 100;

const fetchDashboard = async (userId) => {
  const user = await User.findById(userId);

  const accounts = await BankAccount.find({ user_id: userId });
  const accountsData = accounts.map((row) => ({
    id: row._id.toString(),
    nickname: row.nickname,
    accountNumber: row.account_number_enc ? maskValue(decryptField(row.account_number_enc)) : undefined,
    ifsc: row.ifsc_enc ? decryptField(row.ifsc_enc) : undefined,
    upiId: row.upi_id_enc ? decryptField(row.upi_id_enc) : undefined,
    primary: Boolean(row.is_primary),
  }));

  const transactions = await Transaction.find({ user_id: userId })
    .sort({ createdAt: -1 })
    .limit(20);
  const transactionsData = transactions.map((row) => ({
    id: row._id.toString(),
    amount: currencyFromCents(row.amount_cents),
    direction: row.direction,
    counterparty: row.counterparty,
    description: row.description,
    date: row.createdAt,
    status: row.status,
    channel: row.channel,
  }));

  const requests = await Request.find({ user_id: userId }).sort({ createdAt: -1 });
  const requestsData = requests.map((row) => ({
    id: row._id.toString(),
    from: row.requester,
    amount: currencyFromCents(row.amount_cents),
    reason: row.reason,
    status: row.status,
    channel: row.channel,
    isTrusted: Boolean(row.is_trusted),
  }));

  const notifications = await Notification.find({ user_id: userId }).sort({ createdAt: -1 });
  const notificationsData = notifications.map((row) => ({
    id: row._id.toString(),
    type: row.type,
    title: row.title,
    detail: row.detail,
    timestamp: row.createdAt,
    unread: Boolean(row.unread),
  }));

  const alerts = await RiskAlert.find({ user_id: userId }).sort({ createdAt: -1 });
  const alertsData = alerts.map((row) => ({
    id: row._id.toString(),
    level: row.level,
    message: row.message,
    trigger: row.trigger,
    timestamp: row.createdAt,
  }));

  const trustedContacts = await TrustedContact.find({ user_id: userId });
  const trustedContactsData = trustedContacts.map((row) => ({
    id: row._id.toString(),
    name: row.name,
    phone: row.phone,
    autoAllow: Boolean(row.auto_allow),
  }));

  const devices = await Device.find({ user_id: userId });
  const devicesData = devices.map((row) => ({
    id: row._id.toString(),
    device: row.device,
    location: row.location,
    lastActive: row.last_active,
    trusted: Boolean(row.trusted),
  }));

  return {
    balance: currencyFromCents(user?.balance_cents ?? 0),
    autoAllowTrusted: Boolean(user?.auto_allow_trusted),
    accounts: accountsData,
    transactions: transactionsData,
    requests: requestsData,
    notifications: notificationsData,
    alerts: alertsData,
    trustedContacts: trustedContactsData,
    devices: devicesData,
  };
};

const maskValue = (value) => {
  if (value.length <= 4) return value;
  return `XXXX ${value.slice(-4)}`;
};

module.exports = { fetchDashboard };

