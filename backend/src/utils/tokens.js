import { createHash, randomBytes, randomUUID } from 'node:crypto';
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

const revokedAccessTokens = new Map();

const CREATE_REVOKED_ACCESS_TOKENS_SQL = `
  CREATE TABLE IF NOT EXISTS revoked_access_tokens (
    token_hash BINARY(32) PRIMARY KEY,
    user_id INT NOT NULL,
    expires_at DATETIME NOT NULL,
    INDEX idx_revoked_access_tokens_expires_at (expires_at),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  ) ENGINE=InnoDB
`;

function pruneExpiredRevocations(now = Date.now()) {
  for (const [tokenHashHex, expiresAtMs] of revokedAccessTokens) {
    if (expiresAtMs <= now) {
      revokedAccessTokens.delete(tokenHashHex);
    }
  }
}

export function createAccessToken(userId) {
  const token = jwt.sign(
    { userId, jti: randomUUID() },
    jwtSecret,
    { algorithm: 'HS256', expiresIn },
  );
  return { token, tokenType: 'Bearer', expiresIn };
}

export function verifyAccessToken(token) {
  return jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
}

export function getBearerToken(req) {
  const header = (typeof req?.get === 'function' ? req.get('Authorization') : req?.headers?.authorization) || '';
  const parts = header.split(' ');
  const [scheme, token] = parts;

  if (parts.length !== 2 || scheme.toLowerCase() !== 'bearer' || !token) {
    return null;
  }

  return token;
}

export function hashToken(token) {
  return createHash('sha256').update(token).digest();
}

export const hashRefreshToken = hashToken;

export function createRefreshToken() {
  const token = randomBytes(32).toString('hex');
  return { token, hash: hashRefreshToken(token) };
}

export async function revokeAccessToken(token, db = null, verifiedPayload = null) {
  if (!token) {
    return false;
  }

  let payload = verifiedPayload;
  if (!payload) {
    try {
      payload = verifyAccessToken(token);
    } catch {
      return false;
    }
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  const expSeconds = Number.isInteger(payload.exp) ? payload.exp : nowSeconds + expiresIn;
  const ttlSeconds = expSeconds - nowSeconds;

  if (ttlSeconds <= 0) {
    return false;
  }

  pruneExpiredRevocations(nowSeconds * 1000);
  const hash = hashToken(token);
  revokedAccessTokens.set(hash.toString('hex'), expSeconds * 1000);

  if (db && Number.isInteger(payload.userId) && payload.userId >= 1) {
    const insertSql = 'INSERT IGNORE INTO revoked_access_tokens (user_id, token_hash, expires_at) VALUES (?, ?, TIMESTAMPADD(SECOND, ?, NOW()))';
    const insertParams = [payload.userId, hash, ttlSeconds];

    try {
      await db.execute('DELETE FROM revoked_access_tokens WHERE expires_at <= NOW()');
      await db.execute(insertSql, insertParams);
    } catch (error) {
      if (error?.code === 'ER_NO_SUCH_TABLE') {
        await db.execute(CREATE_REVOKED_ACCESS_TOKENS_SQL);
        await db.execute(insertSql, insertParams);
      } else if (error?.code || error?.errno || error?.sqlState) {
        throw error;
      }
    }
  }

  return true;
}

export async function isAccessTokenRevoked(token, db = null, expSeconds = null) {
  if (!token) {
    return false;
  }

  const now = Date.now();
  pruneExpiredRevocations(now);

  const hash = hashToken(token);
  const hashHex = hash.toString('hex');
  const cachedExpiry = revokedAccessTokens.get(hashHex);

  if (cachedExpiry && cachedExpiry > now) {
    return true;
  }

  if (db) {
    try {
      const result = await db.execute(
        'SELECT 1 FROM revoked_access_tokens WHERE token_hash = ? AND expires_at > NOW() LIMIT 1',
        [hash],
      );
      const rows = Array.isArray(result) ? result[0] : null;
      if (Array.isArray(rows) && rows.length > 0) {
        const fallbackExpMs = Number.isInteger(expSeconds)
          ? expSeconds * 1000
          : now + expiresIn * 1000;
        revokedAccessTokens.set(hashHex, fallbackExpMs);
        return true;
      }
    } catch (error) {
      if (error?.code === 'ER_NO_SUCH_TABLE') {
        await db.execute(CREATE_REVOKED_ACCESS_TOKENS_SQL);
        return false;
      }
      if (error?.code || error?.errno || error?.sqlState) {
        throw error;
      }
    }
  }

  return false;
}
