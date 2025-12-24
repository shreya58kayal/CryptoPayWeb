const dotenv = require('dotenv');

dotenv.config();

const REQUIRED_KEY_LENGTH = 32;

function buildEncryptionKey() {
  const raw = process.env.ENCRYPTION_KEY;
  if (raw) {
    const isUtf8 = raw.length === REQUIRED_KEY_LENGTH;
    const buf = Buffer.from(raw, isUtf8 ? 'utf8' : 'base64');
    if (buf.length === REQUIRED_KEY_LENGTH) {
      return buf;
    }
  }
  // fallback dev key (DO NOT USE IN PROD)
  return Buffer.from('dev-encryption-key-must-be-32-bytes!', 'utf8');
}

const config = {
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-super-secret',
  encryptionKey: buildEncryptionKey(),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  mongoUri: process.env.MONGODB_URI ?? 'mongodb://localhost:27017/crypto-app',
};

module.exports = { config };

