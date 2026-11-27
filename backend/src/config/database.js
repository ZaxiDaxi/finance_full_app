
import dotenv from "dotenv";
import mysql from "mysql2/promise";

dotenv.config({ quiet: true });

const pool = mysql.createPool({
  uri: process.env.DATABASE_URL,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  queueLimit: 0,
  dateStrings: true,
});

export default pool;
