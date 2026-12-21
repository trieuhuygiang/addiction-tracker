const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');
const bcrypt = require('bcrypt');

const derive = promisify(scrypt);
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const prefix = 'scrypt-v1';

async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await derive(password, salt, 32, options);
  return [prefix, salt.toString('base64url'), key.toString('base64url')].join('$');
}

async function verifyPassword(password, stored) {
  // Existing accounts retain their original bcrypt hashes until a password change.
  if (stored.startsWith('$2')) return bcrypt.compare(password, stored);
  const [version, salt, expected] = stored.split('$');
  if (version !== prefix || !salt || !expected) return false;
  const key = await derive(password, Buffer.from(salt, 'base64url'), 32, options);
  const saved = Buffer.from(expected, 'base64url');
  return saved.length === key.length && timingSafeEqual(key, saved);
}

module.exports = { hashPassword, verifyPassword };
