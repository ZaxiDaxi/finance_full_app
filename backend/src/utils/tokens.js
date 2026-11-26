import { createHash, randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';

const jwtSecret = process.env.JWT_SECRET;
const expiresIn = Number(process.env.JWT_TTL_SECONDS || 3600);

if (!jwtSecret) {
  throw new Error('Set JWT_SECRET in your .env file.');
}

if (!Number.isSafeInteger(expiresIn) || expiresIn < 1) {
  throw new Error('JWT_TTL_SECONDS must be a positive whole number.');
}

export const refreshLifetimeSeconds = 7 * 24 * 60 * 60;

export function createAccessToken(userId) {
  const token = jwt.sign({ userId }, jwtSecret, { algorithm: 'HS256', expiresIn });
  return { token, tokenType: 'Bearer', expiresIn };
}

export function hashRefreshToken(token) {
  return createHash('sha256').update(token).digest();
}

export function createRefreshToken() {
  const token = randomBytes(32).toString('hex');
  return { token, hash: hashRefreshToken(token) };
}
