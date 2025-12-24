"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDb = exports.initDb = void 0;
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const crypto_1 = require("crypto");
const crypto_2 = require("../utils/crypto");
const dataDir = path_1.default.join(__dirname, '../../data');
const dbPath = path_1.default.join(dataDir, 'app.db');
let db;
const ensureDir = () => {
    if (!fs_1.default.existsSync(dataDir)) {
        fs_1.default.mkdirSync(dataDir, { recursive: true });
    }
};
const createTables = () => {
    db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name_enc TEXT NOT NULL,
      email_enc TEXT NOT NULL,
      mobile_enc TEXT NOT NULL,
      mobile_hash TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      secret_pin_hash TEXT,
      balance_cents INTEGER DEFAULT 8250000,
      has_linked_bank INTEGER DEFAULT 0,
      auto_allow_trusted INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS bank_accounts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      nickname TEXT NOT NULL,
      account_number_enc TEXT,
      ifsc_enc TEXT,
      upi_id_enc TEXT,
      is_primary INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      direction TEXT NOT NULL,
      counterparty TEXT NOT NULL,
      description TEXT,
      amount_cents INTEGER NOT NULL,
      channel TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS requests (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      requester TEXT NOT NULL,
      amount_cents INTEGER NOT NULL,
      reason TEXT,
      status TEXT NOT NULL,
      channel TEXT NOT NULL,
      is_trusted INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      detail TEXT,
      unread INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS risk_alerts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      level TEXT NOT NULL,
      message TEXT NOT NULL,
      trigger TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS trusted_contacts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      auto_allow INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS devices (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      device TEXT NOT NULL,
      location TEXT NOT NULL,
      last_active TEXT NOT NULL,
      trusted INTEGER DEFAULT 1,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
};
const ensureDemoUser = () => {
    const exists = db.prepare('SELECT id FROM users LIMIT 1').get();
    if (exists)
        return;
    const userId = (0, crypto_1.randomUUID)();
    const passwordHash = (0, crypto_2.hashSecret)('changeme');
    const secretPinHash = (0, crypto_2.hashSecret)('1234');
    db.prepare(`
    INSERT INTO users (id, name_enc, email_enc, mobile_enc, mobile_hash, password_hash, secret_pin_hash, has_linked_bank)
    VALUES (@id, @name_enc, @email_enc, @mobile_enc, @mobile_hash, @password_hash, @secret_pin_hash, 1)
  `).run({
        id: userId,
        name_enc: (0, crypto_2.encryptField)('Demo User'),
        email_enc: (0, crypto_2.encryptField)('demo@college.edu'),
        mobile_enc: (0, crypto_2.encryptField)('9999912345'),
        mobile_hash: (0, crypto_2.hashValue)('9999912345'),
        password_hash: passwordHash,
        secret_pin_hash: secretPinHash,
    });
    db.prepare(`
    INSERT INTO bank_accounts (id, user_id, nickname, account_number_enc, ifsc_enc, upi_id_enc)
    VALUES (@id, @user_id, @nickname, @account_number_enc, @ifsc_enc, @upi_id_enc)
  `).run({
        id: (0, crypto_1.randomUUID)(),
        user_id: userId,
        nickname: 'Personal Savings',
        account_number_enc: (0, crypto_2.encryptField)('123456789012'),
        ifsc_enc: (0, crypto_2.encryptField)('HDFC0001234'),
        upi_id_enc: (0, crypto_2.encryptField)('demo@bank'),
    });
    const txStmt = db.prepare(`
    INSERT INTO transactions (id, user_id, direction, counterparty, description, amount_cents, channel, status, created_at)
    VALUES (@id, @user_id, @direction, @counterparty, @description, @amount_cents, @channel, @status, @created_at)
  `);
    const sampleTx = [
        {
            direction: 'outgoing',
            counterparty: 'Ankit Sharma',
            description: 'Freelance payment release',
            amount_cents: 1250000,
            channel: 'UPI',
            status: 'completed',
            created_at: new Date().toISOString(),
        },
        {
            direction: 'incoming',
            counterparty: 'College Finance',
            description: 'Scholarship credit',
            amount_cents: -4500000,
            channel: 'Account',
            status: 'completed',
            created_at: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
        },
    ];
    sampleTx.forEach((tx) => txStmt.run({
        id: (0, crypto_1.randomUUID)(),
        user_id: userId,
        ...tx,
    }));
    const requestStmt = db.prepare(`INSERT INTO requests (id, user_id, requester, amount_cents, reason, status, channel, is_trusted)
     VALUES (@id, @user_id, @requester, @amount_cents, @reason, @status, @channel, @is_trusted)`);
    [
        {
            requester: 'Priya Patel',
            amount_cents: 920000,
            reason: 'College trip booking',
            status: 'pending',
            channel: 'UPI',
            is_trusted: 1,
        },
        {
            requester: 'Campus Store',
            amount_cents: 210000,
            reason: 'Merchandise purchase',
            status: 'pending',
            channel: 'Account',
            is_trusted: 0,
        },
    ].forEach((req) => requestStmt.run({
        id: (0, crypto_1.randomUUID)(),
        user_id: userId,
        ...req,
    }));
    const notificationStmt = db.prepare(`INSERT INTO notifications (id, user_id, type, title, detail, unread)
     VALUES (@id, @user_id, @type, @title, @detail, @unread)`);
    [
        {
            type: 'incoming',
            title: '₹9,200 request from Priya Patel',
            detail: 'College trip booking',
            unread: 1,
        },
        {
            type: 'confirmation',
            title: 'Awaiting receiver confirmation',
            detail: '₹12,500 to Ankit Sharma',
            unread: 0,
        },
    ].forEach((note) => notificationStmt.run({
        id: (0, crypto_1.randomUUID)(),
        user_id: userId,
        ...note,
    }));
    const alertStmt = db.prepare(`INSERT INTO risk_alerts (id, user_id, level, message, trigger)
     VALUES (@id, @user_id, @level, @message, @trigger)`);
    [
        {
            level: 'medium',
            message: 'Late night transfer to new recipient',
            trigger: 'Behaviour anomaly',
        },
        {
            level: 'high',
            message: 'Multiple OTP failures detected',
            trigger: 'KYC monitoring',
        },
    ].forEach((alert) => alertStmt.run({
        id: (0, crypto_1.randomUUID)(),
        user_id: userId,
        ...alert,
    }));
    const trustedStmt = db.prepare(`INSERT INTO trusted_contacts (id, user_id, name, phone, auto_allow)
     VALUES (@id, @user_id, @name, @phone, @auto_allow)`);
    [
        { name: 'Priya Patel', phone: '+91 98208 11223', auto_allow: 1 },
        { name: 'Raghav Verma', phone: '+91 98333 44556', auto_allow: 0 },
    ].forEach((contact) => trustedStmt.run({
        id: (0, crypto_1.randomUUID)(),
        user_id: userId,
        ...contact,
    }));
    const deviceStmt = db.prepare(`INSERT INTO devices (id, user_id, device, location, last_active, trusted)
     VALUES (@id, @user_id, @device, @location, @last_active, @trusted)`);
    [
        { device: 'MacBook Pro', location: 'Pune, IN', last_active: 'Active now', trusted: 1 },
        { device: 'Pixel 8', location: 'Mumbai, IN', last_active: 'Yesterday • 08:10 PM', trusted: 1 },
        { device: 'Library PC', location: 'Campus Lab', last_active: 'Nov 10 • 04:20 PM', trusted: 0 },
    ].forEach((device) => deviceStmt.run({
        id: (0, crypto_1.randomUUID)(),
        user_id: userId,
        ...device,
    }));
};
const initDb = () => {
    ensureDir();
    db = new better_sqlite3_1.default(dbPath);
    db.pragma('journal_mode = WAL');
    createTables();
    ensureDemoUser();
};
exports.initDb = initDb;
const getDb = () => db;
exports.getDb = getDb;
//# sourceMappingURL=init.js.map