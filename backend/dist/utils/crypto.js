"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.compareSecret = exports.hashSecret = exports.hashValue = exports.decryptField = exports.encryptField = void 0;
const crypto_1 = require("crypto");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const env_1 = require("../config/env");
const algorithm = 'aes-256-gcm';
const encryptField = (plain) => {
    const iv = (0, crypto_1.randomBytes)(12);
    const cipher = (0, crypto_1.createCipheriv)(algorithm, env_1.config.encryptionKey, iv);
    const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return `${iv.toString('base64')}:${encrypted.toString('base64')}:${authTag.toString('base64')}`;
};
exports.encryptField = encryptField;
const decryptField = (payload) => {
    if (!payload)
        return '';
    const [ivB64, contentB64, tagB64] = payload.split(':');
    if (!ivB64 || !contentB64 || !tagB64) {
        throw new Error('Invalid encrypted payload');
    }
    const decipher = (0, crypto_1.createDecipheriv)(algorithm, env_1.config.encryptionKey, Buffer.from(ivB64, 'base64'));
    decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
    const decrypted = Buffer.concat([
        decipher.update(Buffer.from(contentB64, 'base64')),
        decipher.final(),
    ]);
    return decrypted.toString('utf8');
};
exports.decryptField = decryptField;
const hashValue = (value) => (0, crypto_1.createHash)('sha256').update(value).digest('hex');
exports.hashValue = hashValue;
const hashSecret = (value) => bcryptjs_1.default.hashSync(value, 10);
exports.hashSecret = hashSecret;
const compareSecret = (value, hash) => bcryptjs_1.default.compareSync(value, hash);
exports.compareSecret = compareSecret;
//# sourceMappingURL=crypto.js.map