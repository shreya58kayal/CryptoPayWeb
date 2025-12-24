"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fetchDashboard = void 0;
const init_1 = require("../db/init");
const crypto_1 = require("../utils/crypto");
const db = () => (0, init_1.getDb)();
const currencyFromCents = (value) => value / 100;
const fetchDashboard = (userId) => {
    const userRow = db()
        .prepare('SELECT balance_cents, auto_allow_trusted FROM users WHERE id = ?')
        .get(userId);
    const accounts = db()
        .prepare('SELECT id, nickname, account_number_enc, ifsc_enc, upi_id_enc, is_primary FROM bank_accounts WHERE user_id = ?')
        .all(userId)
        .map((row) => ({
        id: row.id,
        nickname: row.nickname,
        accountNumber: row.account_number_enc ? maskValue((0, crypto_1.decryptField)(row.account_number_enc)) : undefined,
        ifsc: row.ifsc_enc ? (0, crypto_1.decryptField)(row.ifsc_enc) : undefined,
        upiId: row.upi_id_enc ? (0, crypto_1.decryptField)(row.upi_id_enc) : undefined,
        primary: Boolean(row.is_primary),
    }));
    const transactions = db()
        .prepare(`SELECT * FROM transactions WHERE user_id = ? ORDER BY datetime(created_at) DESC LIMIT 20`)
        .all(userId)
        .map((row) => ({
        id: row.id,
        amount: currencyFromCents(row.amount_cents),
        direction: row.direction,
        counterparty: row.counterparty,
        description: row.description,
        date: row.created_at,
        status: row.status,
        channel: row.channel,
    }));
    const requests = db()
        .prepare('SELECT * FROM requests WHERE user_id = ? ORDER BY created_at DESC')
        .all(userId)
        .map((row) => ({
        id: row.id,
        from: row.requester,
        amount: currencyFromCents(row.amount_cents),
        reason: row.reason,
        status: row.status,
        channel: row.channel,
        isTrusted: Boolean(row.is_trusted),
    }));
    const notifications = db()
        .prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC')
        .all(userId)
        .map((row) => ({
        id: row.id,
        type: row.type,
        title: row.title,
        detail: row.detail,
        timestamp: row.created_at,
        unread: Boolean(row.unread),
    }));
    const alerts = db()
        .prepare('SELECT * FROM risk_alerts WHERE user_id = ? ORDER BY created_at DESC')
        .all(userId)
        .map((row) => ({
        id: row.id,
        level: row.level,
        message: row.message,
        trigger: row.trigger,
        timestamp: row.created_at,
    }));
    const trustedContacts = db()
        .prepare('SELECT * FROM trusted_contacts WHERE user_id = ?')
        .all(userId)
        .map((row) => ({
        id: row.id,
        name: row.name,
        phone: row.phone,
        autoAllow: Boolean(row.auto_allow),
    }));
    const devices = db()
        .prepare('SELECT * FROM devices WHERE user_id = ?')
        .all(userId)
        .map((row) => ({
        id: row.id,
        device: row.device,
        location: row.location,
        lastActive: row.last_active,
        trusted: Boolean(row.trusted),
    }));
    return {
        balance: currencyFromCents(userRow?.balance_cents ?? 0),
        autoAllowTrusted: Boolean(userRow?.auto_allow_trusted),
        accounts,
        transactions,
        requests,
        notifications,
        alerts,
        trustedContacts,
        devices,
    };
};
exports.fetchDashboard = fetchDashboard;
const maskValue = (value) => {
    if (value.length <= 4)
        return value;
    return `XXXX ${value.slice(-4)}`;
};
//# sourceMappingURL=dashboardService.js.map