"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setAutoAllowTrusted = exports.toSafeUser = exports.verifySecretPin = exports.linkBankAccount = exports.getUserById = exports.findUserByMobile = exports.createUser = void 0;
const crypto_1 = require("crypto");
const init_1 = require("../db/init");
const crypto_2 = require("../utils/crypto");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db = () => (0, init_1.getDb)();
const mapUserRow = (row) => ({
    id: row.id,
    name: (0, crypto_2.decryptField)(row.name_enc),
    email: (0, crypto_2.decryptField)(row.email_enc),
    mobile: (0, crypto_2.decryptField)(row.mobile_enc),
    hasLinkedBank: Boolean(row.has_linked_bank),
    autoAllowTrusted: Boolean(row.auto_allow_trusted),
});
const createUser = (payload) => {
    const id = (0, crypto_1.randomUUID)();
    const stmt = db().prepare(`INSERT INTO users (id, name_enc, email_enc, mobile_enc, mobile_hash, password_hash)
     VALUES (@id, @name_enc, @email_enc, @mobile_enc, @mobile_hash, @password_hash)
     RETURNING *`);
    const row = stmt.get({
        id,
        name_enc: (0, crypto_2.encryptField)(payload.name),
        email_enc: (0, crypto_2.encryptField)(payload.email),
        mobile_enc: (0, crypto_2.encryptField)(payload.mobile),
        mobile_hash: (0, crypto_2.hashValue)(payload.mobile),
        password_hash: bcryptjs_1.default.hashSync(payload.password, 10),
    });
    return mapUserRow(row);
};
exports.createUser = createUser;
const findUserByMobile = (mobile) => db()
    .prepare('SELECT * FROM users WHERE mobile_hash = ?')
    .get((0, crypto_2.hashValue)(mobile));
exports.findUserByMobile = findUserByMobile;
const getUserById = (id) => db()
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(id);
exports.getUserById = getUserById;
const linkBankAccount = (params) => {
    const accountId = (0, crypto_1.randomUUID)();
    db()
        .prepare(`INSERT INTO bank_accounts (id, user_id, nickname, account_number_enc, ifsc_enc, upi_id_enc, is_primary)
       VALUES (@id, @user_id, @nickname, @account_number_enc, @ifsc_enc, @upi_id_enc, 1)
       ON CONFLICT(user_id) DO UPDATE SET
         nickname=excluded.nickname,
         account_number_enc=excluded.account_number_enc,
         ifsc_enc=excluded.ifsc_enc,
         upi_id_enc=excluded.upi_id_enc`)
        .run({
        id: accountId,
        user_id: params.userId,
        nickname: params.nickname ?? 'Primary Account',
        account_number_enc: params.accountNumber ? (0, crypto_2.encryptField)(params.accountNumber) : null,
        ifsc_enc: params.ifsc ? (0, crypto_2.encryptField)(params.ifsc) : null,
        upi_id_enc: params.upiId ? (0, crypto_2.encryptField)(params.upiId) : null,
    });
    db()
        .prepare(`UPDATE users
       SET has_linked_bank = 1,
           secret_pin_hash = @secret_pin_hash
       WHERE id = @user_id`)
        .run({
        user_id: params.userId,
        secret_pin_hash: (0, crypto_2.hashSecret)(params.secretPin),
    });
};
exports.linkBankAccount = linkBankAccount;
const verifySecretPin = (userId, pin) => {
    const row = db()
        .prepare('SELECT secret_pin_hash FROM users WHERE id = ? AND secret_pin_hash IS NOT NULL')
        .get(userId);
    if (!row?.secret_pin_hash)
        return false;
    return (0, crypto_2.compareSecret)(pin, row.secret_pin_hash);
};
exports.verifySecretPin = verifySecretPin;
const toSafeUser = (row) => mapUserRow(row);
exports.toSafeUser = toSafeUser;
const setAutoAllowTrusted = (userId, value) => {
    db()
        .prepare('UPDATE users SET auto_allow_trusted = ? WHERE id = ?')
        .run(value ? 1 : 0, userId);
    if (value) {
        db()
            .prepare(`UPDATE requests
         SET status = 'approved'
         WHERE user_id = ? AND is_trusted = 1 AND status = 'pending'`)
            .run(userId);
    }
};
exports.setAutoAllowTrusted = setAutoAllowTrusted;
//# sourceMappingURL=userService.js.map