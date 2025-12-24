"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.decideRequest = exports.sendMoney = void 0;
const crypto_1 = require("crypto");
const init_1 = require("../db/init");
const db = () => (0, init_1.getDb)();
const sendMoney = (payload) => {
    const cents = Math.round(payload.amount * 100);
    const stmt = db().prepare(`INSERT INTO transactions (id, user_id, direction, counterparty, description, amount_cents, channel, status)
     VALUES (@id, @user_id, 'outgoing', @counterparty, @description, @amount_cents, @channel, 'pending')
     RETURNING *`);
    const tx = stmt.get({
        id: (0, crypto_1.randomUUID)(),
        user_id: payload.userId,
        counterparty: payload.recipient,
        description: payload.note ?? 'Peer transfer',
        amount_cents: cents,
        channel: payload.channel,
    });
    db()
        .prepare(`INSERT INTO notifications (id, user_id, type, title, detail, unread)
       VALUES (@id, @user_id, 'confirmation', @title, @detail, 1)`)
        .run({
        id: (0, crypto_1.randomUUID)(),
        user_id: payload.userId,
        title: `Awaiting confirmation from ${payload.recipient}`,
        detail: `₹${payload.amount.toLocaleString('en-IN')} via ${payload.channel}`,
    });
    return tx;
};
exports.sendMoney = sendMoney;
const decideRequest = (payload) => {
    db()
        .prepare(`UPDATE requests SET status = @decision WHERE id = @id AND user_id = @user_id`)
        .run({
        id: payload.requestId,
        user_id: payload.userId,
        decision: payload.decision,
    });
};
exports.decideRequest = decideRequest;
//# sourceMappingURL=transactionService.js.map