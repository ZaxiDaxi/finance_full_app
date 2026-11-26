import 'dotenv/config';
import mysql from 'mysql2/promise';
import { readFile } from 'node:fs/promises';

const action = process.argv[2] || 'setup';
if (!['schema', 'seed', 'setup'].includes(action)) throw new Error('Use schema, seed, or setup.');
const database = process.env.DB_NAME || 'moneywise_tracker';
if (!/^[a-zA-Z0-9_]+$/.test(database)) throw new Error('DB_NAME must contain only letters, digits, and underscores.');

const connection = await mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  multipleStatements: true,
});
try {
  if (action !== 'seed') await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
  await connection.query(`USE \`${database}\``);
  const files = action === 'setup' ? ['schema', 'seed'] : [action];
  for (const file of files) {
    const sql = (await readFile(new URL(`../src/database/${file}.sql`, import.meta.url), 'utf8'))
      .replace(/^CREATE DATABASE[^;]*;\s*/mi, '')
      .replace(/^USE moneywise_tracker;\s*/mi, '');
    await connection.query(sql);
    console.log(`Applied ${file} to ${database}.`);
  }
} finally {
  await connection.end();
}
