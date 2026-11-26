import pool from '../config/database.js';

export async function getAllUsers(req, res) {
  const [users] = await pool.execute(
    'SELECT id, username, email, created_at FROM users ORDER BY id',
  );

  return res.json({
    message: 'Users fetched successfully',
    count: users.length,
    data: users,
  });
}

export async function getUser(req, res) {
  const [users] = await pool.execute(
    'SELECT id, username, email, created_at FROM users WHERE id = ?',
    [req.user.userId],
  );

  return res.json({
    message: 'Users fetched successfully',
    count: users.length,
    data: users,
  });
}
