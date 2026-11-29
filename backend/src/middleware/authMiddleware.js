import pool from '../config/database.js';
import { getBearerToken, isAccessTokenRevoked, verifyAccessToken } from '../utils/tokens.js';

export async function requireAuth(req, res, next) {
  const token = getBearerToken(req);

  if (!token) {
    return res.status(401).json({ error: 'A Bearer token is required.' });
  }

  let tokenPayload;

  // verifyAccessToken() checks the signature and expiration before returning the payload.
  try {
    tokenPayload = verifyAccessToken(token);
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }

  const userId = tokenPayload.userId;
  if (!Number.isInteger(userId) || userId < 1) {
    return res.status(401).json({ error: 'Invalid token.' });
  }

  if (await isAccessTokenRevoked(token, pool, tokenPayload.exp)) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }

  const [users] = await pool.execute(
    'SELECT id AS userId, username, email, profile_image AS profileImage FROM users WHERE id = ?',
    [userId],
  );
  const user = users[0];

  if (!user) {
    return res.status(401).json({ error: 'User not found.' });
  }

  // Make the user and verified token available to the next handler.
  req.user = user;
  req.accessToken = token;
  req.tokenPayload = tokenPayload;
  return next();
}
