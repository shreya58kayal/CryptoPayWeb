const { Transaction, Notification, Request } = require('../models');

const sendMoney = async (payload) => {
  const cents = Math.round(payload.amount * 100);
  
  const tx = await Transaction.create({
    user_id: payload.userId,
    direction: 'outgoing',
    counterparty: payload.recipient,
    description: payload.note ?? 'Peer transfer',
    amount_cents: cents,
    channel: payload.channel,
    status: 'pending',
  });

  await Notification.create({
    user_id: payload.userId,
    type: 'confirmation',
    title: `Awaiting confirmation from ${payload.recipient}`,
    detail: `₹${payload.amount.toLocaleString('en-IN')} via ${payload.channel}`,
    unread: true,
  });

  return tx;
};

const decideRequest = async (payload) => {
  await Request.findOneAndUpdate(
    { _id: payload.requestId, user_id: payload.userId },
    { status: payload.decision }
  );
};

module.exports = { sendMoney, decideRequest };

