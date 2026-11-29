import jwt from 'jsonwebtoken';
import pool from '../config/database.js';

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error('Set JWT_SECRET in your .env file.');
}

export async function requireAuth(req, res, next) {
  const header = req.get('Authorization') || '';
  const parts = header.split(' ');
  const [scheme, token] = parts;

  if (parts.length !== 2 || scheme.toLowerCase() !== 'bearer' || !token) {
    return res.status(401).json({ error: 'A Bearer token is required.' });
  }

  let tokenPayload;

  // verify() checks the signature and expiration before returning the payload.
  try {
    tokenPayload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }

  const userId = tokenPayload.userId;
  if (!Number.isInteger(userId) || userId < 1) {
    return res.status(401).json({ error: 'Invalid token.' });
  }

  const [users] = await pool.execute(
    'SELECT id AS userId, username, email, profile_image AS profileImage FROM users WHERE id = ?',
    [userId],
  );
  const user = users[0];

  if (!user) {
    return res.status(401).json({ error: 'User not found.' });
  }

  // Make the user available to the next handler.
  req.user = user;
  return next();
}
