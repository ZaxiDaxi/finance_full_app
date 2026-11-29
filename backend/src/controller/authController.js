import bcrypt from 'bcryptjs';
import isEmail from 'validator/lib/isEmail.js';
import pool from '../config/database.js';

import {
  createAccessToken,
  createRefreshToken,
  getBearerToken,
  hashRefreshToken,
  refreshLifetimeSeconds,
  revokeAccessToken,
} from '../utils/tokens.js';

const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/api/auth',
};

function sendSession(res, refreshToken, body) {
  res.cookie('refresh_token', refreshToken, {
    ...refreshCookieOptions,
    maxAge: refreshLifetimeSeconds * 1000,
  });

  return res.set('Cache-Control', 'no-store').json(body);
}

function getRefreshToken(req) {
  const match = /(?:^|;\s*)refresh_token=([a-f0-9]{64})(?:;|$)/
    .exec(req.get('Cookie') || '');

  return match ? match[1] : null;
}

export async function registerUser(req, res) {
  let { username, email, password } = req.body || {};

  // Check the values are strings before using trim() on them.
  if (typeof username !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ error: 'Username, email, and password are required.' });
  }

  username = username.trim();
  email = email.trim().toLowerCase();

  if (!username || !email || !password.trim()) {
    return res.status(400).json({ error: 'Username, email, and password are required.' });
  }

  if (username.length > 50 || email.length > 254) {
    return res.status(400).json({ error: 'Username or email is too long.' });
  }

  if (!isEmail(email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }

  if (password.length < 8 || bcrypt.truncates(password)) {
    return res.status(400).json({
      error: 'Password must be at least 8 characters and at most 72 bytes.',
    });
  }

  // Hash the password before saving the account.
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const [result] = await pool.execute(
      'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
      [username, email, passwordHash],
    );

    const user = { userId: result.insertId, username, email, profileImage: null };
    return res.status(201).json({ user });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Email or username is already in use.' });
    }
    throw error;
  }
}

export async function loginUser(req, res) {
  const { email, password } = req.body || {};

  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const [users] = await pool.execute(
    'SELECT id AS userId, username, email, profile_image AS profileImage, password_hash FROM users WHERE email = ?',
    [email.trim().toLowerCase()],
  );
  const account = users[0];
  const invalidCredentials = { error: 'Invalid email or password.' };

  if (!account || bcrypt.truncates(password) || !account.password_hash.startsWith('$2')) {
    return res.status(401).json(invalidCredentials);
  }

  const passwordMatches = await bcrypt.compare(password, account.password_hash);

  if (!passwordMatches) {
    return res.status(401).json(invalidCredentials);
  }

  const user = {
    userId: account.userId,
    username: account.username,
    email: account.email,
    profileImage: account.profileImage || null,
  };

  const access = createAccessToken(user.userId);
  const refresh = createRefreshToken();
  await pool.execute(
    'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, TIMESTAMPADD(SECOND, ?, NOW()))',
    [user.userId, refresh.hash, refreshLifetimeSeconds],
  );
  return sendSession(res, refresh.token, { ...access, user });
}

export async function logoutUser(req, res) {
  const accessToken = req.accessToken || getBearerToken(req);

  if (accessToken) {
    await revokeAccessToken(accessToken, pool, req.tokenPayload);
  }

  const refreshToken = getRefreshToken(req);

  if (refreshToken) {
    const hash = hashRefreshToken(refreshToken);

    await pool.execute(
      'DELETE FROM refresh_tokens WHERE token_hash = ?',
      [hash],
    );
  }

  res.clearCookie('refresh_token', refreshCookieOptions);

  return res
    .set('Cache-Control', 'no-store')
    .status(200)
    .json({
      message: 'Logged out successfully.',
    });
}

export async function refreshSession(req, res) {
  const refreshToken = getRefreshToken(req);

  const invalid = {
    error: 'Invalid or expired refresh token.',
  };

  if (!refreshToken) {
    return res.status(401).json(invalid);
  }

  const hash = hashRefreshToken(refreshToken);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      'SELECT user_id FROM refresh_tokens WHERE token_hash = ? AND expires_at > NOW() FOR UPDATE',
      [hash],
    );
    if (!rows.length) {
      await connection.rollback();
      return res.status(401).json(invalid);
    }

    const access = createAccessToken(rows[0].user_id);
    const refresh = createRefreshToken();
    await connection.execute(
      'UPDATE refresh_tokens SET token_hash = ?, expires_at = TIMESTAMPADD(SECOND, ?, NOW()) WHERE token_hash = ?',
      [refresh.hash, refreshLifetimeSeconds, hash],
    );
    await connection.commit();
    return sendSession(res, refresh.token, access);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export function getMe(req, res) {
  return res.json({ user: req.user });
}
