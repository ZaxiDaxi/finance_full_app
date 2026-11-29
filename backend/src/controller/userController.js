import path from 'node:path';
import pool from '../config/database.js';
import {
  AVATAR_UPLOAD_DIR,
  isValidAvatarFilename,
  removeAvatarFile,
  saveAvatarBuffer,
} from '../middleware/uploadMiddleware.js';

export async function getAllUsers(req, res) {
  const [users] = await pool.execute(
    'SELECT id, username, email, profile_image, created_at FROM users ORDER BY id',
  );

  return res.json({
    message: 'Users fetched successfully',
    count: users.length,
    data: users,
  });
}

export async function getUser(req, res) {
  const [users] = await pool.execute(
    'SELECT id, username, email, profile_image, created_at FROM users WHERE id = ?',
    [req.user.userId],
  );

  return res.json({
    message: 'Users fetched successfully',
    count: users.length,
    data: users,
  });
}

export async function uploadUserAvatar(req, res) {
  const userId = req.user.userId;
  const previousFilename = req.user.profileImage || null;
  const { buffer, extension } = req.avatarFile;

  const newFilename = await saveAvatarBuffer(buffer, extension);

  try {
    await pool.execute(
      'UPDATE users SET profile_image = ? WHERE id = ?',
      [newFilename, userId],
    );
  } catch (error) {
    await removeAvatarFile(newFilename);
    throw error;
  }

  if (previousFilename && previousFilename !== newFilename) {
    await removeAvatarFile(previousFilename);
  }

  return res.status(200).json({
    message: 'Profile image updated successfully.',
    user: {
      userId: req.user.userId,
      username: req.user.username,
      email: req.user.email,
      profileImage: newFilename,
    },
  });
}

export async function deleteUserAvatar(req, res) {
  const userId = req.user.userId;
  const previousFilename = req.user.profileImage || null;

  await pool.execute(
    'UPDATE users SET profile_image = NULL WHERE id = ?',
    [userId],
  );

  if (previousFilename) {
    await removeAvatarFile(previousFilename);
  }

  return res.status(200).json({
    message: 'Profile image removed successfully.',
    user: {
      userId: req.user.userId,
      username: req.user.username,
      email: req.user.email,
      profileImage: null,
    },
  });
}

export function serveUserAvatar(req, res) {
  const { filename } = req.params;

  if (!isValidAvatarFilename(filename)) {
    return res.status(404).json({ error: 'Profile image not found.' });
  }

  const filePath = path.join(AVATAR_UPLOAD_DIR, filename);

  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'",
    'Cross-Origin-Resource-Policy': 'cross-origin',
    'Cache-Control': 'public, max-age=31536000, immutable',
  });

  return res.sendFile(filePath, (error) => {
    if (error && !res.headersSent) {
      res.status(404).json({ error: 'Profile image not found.' });
    }
  });
}
