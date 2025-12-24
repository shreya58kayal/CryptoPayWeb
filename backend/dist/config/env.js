"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const requiredKeyLength = 32;
const buildEncryptionKey = () => {
    const raw = process.env.ENCRYPTION_KEY;
    if (raw) {
        const buf = Buffer.from(raw, raw.length === requiredKeyLength ? 'utf8' : 'base64');
        if (buf.length === requiredKeyLength) {
            return buf;
        }
    }
    // fallback dev key (DO NOT USE IN PROD)
    return Buffer.from('dev-encryption-key-must-be-32-bytes!', 'utf8');
};
exports.config = {
    port: Number(process.env.PORT ?? 4000),
    jwtSecret: process.env.JWT_SECRET ?? 'dev-super-secret',
    encryptionKey: buildEncryptionKey(),
    corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
};
//# sourceMappingURL=env.js.map