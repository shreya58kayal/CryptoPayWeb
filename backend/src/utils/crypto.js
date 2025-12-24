const { createCipheriv, createDecipheriv, randomBytes, createHash } = require('crypto');
const bcrypt = require('bcryptjs');
const { config } = require('../config/env');

const algorithm = 'aes-256-gcm';

const encryptField = (plain) => {
  const iv = randomBytes(12);
  const cipher = createCipheriv(algorithm, config.encryptionKey, iv);
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('base64')}:${encrypted.toString('base64')}:${authTag.toString('base64')}`;
};

const decryptField = (payload) => {
  if (!payload) return '';
  const [ivB64, contentB64, tagB64] = payload.split(':');
  if (!ivB64 || !contentB64 || !tagB64) {
    throw new Error('Invalid encrypted payload');
  }
  const decipher = createDecipheriv(
    algorithm,
    config.encryptionKey,
    Buffer.from(ivB64, 'base64'),
  );
  decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(contentB64, 'base64')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
};

const hashValue = (value) => createHash('sha256').update(value).digest('hex');

const hashSecret = (value) => bcrypt.hashSync(value, 10);

const compareSecret = (value, hash) => bcrypt.compareSync(value, hash);

module.exports = {
  encryptField,
  decryptField,
  hashValue,
  hashSecret,
  compareSecret,
};

